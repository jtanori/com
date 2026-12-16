import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { eq, inArray, sql } from "drizzle-orm";
import postgres from "postgres";
import { db } from "../../src/infrastructure/db/client";
import { runtimeDatabaseUrl } from "../../src/infrastructure/db/urls";
import {
  orders,
  payments,
  products,
  storeCurrencySettings,
  processedWebhookEvents,
  inventoryLevels,
  users,
  bookings,
} from "../../src/infrastructure/db/schema";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { orderService } from "../../src/modules/orders/service";
import { paymentService } from "../../src/modules/payments/service";
import { emailService } from "../../src/modules/email/service";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import type { PaymentSessionCreated } from "../../src/modules/payments/types";
import {
  nextOrderAttemptKey,
  stableCheckoutIdempotencyKey,
} from "../../src/modules/payments/checkout";
import {
  beginPaymentDispatch,
  markPaymentSessionCreated,
  readPaymentAttempt,
} from "../../src/modules/payments/attempts";

describe("Integration: checkout session persistence then webhook update", () => {
  let testVariantId: string;
  const webhookSecret = "integration_checkout_secret_123456789";
  const ordersToCleanUp = new Set<string>();
  const productsToCleanUp = new Set<string>();

  beforeAll(async () => {
    const prod = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Checkout Payment Test ${Date.now()}`,
      slug: `checkout-pay-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      variants: [
        {
          name: "Standard",
          sku: `SKU-CHECKOUT-PAY-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          priceInCents: 5900,
          currency: "USD",
          initialStock: 20,
        },
      ],
    });
    const full = await catalogService.getProductById(prod.id);
    if (!full || !full.variants[0]) {
      throw new Error("Failed to create isolated checkout payment product");
    }
    testVariantId = full.variants[0].id;
  });

  async function createStripePendingOrder(label: string, bindProviderAtCreation = true) {
    const token = `${label}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const cartId = await cartService.getOrCreateGuestCart(`checkout_${token}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });
    const address = {
      fullName: "Checkout Payment Test",
      line1: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    };
    const order = await orderService.checkout({
      cartId,
      guestEmail: `${token}@commerce.local`,
      idempotencyKey: `idem_${token}`,
      ...(bindProviderAtCreation ? { paymentProvider: "stripe" as const } : {}),
      shippingAddress: address,
      billingAddress: address,
    });
    ordersToCleanUp.add(order.id);
    return order;
  }

  afterEach(async () => {
    for (const orderId of ordersToCleanUp) {
      await orderService.cancelPendingOrderAndReleaseStock(orderId);
    }
    ordersToCleanUp.clear();
    for (const productId of productsToCleanUp) {
      await db.delete(products).where(eq(products.id, productId));
    }
    productsToCleanUp.clear();
  });

  function signedStripeEvent(event: Record<string, unknown>) {
    const rawBody = JSON.stringify(event);
    return {
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, webhookSecret),
    };
  }

  it("rejects an unsupported provider against the locked store currency before side effects", async () => {
    const token = `unsupported_provider_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const cartId = await cartService.getOrCreateGuestCart(`checkout_${token}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });
    const [beforeStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    const idempotencyKey = `idem_${token}`;
    const address = {
      fullName: "Unsupported Provider Test",
      line1: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    };

    await expect(
      orderService.checkout({
        cartId,
        guestEmail: `${token}@commerce.local`,
        idempotencyKey,
        paymentProvider: "conekta",
        shippingAddress: address,
        billingAddress: address,
      }),
    ).rejects.toMatchObject({ code: "provider_currency_unsupported" });

    const [afterStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    const [createdOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, idempotencyKey));
    const cart = await cartService.getCart(cartId);
    expect(afterStock?.availableStock).toBe(beforeStock?.availableStock);
    expect(afterStock?.reservedStock).toBe(beforeStock?.reservedStock);
    expect(createdOrder).toBeUndefined();
    expect(cart?.items).toHaveLength(1);
    await cartService.clearCart(cartId);
  });

  it.each(["wrong_currency", "wrong_amount"] as const)(
    "leaves order, payment, replay ledger and inventory unchanged for a signed %s success event",
    async (mismatch) => {
      const order = await createStripePendingOrder(`signed-${mismatch}`);
      const eventId = `evt_${mismatch}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const [orderBefore] = await db.select().from(orders).where(eq(orders.id, order.id));
      const [stockBefore] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const signed = signedStripeEvent({
        id: eventId,
        type: "payment_intent.succeeded",
        data: {
          object: {
            id: `pi_${eventId}`,
            amount: mismatch === "wrong_amount" ? order.totalInCents + 1 : order.totalInCents,
            amount_received:
              mismatch === "wrong_amount" ? order.totalInCents + 1 : order.totalInCents,
            currency: mismatch === "wrong_currency" ? "mxn" : order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      });

      await expect(
        paymentService.processWebhook({
          provider: "stripe",
          ...signed,
          secret: webhookSecret,
        }),
      ).rejects.toMatchObject({ name: "WebhookValidationError" });

      const [orderAfter] = await db.select().from(orders).where(eq(orders.id, order.id));
      const [stockAfter] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const paymentRows = await db.select().from(payments).where(eq(payments.orderId, order.id));
      const replayRows = await db
        .select()
        .from(processedWebhookEvents)
        .where(eq(processedWebhookEvents.eventId, eventId));

      expect(orderAfter).toEqual(orderBefore);
      expect(stockAfter).toEqual(stockBefore);
      expect(paymentRows).toHaveLength(0);
      expect(replayRows).toHaveLength(0);
    },
  );

  it("keeps a fresh MXN product, cart, checkout, order, and Conekta session in MXN", async () => {
    const [originalProfile] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!originalProfile) throw new Error("Store currency profile fixture is missing");

    // Ephemeral test-only value to satisfy checkout readiness, not a seeded MXN policy.
    const policyFixture = { freeThresholdInCents: 0, standardInCents: 0 };
    let cartId: string | null = null;
    const externalId = `ord_mxn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    let requestBody: Record<string, unknown> | null = null;

    try {
      await db
        .update(storeCurrencySettings)
        .set({
          currency: "MXN",
          currencyLockedAt: null,
          revision: originalProfile.revision + 1,
          shippingPolicies: { MXN: policyFixture },
          updatedAt: new Date(),
        })
        .where(eq(storeCurrencySettings.id, 1));

      const created = await catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `MXN Checkout Proof ${Date.now()}`,
        slug: `mxn-checkout-proof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        variants: [
          {
            name: "MXN standard",
            sku: `SKU-MXN-PROOF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            priceInCents: 6_200,
            currency: "MXN",
            initialStock: 3,
          },
        ],
      });
      productsToCleanUp.add(created.id);
      const product = await catalogService.getProductById(created.id);
      const variant = product?.variants[0];
      if (!product || !variant) throw new Error("MXN product fixture was not available");

      cartId = await cartService.getOrCreateGuestCart(`mxn_checkout_${Date.now()}`);
      await cartService.addItem(cartId, { variantId: variant.id, quantity: 1 });
      const cart = await cartService.getCart(cartId);
      expect(cart).toMatchObject({ currency: "MXN", subtotalInCents: 6_200 });

      const address = {
        fullName: "MXN Checkout Test",
        line1: "Avenida Test 1",
        city: "Puerto Peñasco",
        state: "Sonora",
        postalCode: "83550",
        country: "MX",
      };
      const order = await orderService.checkout({
        cartId,
        guestEmail: "mxn-checkout@commerce.local",
        idempotencyKey: `idem_mxn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        paymentProvider: "conekta",
        shippingAddress: address,
        billingAddress: address,
      });
      ordersToCleanUp.add(order.id);
      expect(order).toMatchObject({ currency: "MXN", paymentProvider: "conekta" });

      vi.stubEnv("CONEKTA_PRIVATE_KEY", "test-only-conekta-key");
      vi.stubGlobal(
        "fetch",
        vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
          requestBody = JSON.parse(String(init?.body ?? "")) as Record<string, unknown>;
          return new Response(
            JSON.stringify({
              id: externalId,
              amount: order.totalInCents,
              currency: "MXN",
              payment_status: "unpaid",
              checkout: { url: `https://checkout.conekta.test/${externalId}` },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }),
      );
      const session = await paymentService.createPaymentSession(
        "conekta",
        {
          id: order.id,
          orderNumber: order.orderNumber,
          totalInCents: order.totalInCents,
          currency: order.currency,
          customerEmail: order.guestEmail,
          items: [
            {
              title: product.title,
              unitPriceInCents: variant.priceInCents,
              quantity: 1,
              kind: "product",
            },
          ],
        },
        `idem_session_mxn_${order.id}`,
      );
      if (session.status !== "created") throw new Error("Test Conekta adapter was not configured");
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "conekta",
        session,
      });

      expect(requestBody).toMatchObject({
        currency: "MXN",
        line_items: [{ name: product.title, unit_price: 6_200, quantity: 1 }],
        metadata: { orderId: order.id },
      });
      const [persistedOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
      const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(persistedOrder).toMatchObject({ currency: "MXN", totalInCents: 6_200 });
      expect(payment).toMatchObject({
        provider: "conekta",
        amountInCents: persistedOrder!.totalInCents,
        currency: "MXN",
      });
    } finally {
      if (cartId) await cartService.clearCart(cartId);
      await db
        .update(storeCurrencySettings)
        .set({
          currency: originalProfile.currency,
          currencyLockedAt: originalProfile.currencyLockedAt,
          revision: originalProfile.revision,
          shippingPolicies: originalProfile.shippingPolicies,
          updatedBy: originalProfile.updatedBy,
          updatedAt: originalProfile.updatedAt,
        })
        .where(eq(storeCurrencySettings.id, 1));
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it("binds a pending legacy order exactly once before provider session creation", async () => {
    const order = await createStripePendingOrder("provider-binding", false);
    expect(order.paymentProvider).toBeNull();

    await expect(orderService.bindPaymentProvider(order.id, "stripe")).resolves.toBe("stripe");
    // A conflicting later preference cannot switch a pending order after the
    // first provider has been bound.
    await expect(orderService.bindPaymentProvider(order.id, "conekta")).resolves.toBe("stripe");

    const [boundOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(boundOrder?.paymentProvider).toBe("stripe");
  });

  it("updates the checkout payment row on webhook instead of inserting a duplicate external_id", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`checkout_pay_${Date.now()}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });

    const order = await orderService.checkout({
      cartId,
      guestEmail: "checkout-pay@commerce.local",
      idempotencyKey: `idem_checkout_pay_${Date.now()}`,
      paymentProvider: "stripe",
      shippingAddress: {
        fullName: "Checkout Payer",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      billingAddress: {
        fullName: "Checkout Payer",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
    });
    ordersToCleanUp.add(order.id);

    const [stockBeforePayment] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    if (!stockBeforePayment) throw new Error("Expected stockBeforePayment to exist");

    const externalId = `cs_checkout_${Date.now()}`;
    const session: PaymentSessionCreated = {
      status: "created",
      provider: "stripe",
      externalId,
      clientSecret: null,
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      amountInCents: order.totalInCents,
      currency: order.currency,
      providerStatus: "open",
      raw: { id: externalId, status: "open" },
    };

    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session,
    });

    const [createdPayment] = await db
      .select()
      .from(payments)
      .where(eq(payments.externalId, externalId));
    expect(createdPayment).toBeDefined();
    expect(createdPayment?.status).toBe("pending");
    expect(createdPayment?.payload).toMatchObject({
      redirectUrl: session.redirectUrl,
      providerStatus: "open",
    });

    const rawBody = JSON.stringify({
      id: `evt_checkout_${Date.now()}`,
      type: "checkout.session.completed",
      data: {
        object: {
          id: externalId,
          amount_total: order.totalInCents,
          payment_status: "paid",
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id, orderNumber: order.orderNumber },
        },
      },
    });
    const signature = StripeAdapter.generateSignatureHeader(rawBody, webhookSecret);

    const result = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: signature,
      secret: webhookSecret,
    });
    expect(result.status).toBe("processed");
    expect(result.paymentStatus).toBe("succeeded");

    const rows = await db.select().from(payments).where(eq(payments.externalId, externalId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe("succeeded");
    expect(rows[0]?.payload).toMatchObject({
      redirectUrl: session.redirectUrl,
      providerStatus: "open",
    });

    const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(updatedOrder?.status).toBe("paid");

    const [stock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stock?.totalStock).toBe(stockBeforePayment.totalStock - 1);
    expect(stock?.reservedStock).toBe(stockBeforePayment.reservedStock - 1);
  });

  it("reconciles a webhook that wins the race with session persistence and serializes concurrent replays", async () => {
    const order = await createStripePendingOrder("early-webhook");
    const [stockBefore] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    if (!stockBefore) throw new Error("Missing race-test inventory fixture");
    const sessionId = `cs_early_${Date.now()}`;
    const paymentIntentId = `pi_early_${Date.now()}`;
    const eventId = `evt_early_${Date.now()}`;
    const signed = signedStripeEvent({
      id: eventId,
      type: "checkout.session.completed",
      data: {
        object: {
          id: sessionId,
          payment_intent: paymentIntentId,
          amount_total: order.totalInCents,
          payment_status: "paid",
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id, orderNumber: order.orderNumber },
        },
      },
    });
    const deliver = () =>
      paymentService.processWebhook({
        provider: "stripe",
        ...signed,
        secret: webhookSecret,
      });

    const replayResults = await Promise.all([deliver(), deliver()]);
    expect(replayResults.map((result) => result.status).sort()).toEqual([
      "already_processed",
      "processed",
    ]);

    const session: PaymentSessionCreated = {
      status: "created",
      provider: "stripe",
      externalId: sessionId,
      clientSecret: null,
      redirectUrl: `https://checkout.stripe.test/${sessionId}`,
      amountInCents: order.totalInCents,
      currency: order.currency,
      providerStatus: "open",
      raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
    };
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session,
    });

    const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      externalId: sessionId,
      status: "succeeded",
      amountInCents: order.totalInCents,
      currency: order.currency,
      payload: {
        redirectUrl: session.redirectUrl,
        providerStatus: "open",
        externalPaymentAliases: [paymentIntentId],
      },
    });
    const events = await db
      .select()
      .from(processedWebhookEvents)
      .where(eq(processedWebhookEvents.eventId, eventId));
    expect(events).toHaveLength(1);
    const [stockAfter] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stockAfter).toMatchObject({
      totalStock: stockBefore.totalStock - 1,
      reservedStock: stockBefore.reservedStock - 1,
    });
  });

  it("reconciles historical session and intent rows using only explicit provider aliases", async () => {
    const order = await createStripePendingOrder("historical-aliases");
    const sessionId = `cs_history_${Date.now()}`;
    const paymentIntentId = `pi_history_${Date.now()}`;
    const chargeId = `ch_history_${Date.now()}`;
    await db.insert(payments).values([
      {
        orderId: order.id,
        provider: "stripe",
        externalId: sessionId,
        status: "pending",
        amountInCents: order.totalInCents,
        currency: order.currency,
        payload: { session: { id: sessionId, payment_intent: paymentIntentId } },
      },
      {
        orderId: order.id,
        provider: "stripe",
        externalId: paymentIntentId,
        status: "pending",
        amountInCents: order.totalInCents,
        currency: order.currency,
        payload: {},
      },
    ]);

    const signed = signedStripeEvent({
      id: `evt_history_${Date.now()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: paymentIntentId,
          latest_charge: chargeId,
          amount: order.totalInCents,
          amount_received: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      ...signed,
      secret: webhookSecret,
    });

    const session: PaymentSessionCreated = {
      status: "created",
      provider: "stripe",
      externalId: sessionId,
      clientSecret: null,
      redirectUrl: `https://checkout.stripe.test/${sessionId}`,
      amountInCents: order.totalInCents,
      currency: order.currency,
      providerStatus: "open",
      raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
    };
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session,
    });

    const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(rows.map((row) => row.externalId).sort()).toEqual([sessionId, paymentIntentId].sort());
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          externalId: sessionId,
          status: "succeeded",
          amountInCents: order.totalInCents,
          currency: order.currency,
        }),
        expect.objectContaining({
          externalId: paymentIntentId,
          status: "succeeded",
          amountInCents: order.totalInCents,
          currency: order.currency,
        }),
      ]),
    );
    for (const row of rows) {
      expect(row.payload.latestWebhookEvent).toBeDefined();
      expect(row.payload.externalPaymentAliases).toContain(
        row.externalId === sessionId ? paymentIntentId : sessionId,
      );
    }
  });

  it("rejects payment-session and webhook identifiers already owned by another order", async () => {
    const ownerOrder = await createStripePendingOrder("identifier-owner");
    const targetOrder = await createStripePendingOrder("identifier-conflict");
    const reusedIntentId = `pi_reused_${Date.now()}`;
    await db.insert(payments).values({
      orderId: ownerOrder.id,
      provider: "stripe",
      externalId: reusedIntentId,
      status: "pending",
      amountInCents: ownerOrder.totalInCents,
      currency: ownerOrder.currency,
      payload: {},
    });

    const sessionId = `cs_conflict_${Date.now()}`;
    await expect(
      paymentService.persistPaymentSession({
        orderId: targetOrder.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: sessionId,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/${sessionId}`,
          amountInCents: targetOrder.totalInCents,
          currency: targetOrder.currency,
          providerStatus: "open",
          raw: { id: sessionId, payment_intent: reusedIntentId },
        },
      }),
    ).rejects.toMatchObject({ code: "external_id_conflict" });

    const webhookEventId = `evt_conflict_${Date.now()}`;
    const signed = signedStripeEvent({
      id: webhookEventId,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: reusedIntentId,
          amount: targetOrder.totalInCents,
          amount_received: targetOrder.totalInCents,
          currency: targetOrder.currency.toLowerCase(),
          metadata: { orderId: targetOrder.id },
        },
      },
    });
    await expect(
      paymentService.processWebhook({
        provider: "stripe",
        ...signed,
        secret: webhookSecret,
      }),
    ).rejects.toMatchObject({ name: "WebhookValidationError" });

    const targetPayments = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, targetOrder.id));
    const rejectedEvents = await db
      .select()
      .from(processedWebhookEvents)
      .where(eq(processedWebhookEvents.eventId, webhookEventId));
    expect(targetPayments).toHaveLength(0);
    expect(rejectedEvents).toHaveLength(0);
  });

  it.each([
    ["payload.externalId", ["externalId"]],
    ["payload.providerSessionExternalId", ["providerSessionExternalId"]],
    ["payload.session.id", ["session", "id"]],
    ["payload.session.payment_intent", ["session", "payment_intent"]],
    ["payload.session.latest_charge", ["session", "latest_charge"]],
    ["payload.data.object.id", ["data", "object", "id"]],
    ["payload.data.object.payment_intent", ["data", "object", "payment_intent"]],
    ["payload.data.object.latest_charge", ["data", "object", "latest_charge"]],
    ["payload.latestWebhookEvent.data.object.id", ["latestWebhookEvent", "data", "object", "id"]],
    [
      "payload.latestWebhookEvent.data.object.payment_intent",
      ["latestWebhookEvent", "data", "object", "payment_intent"],
    ],
    [
      "payload.latestWebhookEvent.data.object.latest_charge",
      ["latestWebhookEvent", "data", "object", "latest_charge"],
    ],
  ] as const)(
    "rejects an identifier stored only as an alias at %s owned by another order (PAY-ALIAS-AC-01/AC-03)",
    async (_label, path) => {
      const ownerOrder = await createStripePendingOrder("alias-only-owner");
      const targetOrder = await createStripePendingOrder("alias-only-target");
      const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const ownerExternalId = `cs_alias_owner_${token}`;
      const ownedIdentifier = `pi_alias_owned_${token}`;
      const targetSessionId = `cs_alias_target_${token}`;
      const payload: Record<string, unknown> = {};
      let cursor = payload;
      for (const key of path.slice(0, -1)) {
        const next: Record<string, unknown> = {};
        cursor[key] = next;
        cursor = next;
      }
      cursor[path[path.length - 1]!] = ownedIdentifier;
      await db.insert(payments).values({
        orderId: ownerOrder.id,
        provider: "stripe",
        externalId: ownerExternalId,
        status: "pending",
        amountInCents: ownerOrder.totalInCents,
        currency: ownerOrder.currency,
        payload,
      });
      const [ownerBefore] = await db.select().from(orders).where(eq(orders.id, ownerOrder.id));
      const [ownerPaymentBefore] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, ownerOrder.id));
      const [targetBefore] = await db.select().from(orders).where(eq(orders.id, targetOrder.id));
      const [stockBefore] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));

      const sessionError = await paymentService
        .persistPaymentSession({
          orderId: targetOrder.id,
          provider: "stripe",
          session: {
            status: "created",
            provider: "stripe",
            externalId: targetSessionId,
            clientSecret: null,
            redirectUrl: `https://checkout.stripe.test/${targetSessionId}`,
            amountInCents: targetOrder.totalInCents,
            currency: targetOrder.currency,
            providerStatus: "open",
            raw: { id: targetSessionId, payment_intent: ownedIdentifier },
          },
        })
        .then(
          () => null,
          (error: unknown) => error,
        );
      expect(sessionError).toMatchObject({
        name: "PaymentProviderError",
        code: "external_id_conflict",
      });
      expect(String((sessionError as Error).message)).not.toContain(ownedIdentifier);

      const webhookEventId = `evt_alias_conflict_${token}`;
      const signed = signedStripeEvent({
        id: webhookEventId,
        type: "payment_intent.succeeded",
        data: {
          object: {
            id: ownedIdentifier,
            amount: targetOrder.totalInCents,
            amount_received: targetOrder.totalInCents,
            currency: targetOrder.currency.toLowerCase(),
            metadata: { orderId: targetOrder.id },
          },
        },
      });
      const webhookError = await paymentService
        .processWebhook({ provider: "stripe", ...signed, secret: webhookSecret })
        .then(
          () => null,
          (error: unknown) => error,
        );
      expect(webhookError).toMatchObject({ name: "WebhookValidationError" });
      expect(String((webhookError as Error).message)).not.toContain(ownedIdentifier);

      const [ownerAfter] = await db.select().from(orders).where(eq(orders.id, ownerOrder.id));
      const [targetAfter] = await db.select().from(orders).where(eq(orders.id, targetOrder.id));
      const ownerPaymentsAfter = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, ownerOrder.id));
      const targetPaymentsAfter = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, targetOrder.id));
      const [stockAfter] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const ledgerRows = await db
        .select()
        .from(processedWebhookEvents)
        .where(eq(processedWebhookEvents.eventId, webhookEventId));
      expect(ownerAfter).toEqual(ownerBefore);
      expect(targetAfter).toEqual(targetBefore);
      expect(ownerPaymentsAfter).toEqual([ownerPaymentBefore]);
      expect(targetPaymentsAfter).toHaveLength(0);
      expect(stockAfter).toEqual(stockBefore);
      expect(ledgerRows).toHaveLength(0);
    },
  );

  it("rejects an externalPaymentAliases array claim owned by another order", async () => {
    const ownerOrder = await createStripePendingOrder("alias-array-owner");
    const targetOrder = await createStripePendingOrder("alias-array-target");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const ownedIdentifier = `pi_alias_array_${token}`;
    const targetSessionId = `cs_alias_array_target_${token}`;
    await db.insert(payments).values({
      orderId: ownerOrder.id,
      provider: "stripe",
      externalId: `cs_alias_array_owner_${token}`,
      status: "pending",
      amountInCents: ownerOrder.totalInCents,
      currency: ownerOrder.currency,
      payload: { externalPaymentAliases: [ownedIdentifier] },
    });

    // Control: a session that does not reference the owned alias is allowed.
    await paymentService.persistPaymentSession({
      orderId: targetOrder.id,
      provider: "stripe",
      session: {
        status: "created",
        provider: "stripe",
        externalId: targetSessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${targetSessionId}`,
        amountInCents: targetOrder.totalInCents,
        currency: targetOrder.currency,
        providerStatus: "open",
        raw: { id: targetSessionId },
      },
    });

    // The owned identifier appears only inside the owner's alias array.
    await expect(
      paymentService.persistPaymentSession({
        orderId: targetOrder.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: ownedIdentifier,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/${ownedIdentifier}`,
          amountInCents: targetOrder.totalInCents,
          currency: targetOrder.currency,
          providerStatus: "open",
          raw: { id: ownedIdentifier },
        },
      }),
    ).rejects.toMatchObject({ code: "external_id_conflict" });
    const targetPayments = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, targetOrder.id));
    expect(targetPayments).toHaveLength(1);
    expect(targetPayments[0]).toMatchObject({
      externalId: targetSessionId,
      status: "pending",
      amountInCents: targetOrder.totalInCents,
      currency: targetOrder.currency,
    });
  });

  it("scopes alias claims to the claiming provider while keeping primary IDs global", async () => {
    const stripeOrder = await createStripePendingOrder("provider-scope-stripe");
    const sharedAlias = `pi_shared_alias_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const stripeSessionId = `cs_provider_scope_${Date.now()}`;

    // A historical Stripe row stores the shared text only as an alias.
    await db.insert(payments).values({
      orderId: stripeOrder.id,
      provider: "stripe",
      externalId: stripeSessionId,
      status: "pending",
      amountInCents: stripeOrder.totalInCents,
      currency: stripeOrder.currency,
      payload: { session: { id: stripeSessionId, payment_intent: sharedAlias } },
    });

    // A Conekta order (the store is switched to MXN for this case only) may
    // claim the same alias text: alias ownership is provider-scoped.
    const [originalProfile] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!originalProfile) throw new Error("Store currency profile fixture is missing");
    let conektaOrderId: string | null = null;
    try {
      await db
        .update(storeCurrencySettings)
        .set({
          currency: "MXN",
          currencyLockedAt: null,
          revision: originalProfile.revision + 1,
          shippingPolicies: { MXN: { freeThresholdInCents: 0, standardInCents: 0 } },
          updatedAt: new Date(),
        })
        .where(eq(storeCurrencySettings.id, 1));
      const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const slugToken = token.replace(/_/g, "-");
      const created = await catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `Scoped Alias Product ${token}`,
        slug: `scoped-alias-${slugToken}`,
        variants: [
          {
            name: "MXN standard",
            sku: `SKU-SCOPED-ALIAS-${token}`,
            priceInCents: 6_200,
            currency: "MXN",
            initialStock: 3,
          },
        ],
      });
      productsToCleanUp.add(created.id);
      const product = await catalogService.getProductById(created.id);
      const variant = product?.variants[0];
      if (!product || !variant) throw new Error("MXN product fixture was not available");
      const cartId = await cartService.getOrCreateGuestCart(`scoped_alias_${token}`);
      await cartService.addItem(cartId, { variantId: variant.id, quantity: 1 });
      const address = {
        fullName: "Scoped Alias Test",
        line1: "Avenida Test 1",
        city: "Puerto Peñasco",
        state: "Sonora",
        postalCode: "83550",
        country: "MX",
      };
      const conektaOrder = await orderService.checkout({
        cartId,
        guestEmail: `scoped_alias_${token}@commerce.local`,
        idempotencyKey: `idem_scoped_alias_${token}`,
        paymentProvider: "conekta",
        shippingAddress: address,
        billingAddress: address,
      });
      ordersToCleanUp.add(conektaOrder.id);
      conektaOrderId = conektaOrder.id;

      const conektaSessionId = `ord_scope_${token}`;
      await paymentService.persistPaymentSession({
        orderId: conektaOrder.id,
        provider: "conekta",
        session: {
          status: "created",
          provider: "conekta",
          externalId: conektaSessionId,
          clientSecret: null,
          redirectUrl: `https://checkout.conekta.test/${conektaSessionId}`,
          amountInCents: conektaOrder.totalInCents,
          currency: conektaOrder.currency,
          providerStatus: "unpaid",
          raw: { id: conektaSessionId, payment_intent: sharedAlias },
        },
      });
      const conektaPayments = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, conektaOrder.id));
      expect(conektaPayments).toHaveLength(1);
      expect(conektaPayments[0]).toMatchObject({
        provider: "conekta",
        externalId: conektaSessionId,
        amountInCents: conektaOrder.totalInCents,
        currency: "MXN",
      });
      expect(conektaPayments[0]?.payload.externalPaymentAliases).toEqual([sharedAlias]);

      // Primary external_id ownership stays global: a second provider still
      // cannot claim a primary ID already stored by another order.
      const stripeOwnedPrimary = `cs_stripe_owned_${token}`;
      await db.insert(payments).values({
        orderId: stripeOrder.id,
        provider: "stripe",
        externalId: stripeOwnedPrimary,
        status: "pending",
        amountInCents: stripeOrder.totalInCents,
        currency: "USD",
        payload: {},
      });
      const otherToken = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const otherSlugToken = otherToken.replace(/_/g, "-");
      const otherProduct = await catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `Scoped Primary Product ${otherToken}`,
        slug: `scoped-primary-${otherSlugToken}`,
        variants: [
          {
            name: "MXN standard",
            sku: `SKU-SCOPED-PRIMARY-${otherToken}`,
            priceInCents: 6_200,
            currency: "MXN",
            initialStock: 3,
          },
        ],
      });
      productsToCleanUp.add(otherProduct.id);
      const otherFull = await catalogService.getProductById(otherProduct.id);
      const otherVariant = otherFull?.variants[0];
      if (!otherFull || !otherVariant) throw new Error("MXN product fixture was not available");
      const otherCartId = await cartService.getOrCreateGuestCart(`scoped_primary_${otherToken}`);
      await cartService.addItem(otherCartId, { variantId: otherVariant.id, quantity: 1 });
      const otherOrder = await orderService.checkout({
        cartId: otherCartId,
        guestEmail: `scoped_primary_${otherToken}@commerce.local`,
        idempotencyKey: `idem_scoped_primary_${otherToken}`,
        paymentProvider: "conekta",
        shippingAddress: address,
        billingAddress: address,
      });
      ordersToCleanUp.add(otherOrder.id);
      await expect(
        paymentService.persistPaymentSession({
          orderId: otherOrder.id,
          provider: "conekta",
          session: {
            status: "created",
            provider: "conekta",
            externalId: stripeOwnedPrimary,
            clientSecret: null,
            redirectUrl: `https://checkout.conekta.test/${stripeOwnedPrimary}`,
            amountInCents: otherOrder.totalInCents,
            currency: otherOrder.currency,
            providerStatus: "unpaid",
            raw: { id: stripeOwnedPrimary },
          },
        }),
      ).rejects.toMatchObject({ code: "external_id_conflict" });
    } finally {
      if (conektaOrderId) {
        await orderService.cancelPendingOrderAndReleaseStock(conektaOrderId).catch(() => {});
      }
      await db
        .update(storeCurrencySettings)
        .set({
          currency: originalProfile.currency,
          currencyLockedAt: originalProfile.currencyLockedAt,
          revision: originalProfile.revision,
          shippingPolicies: originalProfile.shippingPolicies,
          updatedBy: originalProfile.updatedBy,
          updatedAt: originalProfile.updatedAt,
        })
        .where(eq(storeCurrencySettings.id, 1));
    }
  });

  it("reconciles all linked rows through shared aliases when a refund carries only the charge ID (PAY-TERM-AC-03)", async () => {
    const order = await createStripePendingOrder("ac03-transitive-link");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_ac03_transitive_${token}`;
    const paymentIntentId = `pi_ac03_transitive_${token}`;
    const chargeId = `ch_ac03_transitive_${token}`;

    try {
      // Settled historical shape: the session row is linked to the intent via
      // its stored alias; the intent row carries the charge only in its alias
      // list. The session row does not know about the charge at all.
      await db.insert(payments).values([
        {
          orderId: order.id,
          provider: "stripe",
          externalId: sessionId,
          status: "succeeded",
          amountInCents: order.totalInCents,
          currency: order.currency,
          payload: { session: { id: sessionId, payment_intent: paymentIntentId } },
        },
        {
          orderId: order.id,
          provider: "stripe",
          externalId: paymentIntentId,
          status: "succeeded",
          amountInCents: order.totalInCents,
          currency: order.currency,
          payload: { externalPaymentAliases: [chargeId] },
        },
      ]);
      await db.update(orders).set({ status: "paid" }).where(eq(orders.id, order.id));

      // Charge-only refund: the signed event carries the charge id and no
      // payment_intent alias, so only the intent row matches directly.
      const refund = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac03_transitive_refund_${token}`,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(refund.status).toBe("processed");

      const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rows.map((row) => [row.externalId, row.status]).sort()).toEqual(
        [
          [sessionId, "refunded"],
          [paymentIntentId, "refunded"],
        ].sort(),
      );
      // A settled order is not downgraded by the refund; only linked payment
      // rows are reconciled.
      const [orderAfterRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterRefund?.status).toBe("paid");
    } finally {
      await db.delete(payments).where(eq(payments.orderId, order.id));
    }
  });

  it("keeps a same-order alias replay idempotent across session persistence and webhook settlement", async () => {
    const order = await createStripePendingOrder("alias-replay");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_alias_replay_${token}`;
    const paymentIntentId = `pi_alias_replay_${token}`;
    const session: PaymentSessionCreated = {
      status: "created",
      provider: "stripe",
      externalId: sessionId,
      clientSecret: null,
      redirectUrl: `https://checkout.stripe.test/${sessionId}`,
      amountInCents: order.totalInCents,
      currency: order.currency,
      providerStatus: "open",
      raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
    };
    await paymentService.persistPaymentSession({ orderId: order.id, provider: "stripe", session });
    await paymentService.persistPaymentSession({ orderId: order.id, provider: "stripe", session });

    const [rowAfterReplay] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(await db.select().from(payments).where(eq(payments.orderId, order.id))).toHaveLength(1);
    expect(rowAfterReplay).toMatchObject({
      externalId: sessionId,
      status: "pending",
      amountInCents: order.totalInCents,
      currency: order.currency,
      payload: { externalPaymentAliases: [paymentIntentId] },
    });

    const signed = signedStripeEvent({
      id: `evt_alias_replay_${token}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: paymentIntentId,
          amount: order.totalInCents,
          amount_received: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    const result = await paymentService.processWebhook({
      provider: "stripe",
      ...signed,
      secret: webhookSecret,
    });
    expect(result.status).toBe("processed");
    const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      externalId: sessionId,
      status: "succeeded",
      amountInCents: order.totalInCents,
      currency: order.currency,
    });
    const [settledOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(settledOrder?.status).toBe("paid");
  });

  it("serializes concurrent cross-order claims for the same alias under the ownership lock", async () => {
    const firstOrder = await createStripePendingOrder("alias-race-first");
    const secondOrder = await createStripePendingOrder("alias-race-second");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const ownedIdentifier = `pi_alias_race_${token}`;

    const results = await Promise.allSettled([
      paymentService.persistPaymentSession({
        orderId: firstOrder.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: `cs_alias_race_a_${token}`,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/cs_alias_race_a_${token}`,
          amountInCents: firstOrder.totalInCents,
          currency: firstOrder.currency,
          providerStatus: "open",
          raw: { id: `cs_alias_race_a_${token}`, payment_intent: ownedIdentifier },
        },
      }),
      paymentService.persistPaymentSession({
        orderId: secondOrder.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: `cs_alias_race_b_${token}`,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/cs_alias_race_b_${token}`,
          amountInCents: secondOrder.totalInCents,
          currency: secondOrder.currency,
          providerStatus: "open",
          raw: { id: `cs_alias_race_b_${token}`, payment_intent: ownedIdentifier },
        },
      }),
    ]);

    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter(
      (result): result is PromiseRejectedResult => result.status === "rejected",
    );
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toMatchObject({ code: "external_id_conflict" });

    const rows = await db
      .select()
      .from(payments)
      .where(inArray(payments.orderId, [firstOrder.id, secondOrder.id]));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.payload).toMatchObject({ externalPaymentAliases: [ownedIdentifier] });
  });

  it("takes provider-identifier advisory locks before payment row locks (#354 lock order)", async () => {
    const order = await createStripePendingOrder("lock-order-webhook");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_lock_order_${token}`;
    const paymentIntentId = `pi_lock_order_${token}`;
    const chargeId = `ch_lock_order_${token}`;
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session: {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
      },
    });
    const [paymentRow] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    if (!paymentRow) throw new Error("Expected the persisted payment row");

    // An unrelated transaction holds the payment row FOR UPDATE, so the webhook
    // must wait at its payment-row lock step while holding lock order A.
    const holderConnection = postgres(runtimeDatabaseUrl(), {
      max: 1,
      prepare: false,
      connect_timeout: 5,
    });
    const probeConnection = postgres(runtimeDatabaseUrl(), {
      max: 1,
      prepare: false,
      connect_timeout: 5,
    });
    let markRowLocked!: () => void;
    let releaseRowLock!: () => void;
    const rowLocked = new Promise<void>((resolve) => {
      markRowLocked = resolve;
    });
    const hold = new Promise<void>((resolve) => {
      releaseRowLock = resolve;
    });
    const holder = holderConnection.begin(async (tx) => {
      await tx`select id from payments where id = ${paymentRow.id} for update`;
      markRowLocked();
      await hold;
    });
    const holderSettled = holder.then(
      () => ({ status: "fulfilled" as const }),
      (reason: unknown) => ({ status: "rejected" as const, reason }),
    );

    const advisoryKey = `payments.provider_identifier:stripe:${paymentIntentId}`;
    let webhookSettled: Promise<
      | { status: "fulfilled"; result: Awaited<ReturnType<typeof paymentService.processWebhook>> }
      | { status: "rejected"; reason: unknown }
    > | null = null;
    try {
      // The row lock is held before the webhook starts, so the webhook cannot
      // run past its payment-row lock step until this transaction releases it.
      await rowLocked;
      const webhook = paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_lock_order_${token}`,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      webhookSettled = webhook.then(
        (result) => ({ status: "fulfilled" as const, result }),
        (reason: unknown) => ({ status: "rejected" as const, reason }),
      );

      // Wait until the webhook transaction is actually blocked on the held
      // payment row, so the probe observes that transaction's lock state.
      const deadline = Date.now() + 5_000;
      let waiting = false;
      while (Date.now() < deadline && !waiting) {
        const rows = await db.execute<{ count: number }>(
          sql`select count(*)::int as count from pg_stat_activity
              where state = 'active' and wait_event_type = 'Lock'
                and query ilike '%"payments"%'`,
        );
        waiting = ((rows as unknown as Array<{ count: number }>)[0]?.count ?? 0) > 0;
        if (!waiting) await new Promise((resolve) => setTimeout(resolve, 20));
      }
      expect(waiting).toBe(true);

      // pg_try_advisory_lock conflicts with the webhook's transaction-scoped
      // advisory lock. It returns false only when the webhook already holds
      // the provider-identifier advisory lock while waiting on the payment row.
      await probeConnection.begin(async (tx) => {
        const rows = await tx`
          select pg_try_advisory_lock(hashtextextended(${advisoryKey}, 0)) as acquired
        `;
        const acquired = Boolean(rows[0]?.acquired);
        if (acquired) {
          await tx`select pg_advisory_unlock(hashtextextended(${advisoryKey}, 0))`;
        }
        expect(acquired).toBe(false);
      });

      releaseRowLock();
      await holderSettled;
      const settled = await webhookSettled;
      if (settled.status !== "fulfilled") throw settled.reason;
      expect(settled.result.status).toBe("processed");
    } finally {
      // Release the held row first so a webhook stuck on the lock step can
      // finish and close its transaction before cleanup runs.
      releaseRowLock();
      await holderSettled.catch(() => {});
      await webhookSettled;
      await holderConnection.end().catch(() => {});
      await probeConnection.end().catch(() => {});
    }

    const [settledOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(settledOrder?.status).toBe("paid");
  });

  it("treats a verified full refund of a pending order as terminal and releases its holds (PAY-TERM-AC-01/AC-02)", async () => {
    const order = await createStripePendingOrder("ac01-refund-first");
    const sessionId = `cs_ac01_${Date.now()}`;
    const paymentIntentId = `pi_ac01_${Date.now()}`;
    const chargeId = `ch_ac01_${Date.now()}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      const [stockBeforeRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      if (!stockBeforeRefund) throw new Error("Expected inventory fixture row");

      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: sessionId,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/${sessionId}`,
          amountInCents: order.totalInCents,
          currency: order.currency,
          providerStatus: "open",
          raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
        },
      });

      const refundEventId = `evt_ac01_refund_${Date.now()}`;
      const secondRefundEventId = `evt_ac01_refund_again_${Date.now()}`;
      const lateSuccessEventId = `evt_ac01_late_success_${Date.now()}`;
      const refund = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: refundEventId,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(refund.status).toBe("processed");
      expect(refund.paymentStatus).toBe("refunded");

      const [orderAfterRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterRefund?.status).toBe("refunded");

      const [paymentAfterRefund] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterRefund?.status).toBe("refunded");
      expect(paymentAfterRefund?.externalId).toBe(sessionId);
      expect(paymentAfterRefund?.amountInCents).toBe(order.totalInCents);
      expect(paymentAfterRefund?.currency).toBe(order.currency);

      const [stockAfterRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterRefund).toMatchObject({
        totalStock: stockBeforeRefund.totalStock,
        reservedStock: stockBeforeRefund.reservedStock - 1,
        availableStock: stockBeforeRefund.availableStock + 1,
      });

      const [bookingAfterRefund] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterRefund).toMatchObject({
        orderId: order.id,
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "payment_refunded",
      });
      expect(confirmationSpy).not.toHaveBeenCalled();

      // A later signed success event is recorded, but cannot move the terminal
      // order to paid, commit stock, or confirm the released booking.
      const lateSuccess = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: lateSuccessEventId,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(lateSuccess.status).toBe("processed");

      const [orderAfterLateSuccess] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterLateSuccess?.status).toBe("refunded");
      const [paymentAfterLateSuccess] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterLateSuccess?.status).toBe("refunded");
      const [stockAfterLateSuccess] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterLateSuccess).toEqual(stockAfterRefund);
      const [bookingAfterLateSuccess] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterLateSuccess?.status).toBe("cancelled");
      expect(confirmationSpy).not.toHaveBeenCalled();

      // Replaying the refund and another distinct refund signal stay
      // idempotent: no second release, same terminal states, one ledger row
      // per distinct event.
      const replay = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: refundEventId,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(replay.status).toBe("already_processed");
      const secondRefund = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: secondRefundEventId,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(secondRefund.status).toBe("processed");
      expect(secondRefund.paymentStatus).toBe("refunded");

      const [stockAfterReplay] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterReplay).toEqual(stockAfterRefund);
      const [orderAfterReplay] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterReplay?.status).toBe("refunded");
      const [bookingAfterReplay] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterReplay?.status).toBe("cancelled");
      const ledger = await db
        .select()
        .from(processedWebhookEvents)
        .where(
          inArray(processedWebhookEvents.eventId, [
            refundEventId,
            secondRefundEventId,
            lateSuccessEventId,
          ]),
        );
      expect(ledger).toHaveLength(3);
      for (const eventId of [refundEventId, secondRefundEventId, lateSuccessEventId]) {
        expect(ledger.filter((row) => row.eventId === eventId)).toHaveLength(1);
      }
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("keeps a settled order and booking intact when a full refund arrives after success (PAY-TERM-AC-04)", async () => {
    const order = await createStripePendingOrder("ac04-success-first");
    const sessionId = `cs_ac04_sf_${Date.now()}`;
    const paymentIntentId = `pi_ac04_sf_${Date.now()}`;
    const chargeId = `ch_ac04_sf_${Date.now()}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: sessionId,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/${sessionId}`,
          amountInCents: order.totalInCents,
          currency: order.currency,
          providerStatus: "open",
          raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
        },
      });
      const successEventId = `evt_ac04_sf_success_${Date.now()}`;
      const refundEventId = `evt_ac04_sf_refund_${Date.now()}`;
      const successResult = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: successEventId,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      const [stockAfterSettlement] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const [bookingAfterSettlement] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterSettlement?.status).toBe("confirmed");
      expect(confirmationSpy).toHaveBeenCalledTimes(1);

      expect(successResult.status).toBe("processed");
      expect(successResult.paymentStatus).toBe("succeeded");
      const refund = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: refundEventId,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(refund.status).toBe("processed");

      const [orderAfterRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterRefund?.status).toBe("paid");
      const [paymentAfterRefund] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterRefund?.status).toBe("refunded");
      const [stockAfterRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterRefund).toEqual(stockAfterSettlement);
      const [bookingAfterRefund] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterRefund?.status).toBe("confirmed");
      expect(confirmationSpy).toHaveBeenCalledTimes(1);

      // One ledger row per distinct event, and replaying the earlier success
      // event after the refund is still an idempotent replay.
      const ledger = await db
        .select()
        .from(processedWebhookEvents)
        .where(inArray(processedWebhookEvents.eventId, [successEventId, refundEventId]));
      expect(ledger).toHaveLength(2);
      for (const eventId of [successEventId, refundEventId]) {
        expect(ledger.filter((row) => row.eventId === eventId)).toHaveLength(1);
      }
      const successReplay = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: successEventId,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(successReplay.status).toBe("already_processed");
      const [orderAfterReplay] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterReplay?.status).toBe("paid");
      const [paymentAfterReplay] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterReplay?.status).toBe("refunded");
      const [stockAfterSuccessReplay] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterSuccessReplay).toEqual(stockAfterSettlement);
      const [bookingAfterSuccessReplay] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterSuccessReplay?.status).toBe("confirmed");
      expect(confirmationSpy).toHaveBeenCalledTimes(1);
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("reconciles a historical session row to a terminal status when session persistence links the intent (PAY-TERM-AC-03)", async () => {
    const order = await createStripePendingOrder("ac03-late-link");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_ac03_late_${token}`;
    const paymentIntentId = `pi_ac03_late_${token}`;
    const chargeId = `ch_ac03_late_${token}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);

    try {
      // Historical row: the session payload has no PaymentIntent alias yet.
      await db.insert(payments).values({
        orderId: order.id,
        provider: "stripe",
        externalId: sessionId,
        status: "pending",
        amountInCents: order.totalInCents,
        currency: order.currency,
        payload: { session: { id: sessionId, status: "open" } },
      });

      // The success event arrives first and cannot match the unlinked session
      // row, so it creates a separate succeeded intent row and settles the order.
      await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac03_late_success_${token}`,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      const rowsBefore = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rowsBefore.map((row) => [row.externalId, row.status]).sort()).toEqual(
        [
          [sessionId, "pending"],
          [paymentIntentId, "succeeded"],
        ].sort(),
      );

      const session: PaymentSessionCreated = {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "complete" },
      };
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session,
      });

      const rowsAfter = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rowsAfter).toHaveLength(2);
      expect(
        rowsAfter.map((row) => ({
          externalId: row.externalId,
          status: row.status,
          amountInCents: row.amountInCents,
          currency: row.currency,
        })),
      ).toEqual(
        expect.arrayContaining([
          {
            externalId: sessionId,
            status: "succeeded",
            amountInCents: order.totalInCents,
            currency: order.currency,
          },
          {
            externalId: paymentIntentId,
            status: "succeeded",
            amountInCents: order.totalInCents,
            currency: order.currency,
          },
        ]),
      );
      for (const row of rowsAfter) {
        expect(row.payload.externalPaymentAliases).toContain(
          row.externalId === sessionId ? paymentIntentId : sessionId,
        );
      }
      const [orderAfterLink] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterLink?.status).toBe("paid");
      const [stockAfterLink] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const totalAfterLink = stockAfterLink!.totalStock;
      const reservedAfterLink = stockAfterLink!.reservedStock;
      const [bookingAfterLink] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterLink?.status).toBe("confirmed");

      // Replaying the link is idempotent: same rows, statuses and snapshots.
      const beforeReplay = await db.select().from(payments).where(eq(payments.orderId, order.id));
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session,
      });
      const afterReplay = await db.select().from(payments).where(eq(payments.orderId, order.id));
      // Compare stable projections sorted by external id: an unordered
      // full-row toEqual races under parallel load even when the rows are
      // unchanged (this file's rowsBefore/rowsAfter use the same idiom).
      const replayShape = (rows: typeof beforeReplay) =>
        rows
          .map((row) => ({
            externalId: row.externalId,
            status: row.status,
            amountInCents: row.amountInCents,
            currency: row.currency,
            payload: row.payload,
          }))
          .sort((a, b) => (a.externalId < b.externalId ? -1 : 1));
      expect(replayShape(afterReplay)).toEqual(replayShape(beforeReplay));
      const [stockAfterReplay] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterReplay).toMatchObject({
        totalStock: totalAfterLink,
        reservedStock: reservedAfterLink,
      });
    } finally {
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("reconciles historical session and intent rows to refunded when a refund lands before session persistence (PAY-TERM-AC-03)", async () => {
    const order = await createStripePendingOrder("ac03-refund-first-link");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_ac03_refund_${token}`;
    const paymentIntentId = `pi_ac03_refund_${token}`;
    const chargeId = `ch_ac03_refund_${token}`;
    const refundEventId = `evt_ac03_refund_first_${token}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      const [stockBefore] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));

      // Historical row: the session payload has no PaymentIntent alias yet.
      await db.insert(payments).values({
        orderId: order.id,
        provider: "stripe",
        externalId: sessionId,
        status: "pending",
        amountInCents: order.totalInCents,
        currency: order.currency,
        payload: { session: { id: sessionId, status: "open" } },
      });

      await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: refundEventId,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });

      const [orderAfterRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterRefund?.status).toBe("refunded");
      const [stockAfterRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterRefund).toMatchObject({
        totalStock: stockBefore!.totalStock,
        reservedStock: stockBefore!.reservedStock - 1,
        availableStock: stockBefore!.availableStock + 1,
      });
      const [bookingAfterRefund] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterRefund).toMatchObject({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "payment_refunded",
      });
      expect(confirmationSpy).not.toHaveBeenCalled();
      const ledger = await db
        .select()
        .from(processedWebhookEvents)
        .where(eq(processedWebhookEvents.eventId, refundEventId));
      expect(ledger).toHaveLength(1);
      const rowsAfterRefund = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(rowsAfterRefund.map((row) => [row.externalId, row.status]).sort()).toEqual(
        [
          [sessionId, "pending"],
          [chargeId, "refunded"],
        ].sort(),
      );

      const session: PaymentSessionCreated = {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "expired" },
      };
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session,
      });

      const rowsAfterLink = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rowsAfterLink).toHaveLength(2);
      expect(
        rowsAfterLink.map((row) => ({
          externalId: row.externalId,
          status: row.status,
          amountInCents: row.amountInCents,
          currency: row.currency,
        })),
      ).toEqual(
        expect.arrayContaining([
          {
            externalId: sessionId,
            status: "refunded",
            amountInCents: order.totalInCents,
            currency: order.currency,
          },
          {
            externalId: chargeId,
            status: "refunded",
            amountInCents: order.totalInCents,
            currency: order.currency,
          },
        ]),
      );
      for (const row of rowsAfterLink) {
        expect(row.payload.externalPaymentAliases).toEqual(
          expect.arrayContaining([paymentIntentId]),
        );
      }
      const [orderAfterLink] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterLink?.status).toBe("refunded");
      const [stockAfterLink] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterLink).toEqual(stockAfterRefund);
      const [bookingAfterLink] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterLink?.status).toBe("cancelled");
      expect(confirmationSpy).not.toHaveBeenCalled();
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("treats a full refund that lands before session persistence as terminal and reconciles on late persistence (PAY-TERM-AC-01/AC-03/AC-04)", async () => {
    const order = await createStripePendingOrder("ac04-refund-before-persist");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const sessionId = `cs_ac04_rbp_${token}`;
    const paymentIntentId = `pi_ac04_rbp_${token}`;
    const chargeId = `ch_ac04_rbp_${token}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      const [stockBeforeRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));

      // The refund webhook arrives while no payment row exists at all (session
      // persistence has not happened yet). It creates the refunded row for the
      // charge's own identifier and terminates the pending order.
      await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac04_rbp_refund_${token}`,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });

      const [orderAfterRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterRefund?.status).toBe("refunded");
      const rowsAfterRefund = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(rowsAfterRefund).toHaveLength(1);
      expect(rowsAfterRefund[0]).toMatchObject({
        externalId: chargeId,
        status: "refunded",
        amountInCents: order.totalInCents,
        currency: order.currency,
      });
      expect(rowsAfterRefund[0]?.payload).toMatchObject({
        externalPaymentAliases: [paymentIntentId],
      });

      const [stockAfterRefund] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterRefund).toMatchObject({
        totalStock: stockBeforeRefund!.totalStock,
        reservedStock: stockBeforeRefund!.reservedStock - 1,
        availableStock: stockBeforeRefund!.availableStock + 1,
      });
      const [bookingAfterRefund] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterRefund).toMatchObject({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "payment_refunded",
      });
      expect(confirmationSpy).not.toHaveBeenCalled();

      // Late session persistence links through the refunded row's PaymentIntent
      // alias and enriches that row instead of inserting a duplicate pending one.
      const session: PaymentSessionCreated = {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
      };
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session,
      });

      const rowsAfterLink = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rowsAfterLink).toHaveLength(1);
      expect(rowsAfterLink[0]).toMatchObject({
        externalId: chargeId,
        status: "refunded",
        amountInCents: order.totalInCents,
        currency: order.currency,
      });
      expect(rowsAfterLink[0]?.payload).toMatchObject({
        redirectUrl: session.redirectUrl,
        providerStatus: "open",
      });
      expect(rowsAfterLink[0]?.payload.externalPaymentAliases).toEqual(
        expect.arrayContaining([paymentIntentId, sessionId]),
      );

      // A later success event still cannot resurrect the terminal order.
      const lateSuccess = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac04_rbp_late_success_${token}`,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(lateSuccess.status).toBe("processed");
      const [orderAfterLateSuccess] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterLateSuccess?.status).toBe("refunded");
      const [paymentAfterLateSuccess] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterLateSuccess?.status).toBe("refunded");
      const [stockAfterLateSuccess] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterLateSuccess).toEqual(stockAfterRefund);
      const [bookingAfterLateSuccess] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterLateSuccess?.status).toBe("cancelled");
      expect(confirmationSpy).not.toHaveBeenCalled();
      const ledger = await db
        .select()
        .from(processedWebhookEvents)
        .where(
          inArray(processedWebhookEvents.eventId, [
            `evt_ac04_rbp_refund_${token}`,
            `evt_ac04_rbp_late_success_${token}`,
          ]),
        );
      expect(ledger).toHaveLength(2);
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("keeps a partial refund settled so a later success event can settle the order", async () => {
    const order = await createStripePendingOrder("partial-refund");
    const sessionId = `cs_partial_${Date.now()}`;
    const paymentIntentId = `pi_partial_${Date.now()}`;
    const chargeId = `ch_partial_${Date.now()}`;
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session: {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
      },
    });

    const partialRefund = signedStripeEvent({
      id: `evt_partial_refund_${Date.now()}`,
      type: "charge.refunded",
      data: {
        object: {
          id: chargeId,
          payment_intent: paymentIntentId,
          amount: order.totalInCents,
          amount_refunded: Math.max(1, Math.floor(order.totalInCents / 2)),
          refunded: false,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      ...partialRefund,
      secret: webhookSecret,
    });

    // A partial refund is not settlement evidence: reordering it ahead of the
    // success event must not mark paid, commit stock, or settle the payment.
    const [orderAfterRefundOnly] = await db.select().from(orders).where(eq(orders.id, order.id));
    const [paymentAfterRefundOnly] = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, order.id));
    expect(orderAfterRefundOnly?.status).toBe("pending_payment");
    expect(paymentAfterRefundOnly?.status).toBe("pending");

    const success = signedStripeEvent({
      id: `evt_success_after_partial_refund_${Date.now()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: paymentIntentId,
          amount: order.totalInCents,
          amount_received: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      ...success,
      secret: webhookSecret,
    });

    const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
    const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe("succeeded");
    expect(updatedOrder?.status).toBe("paid");

    // A delayed partial refund after settlement preserves the settled status.
    const delayedPartialRefund = signedStripeEvent({
      id: `evt_delayed_partial_refund_${Date.now()}`,
      type: "charge.refunded",
      data: {
        object: {
          id: chargeId,
          payment_intent: paymentIntentId,
          amount: order.totalInCents,
          amount_refunded: 1,
          refunded: false,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      ...delayedPartialRefund,
      secret: webhookSecret,
    });
    const [rowAfterDelayedRefund] = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, order.id));
    const [orderAfterDelayedRefund] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(rowAfterDelayedRefund?.status).toBe("succeeded");
    expect(orderAfterDelayedRefund?.status).toBe("paid");
  });

  it("does not let delayed failure or pending events downgrade success or refund", async () => {
    const order = await createStripePendingOrder("delayed-events");
    const sessionId = `cs_delayed_${Date.now()}`;
    const paymentIntentId = `pi_delayed_${Date.now()}`;
    const chargeId = `ch_delayed_${Date.now()}`;
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session: {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
      },
    });

    const send = (event: Record<string, unknown>) => {
      const signed = signedStripeEvent(event);
      return paymentService.processWebhook({
        provider: "stripe",
        ...signed,
        secret: webhookSecret,
      });
    };
    const eventObject = (overrides: Record<string, unknown>) => ({
      amount: order.totalInCents,
      currency: order.currency.toLowerCase(),
      metadata: { orderId: order.id },
      ...overrides,
    });

    await send({
      id: `evt_success_${Date.now()}`,
      type: "checkout.session.completed",
      data: {
        object: eventObject({
          id: sessionId,
          payment_intent: paymentIntentId,
          amount_total: order.totalInCents,
          payment_status: "paid",
        }),
      },
    });
    const [stockAfterSuccess] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));

    await send({
      id: `evt_late_failure_${Date.now()}`,
      type: "payment_intent.payment_failed",
      data: {
        object: eventObject({
          id: paymentIntentId,
          amount_received: 0,
        }),
      },
    });
    let [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(payment?.status).toBe("succeeded");

    await send({
      id: `evt_refund_${Date.now()}`,
      type: "charge.refunded",
      data: {
        object: eventObject({
          id: chargeId,
          payment_intent: paymentIntentId,
          amount_refunded: order.totalInCents,
          refunded: true,
        }),
      },
    });
    await send({
      id: `evt_failure_after_refund_${Date.now()}`,
      type: "payment_intent.payment_failed",
      data: {
        object: eventObject({
          id: paymentIntentId,
          amount_received: 0,
        }),
      },
    });
    await send({
      id: `evt_expired_after_refund_${Date.now()}`,
      type: "checkout.session.expired",
      data: {
        object: eventObject({
          id: sessionId,
          amount_total: order.totalInCents,
        }),
      },
    });

    const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
    const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    const [stockAfterDelayedEvents] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.externalId).toBe(sessionId);
    expect(rows[0]?.status).toBe("refunded");
    expect(updatedOrder?.status).toBe("paid");
    expect(stockAfterDelayedEvents?.totalStock).toBe(stockAfterSuccess?.totalStock);
    expect(stockAfterDelayedEvents?.reservedStock).toBe(stockAfterSuccess?.reservedStock);
  });

  it("ignores a failure event for a session the current attempt no longer uses", async () => {
    const order = await createStripePendingOrder("superseded-failure");
    const attemptKey = `checkout_${order.id}`;
    const currentSessionId = `cs_current_${Date.now()}`;
    const olderSessionId = `cs_older_${Date.now()}`;

    await beginPaymentDispatch({
      orderId: order.id,
      provider: "stripe",
      idempotencyKey: attemptKey,
    });
    await markPaymentSessionCreated({
      orderId: order.id,
      provider: "stripe",
      externalId: currentSessionId,
      idempotencyKey: attemptKey,
    });

    const send = (event: Record<string, unknown>) => {
      const signed = signedStripeEvent(event);
      return paymentService.processWebhook({
        provider: "stripe",
        ...signed,
        secret: webhookSecret,
      });
    };
    const expired = (sessionId: string, eventId: string) => ({
      id: eventId,
      type: "checkout.session.expired",
      data: {
        object: {
          id: sessionId,
          amount_total: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });

    // The buyer retried: an older session expiring must not cancel the order the
    // successor session can still be paid on.
    await send(expired(olderSessionId, `evt_older_${Date.now()}`));
    let [row] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(row?.status).toBe("pending_payment");
    expect((row?.metadata as Record<string, unknown>).settlementConflict).toMatchObject({
      reason: "failure_for_superseded_session",
    });

    // The current session's expiry is the real thing.
    await send(expired(currentSessionId, `evt_current_${Date.now()}`));
    [row] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(row?.status).toBe("cancelled");
    expect(readPaymentAttempt(row?.metadata)).toMatchObject({ status: "no_payment" });
  });

  it("creates a fresh order after a definitive failure cancels the attempt", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`checkout_retry_${Date.now()}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });

    const cart = await cartService.getCart(cartId);
    if (!cart || cart.items.length === 0) {
      throw new Error("Failed to prepare retry cart");
    }
    const [stockBeforeAttempts] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    if (!stockBeforeAttempts) throw new Error("Expected stockBeforeAttempts to exist");

    const baseKey = stableCheckoutIdempotencyKey(
      cartId,
      cart.items.map((item) => ({ id: item.id, quantity: item.quantity })),
    );

    const checkoutInput = {
      cartId,
      guestEmail: "checkout-retry@commerce.local",
      shippingAddress: {
        fullName: "Checkout Retry",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      billingAddress: {
        fullName: "Checkout Retry",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      clearCart: false,
    };

    const first = await orderService.checkout({
      ...checkoutInput,
      idempotencyKey: baseKey,
    });
    ordersToCleanUp.add(first.id);
    expect(first.status).toBe("pending_payment");

    // Deferred clearing keeps the same cart retryable after a cancel.
    const cartAfterOrder = await cartService.getCart(cartId);
    expect(cartAfterOrder?.items).toHaveLength(1);

    const cancelled = await orderService.cancelPendingOrderAndReleaseStock(first.id);
    expect(cancelled).toBe(true);

    const second = await orderService.checkout({
      ...checkoutInput,
      idempotencyKey: nextOrderAttemptKey(baseKey, first.id),
    });
    ordersToCleanUp.add(second.id);
    expect(second.id).not.toBe(first.id);
    expect(second.status).toBe("pending_payment");

    const latest = await orderService.getLatestOrderByIdempotencyPrefix(baseKey);
    expect(latest?.id).toBe(second.id);

    const [stock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stock?.reservedStock).toBe(stockBeforeAttempts.reservedStock + 1);
  });

  async function createPendingBookingForOrder(order: { id: string; guestEmail: string | null }) {
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const [collaborator] = await db
      .insert(users)
      .values({
        email: `ac04-collab-${token}@commerce.local`,
        passwordHash: "dummy",
        role: "customer",
      })
      .returning({ id: users.id });
    if (!collaborator) throw new Error("Failed to create booking collaborator fixture");
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const [booking] = await db
      .insert(bookings)
      .values({
        bookingNumber: `BK-AC04-${token}`,
        orderId: order.id,
        collaboratorId: collaborator.id,
        customerEmail: order.guestEmail,
        scheduledStartAt: start,
        scheduledEndAt: new Date(start.getTime() + 30 * 60 * 1000),
        durationMinutes: 30,
        status: "pending",
      })
      .returning();
    if (!booking) throw new Error("Failed to create pending booking fixture");
    return { booking, collaborator };
  }

  it("completes a refund order closed by a legacy acknowledgment exactly once on redelivery", async () => {
    const order = await createStripePendingOrder("legacy-refund-ack");
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const paymentIntentId = `pi_legacy_ack_${token}`;
    const chargeId = `ch_legacy_ack_${token}`;
    const eventId = `evt_legacy_ack_${token}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);

    try {
      const [stockBefore] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      const event = {
        id: eventId,
        type: "charge.refunded",
        data: {
          object: {
            id: chargeId,
            payment_intent: paymentIntentId,
            amount: order.totalInCents,
            amount_refunded: order.totalInCents,
            refunded: true,
            currency: order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      };
      // A pre-#293 handler acknowledged this verified full refund in the replay
      // ledger and marked the payment row refunded, but left the order pending
      // with its stock reservation and booking hold intact.
      await db.insert(processedWebhookEvents).values({
        provider: "stripe",
        eventId,
        eventType: "charge.refunded",
        payload: event,
      });
      await db.insert(payments).values({
        orderId: order.id,
        provider: "stripe",
        externalId: chargeId,
        status: "refunded",
        amountInCents: order.totalInCents,
        currency: order.currency,
        payload: { externalPaymentAliases: [paymentIntentId] },
      });

      // Redelivery of the ledgered event completes the terminal transition.
      const recovered = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent(event),
        secret: webhookSecret,
      });
      expect(recovered.status).toBe("processed");
      expect(recovered.paymentStatus).toBe("refunded");

      const [orderAfter] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfter?.status).toBe("refunded");
      const [stockAfter] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfter).toMatchObject({
        totalStock: stockBefore!.totalStock,
        reservedStock: stockBefore!.reservedStock - 1,
        availableStock: stockBefore!.availableStock + 1,
      });
      const [bookingAfter] = await db.select().from(bookings).where(eq(bookings.id, booking.id));
      expect(bookingAfter).toMatchObject({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "payment_refunded",
      });
      const ledgerAfter = await db
        .select()
        .from(processedWebhookEvents)
        .where(eq(processedWebhookEvents.eventId, eventId));
      expect(ledgerAfter).toHaveLength(1);

      // A second redelivery cannot release capacity again.
      const replay = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent(event),
        secret: webhookSecret,
      });
      expect(replay.status).toBe("already_processed");
      const [stockReplay] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockReplay).toEqual(stockAfter);
    } finally {
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("settles exactly once under duplicate, reordered and concurrent signed events (FE-SETTLE AC-04)", async () => {
    const order = await createStripePendingOrder("ac04-settle");
    const sessionId = `cs_ac04_${Date.now()}`;
    const paymentIntentId = `pi_ac04_${Date.now()}`;
    const chargeId = `ch_ac04_${Date.now()}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      const [stockAfterOrder] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      if (!stockAfterOrder) throw new Error("Expected inventory fixture row");

      // Concurrent session persistence must converge on one payment row.
      const session: PaymentSessionCreated = {
        status: "created",
        provider: "stripe",
        externalId: sessionId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${sessionId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
      };
      await Promise.all([
        paymentService.persistPaymentSession({ orderId: order.id, provider: "stripe", session }),
        paymentService.persistPaymentSession({ orderId: order.id, provider: "stripe", session }),
      ]);
      const rowsAfterConcurrentPersist = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(rowsAfterConcurrentPersist).toHaveLength(1);

      const deliver = (event: Record<string, unknown>) => {
        const signed = signedStripeEvent(event);
        return paymentService.processWebhook({
          provider: "stripe",
          ...signed,
          secret: webhookSecret,
        });
      };

      // Reordered: the unpaid completion arrives before settlement evidence and
      // must not settle anything.
      const unpaidEventId = `evt_ac04_unpaid_${Date.now()}`;
      await deliver({
        id: unpaidEventId,
        type: "checkout.session.completed",
        data: {
          object: {
            id: sessionId,
            payment_intent: paymentIntentId,
            amount_total: order.totalInCents,
            payment_status: "unpaid",
            currency: order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      });
      const [orderAfterUnpaid] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterUnpaid?.status).toBe("pending_payment");
      expect(confirmationSpy).not.toHaveBeenCalled();

      // Later settlement: async success settles exactly once.
      const successEvent = {
        id: `evt_ac04_async_success_${Date.now()}`,
        type: "checkout.session.async_payment_succeeded",
        data: {
          object: {
            id: sessionId,
            payment_intent: paymentIntentId,
            latest_charge: chargeId,
            amount_total: order.totalInCents,
            payment_status: "paid",
            currency: order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      };
      const settled = await deliver(successEvent);
      expect(settled.status).toBe("processed");

      // Duplicate deliveries of the same signed event (sequential + concurrent)
      // are deduplicated by the replay ledger.
      const replays = await Promise.all([
        deliver(successEvent),
        deliver(successEvent),
        deliver(successEvent),
      ]);
      expect(replays.map((result) => result.status)).toEqual([
        "already_processed",
        "already_processed",
        "already_processed",
      ]);

      // A second, different settlement signal for the same session must not
      // settle (or fulfil) twice.
      const lateCompletionEventId = `evt_ac04_late_completion_${Date.now()}`;
      await deliver({
        id: lateCompletionEventId,
        type: "checkout.session.completed",
        data: {
          object: {
            id: sessionId,
            payment_intent: paymentIntentId,
            amount_total: order.totalInCents,
            payment_status: "paid",
            currency: order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      });

      const rows = await db.select().from(payments).where(eq(payments.orderId, order.id));
      expect(rows).toHaveLength(1);
      expect(rows[0]?.status).toBe("succeeded");

      const [settledOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(settledOrder?.status).toBe("paid");

      // Inventory committed exactly once.
      const [stockAfterSettlement] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterSettlement?.totalStock).toBe(stockAfterOrder.totalStock - 1);
      expect(stockAfterSettlement?.reservedStock).toBe(stockAfterOrder.reservedStock - 1);

      // The linked booking hold becomes confirmed with meeting links.
      const [confirmedBooking] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(confirmedBooking).toMatchObject({ orderId: order.id, status: "confirmed" });
      expect(confirmedBooking?.meetingUrl).toMatch(/^https:\/\//);
      expect(confirmedBooking?.voiceOnlyUrl).toMatch(/^https:\/\//);

      // Confirmation eligibility: exactly one success notification dispatch
      // despite duplicate and reordered events.
      expect(confirmationSpy).toHaveBeenCalledTimes(1);
      expect(confirmationSpy).toHaveBeenCalledWith(order.id);

      // Replay ledger: one row per distinct validated event; the three
      // duplicates of the success event produced exactly one ledger row.
      const ledgerRows = await db
        .select()
        .from(processedWebhookEvents)
        .where(
          inArray(processedWebhookEvents.eventId, [
            unpaidEventId,
            successEvent.id,
            lateCompletionEventId,
          ]),
        );
      expect(ledgerRows).toHaveLength(3);
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });

  it("never settles from terminal negative evidence (FE-SETTLE AC-04 terminal negative control)", async () => {
    const order = await createStripePendingOrder("ac04-terminal-negative");
    const sessionId = `cs_ac04_neg_${Date.now()}`;
    const paymentIntentId = `pi_ac04_neg_${Date.now()}`;
    const chargeId = `ch_ac04_neg_${Date.now()}`;
    const { booking, collaborator } = await createPendingBookingForOrder(order);
    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");

    try {
      const [stockAfterOrder] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));

      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: "stripe",
        session: {
          status: "created",
          provider: "stripe",
          externalId: sessionId,
          clientSecret: null,
          redirectUrl: `https://checkout.stripe.test/${sessionId}`,
          amountInCents: order.totalInCents,
          currency: order.currency,
          providerStatus: "open",
          raw: { id: sessionId, payment_intent: paymentIntentId, status: "open" },
        },
      });

      // Terminal negative evidence lands first: a full refund.
      await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac04_neg_refund_${Date.now()}`,
          type: "charge.refunded",
          data: {
            object: {
              id: chargeId,
              payment_intent: paymentIntentId,
              amount: order.totalInCents,
              amount_refunded: order.totalInCents,
              refunded: true,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });

      const [paymentAfterRefund] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterRefund?.status).toBe("refunded");

      // A later success event is valid and recorded, but the terminally
      // refunded payment can never settle the order.
      const lateSuccess = await paymentService.processWebhook({
        provider: "stripe",
        ...signedStripeEvent({
          id: `evt_ac04_neg_late_success_${Date.now()}`,
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: paymentIntentId,
              latest_charge: chargeId,
              amount: order.totalInCents,
              amount_received: order.totalInCents,
              currency: order.currency.toLowerCase(),
              metadata: { orderId: order.id },
            },
          },
        }),
        secret: webhookSecret,
      });
      expect(lateSuccess.status).toBe("processed");

      const [orderAfterLateSuccess] = await db.select().from(orders).where(eq(orders.id, order.id));
      expect(orderAfterLateSuccess?.status).not.toBe("paid");
      // PAY-TERM-AC-01: the verified full refund is terminal, not pending.
      expect(orderAfterLateSuccess?.status).toBe("refunded");

      const [paymentAfterLateSuccess] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id));
      expect(paymentAfterLateSuccess?.status).toBe("refunded");

      // No inventory commit and no booking confirmation; the terminal refund
      // released the reservation and cancelled the pending hold instead.
      const [stockAfterLateSuccess] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, testVariantId));
      expect(stockAfterLateSuccess?.totalStock).toBe(stockAfterOrder?.totalStock);
      expect(stockAfterLateSuccess?.reservedStock).toBe((stockAfterOrder?.reservedStock ?? 0) - 1);
      expect(stockAfterLateSuccess?.availableStock).toBe(
        (stockAfterOrder?.availableStock ?? 0) + 1,
      );

      const [bookingAfterLateSuccess] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, booking.id));
      expect(bookingAfterLateSuccess?.status).toBe("cancelled");
      expect(confirmationSpy).not.toHaveBeenCalled();
    } finally {
      confirmationSpy.mockRestore();
      await db.delete(bookings).where(eq(bookings.id, booking.id));
      await db.delete(users).where(eq(users.id, collaborator.id));
    }
  });
});
