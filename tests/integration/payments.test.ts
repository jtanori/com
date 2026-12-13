import { describe, it, expect, beforeAll } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { eq } from "drizzle-orm";
import { db } from "../../src/infrastructure/db/client";
import {
  orders,
  orderItems,
  payments,
  processedWebhookEvents,
  inventoryLevels,
} from "../../src/infrastructure/db/schema";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { orderService } from "../../src/modules/orders/service";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import { ConektaAdapter } from "../../src/modules/payments/conekta";
import { paymentService } from "../../src/modules/payments/service";

describe("Integration: Payment Webhooks & Replay Protection Ledger", () => {
  let testVariantId: string;
  const webhookSecret = "integration_test_secret_key_123456789";

  beforeAll(async () => {
    const prod = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Payment Test Product ${Date.now()}`,
      slug: `pay-test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      variants: [
        {
          name: "Standard",
          sku: `SKU-PAY-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          priceInCents: 5900,
          currency: "USD",
          initialStock: 50,
        },
      ],
    });
    const full = await catalogService.getProductById(prod.id);
    if (!full || !full.variants[0]) {
      throw new Error("Failed to create isolated payment test product");
    }
    testVariantId = full.variants[0].id;
  });

  it("processes successful Stripe payment, records payment, updates order to paid, and commits stock", async () => {
    // 1. Create a real cart and order
    const guestSessionId = `pay_guest_${Date.now()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });

    const order = await orderService.checkout({
      cartId,
      guestEmail: "stripe_payer@commerce.local",
      idempotencyKey: `idem_stripe_${Date.now()}`,
      shippingAddress: {
        fullName: "Jane Doe",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      billingAddress: {
        fullName: "Jane Doe",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
    });

    const [stockBeforePayment] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stockBeforePayment).toBeDefined();
    if (!stockBeforePayment) throw new Error("Expected stockBeforePayment to exist");

    const totalBefore = stockBeforePayment.totalStock;
    const reservedBefore = stockBeforePayment.reservedStock;

    // 2. Synthesize valid signed Stripe webhook
    const eventId = `evt_stripe_${Date.now()}`;
    const rawBody = JSON.stringify({
      id: eventId,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: `pi_${Date.now()}`,
          amount_received: order.totalInCents,
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });
    const signatureHeader = StripeAdapter.generateSignatureHeader(rawBody, webhookSecret);

    // 3. Process webhook
    const result = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader,
      secret: webhookSecret,
    });

    expect(result.status).toBe("processed");
    expect(result.paymentStatus).toBe("succeeded");

    // 4. Verify order transitioned to paid
    const updatedOrder = await orderService.getOrderById(order.id);
    expect(updatedOrder?.status).toBe("paid");

    // 5. Verify payment row created
    const [paymentRecord] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(paymentRecord).toBeDefined();
    if (!paymentRecord) throw new Error("Expected paymentRecord to exist");
    expect(paymentRecord.status).toBe("succeeded");

    // 6. Verify inventory commit (totalStock and reservedStock decreased)
    const [stockAfterPayment] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stockAfterPayment).toBeDefined();
    if (!stockAfterPayment) throw new Error("Expected stockAfterPayment to exist");

    expect(stockAfterPayment.totalStock).toBe(totalBefore - 1);
    expect(stockAfterPayment.reservedStock).toBe(reservedBefore - 1);

    // 7. Verify Idempotency Replay Protection: identical event replay is skipped
    const replayResult = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader,
      secret: webhookSecret,
    });
    expect(replayResult.status).toBe("already_processed");

    // Verify deduplication ledger record exists
    const [ledgerEntry] = await db
      .select()
      .from(processedWebhookEvents)
      .where(eq(processedWebhookEvents.eventId, eventId));
    expect(ledgerEntry).toBeDefined();
  });

  it("processes a failed Conekta webhook against an MXN order snapshot", async () => {
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const amountInCents = 14_500;
    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-CONEKTA-${token}`,
        guestEmail: `conekta_payer_${token}@commerce.local`,
        status: "pending_payment",
        currency: "MXN",
        paymentProvider: "conekta",
        subtotalInCents: amountInCents,
        taxInCents: 0,
        shippingInCents: 0,
        totalInCents: amountInCents,
        idempotencyKey: `idem_conekta_${token}`,
      })
      .returning();
    if (!order) throw new Error("Failed to create MXN Conekta order fixture");

    const eventId = `evt_conekta_${token}`;
    const rawBody = JSON.stringify({
      id: eventId,
      type: "order.canceled",
      data: {
        object: {
          id: `ord_conekta_${token}`,
          amount: order.totalInCents,
          currency: "mxn",
          metadata: { orderId: order.id },
        },
      },
    });
    const signatureHeader = ConektaAdapter.generateSignatureHeader(rawBody, webhookSecret);
    const result = await paymentService.processWebhook({
      provider: "conekta",
      rawBody,
      signatureHeader,
      secret: webhookSecret,
    });

    expect(result.status).toBe("processed");
    expect(result.paymentStatus).toBe("failed");
    const updatedOrder = await orderService.getOrderById(order.id);
    expect(updatedOrder?.status).toBe("cancelled");
    expect(updatedOrder?.currency).toBe("MXN");
    expect(updatedOrder?.payments).toHaveLength(1);
    expect(updatedOrder?.payments[0]).toMatchObject({
      provider: "conekta",
      status: "failed",
      amountInCents,
      currency: "MXN",
    });
  });

  it.each(["wrong_currency", "wrong_amount"] as const)(
    "leaves Conekta order, payment, replay ledger and inventory unchanged for a signed %s success event",
    async (mismatch) => {
      const token = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const amountInCents = 14_500;
      const [order] = await db
        .insert(orders)
        .values({
          orderNumber: `ORD-CONEKTA-MISMATCH-${token}`,
          guestEmail: `conekta_mismatch_${token}@commerce.local`,
          status: "pending_payment",
          currency: "MXN",
          paymentProvider: "conekta",
          subtotalInCents: amountInCents,
          taxInCents: 0,
          shippingInCents: 0,
          totalInCents: amountInCents,
          idempotencyKey: `idem_conekta_mismatch_${token}`,
        })
        .returning();
      if (!order) throw new Error("Failed to create MXN Conekta mismatch fixture");

      const eventId = `evt_conekta_mismatch_${token}`;
      try {
        await db.insert(orderItems).values({
          orderId: order.id,
          variantId: testVariantId,
          productTitle: "Webhook mismatch fixture",
          variantName: "Standard",
          sku: `SKU-CONEKTA-MISMATCH-${token}`,
          unitPriceInCents: amountInCents,
          quantity: 1,
          totalPriceInCents: amountInCents,
        });
        const [orderBefore] = await db.select().from(orders).where(eq(orders.id, order.id));
        const [stockBefore] = await db
          .select()
          .from(inventoryLevels)
          .where(eq(inventoryLevels.variantId, testVariantId));
        const rawBody = JSON.stringify({
          id: eventId,
          type: "order.paid",
          data: {
            object: {
              id: `ord_conekta_mismatch_${token}`,
              amount: mismatch === "wrong_amount" ? order.totalInCents + 1 : order.totalInCents,
              currency: mismatch === "wrong_currency" ? "usd" : "mxn",
              metadata: { orderId: order.id },
            },
          },
        });
        const signatureHeader = ConektaAdapter.generateSignatureHeader(rawBody, webhookSecret);

        await expect(
          paymentService.processWebhook({
            provider: "conekta",
            rawBody,
            signatureHeader,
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
      } finally {
        await db.delete(processedWebhookEvents).where(eq(processedWebhookEvents.eventId, eventId));
        await db.delete(orders).where(eq(orders.id, order.id));
      }
    },
  );

  it("releases a Stripe reservation on an explicit checkout-session expiry", async () => {
    const guestSessionId = `stripe_expired_${Date.now()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });
    const address = {
      fullName: "Stripe Expiry Test",
      line1: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    };
    const order = await orderService.checkout({
      cartId,
      guestEmail: `stripe_expiry_${Date.now()}@commerce.local`,
      idempotencyKey: `idem_stripe_expiry_${Date.now()}`,
      paymentProvider: "stripe",
      shippingAddress: address,
      billingAddress: address,
    });

    const [stockBeforeFailure] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    if (!stockBeforeFailure) throw new Error("Expected stockBeforeFailure to exist");

    const rawBody = JSON.stringify({
      id: `evt_stripe_expired_${Date.now()}`,
      type: "checkout.session.expired",
      data: {
        object: {
          id: `cs_expired_${Date.now()}`,
          amount_total: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    const signatureHeader = StripeAdapter.generateSignatureHeader(rawBody, webhookSecret);
    const result = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader,
      secret: webhookSecret,
    });

    expect(result.status).toBe("processed");
    expect(result.paymentStatus).toBe("failed");
    const updatedOrder = await orderService.getOrderById(order.id);
    expect(updatedOrder?.status).toBe("cancelled");
    const [stockAfterFailure] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, testVariantId));
    expect(stockAfterFailure?.availableStock).toBe(stockBeforeFailure.availableStock + 1);
    expect(stockAfterFailure?.reservedStock).toBe(stockBeforeFailure.reservedStock - 1);
  });
});
