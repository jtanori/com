import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { NextRequest } from "next/server";
import { POST as stripeWebhookHandler } from "../../src/app/api/webhooks/stripe/route";
import { POST as conektaWebhookHandler } from "../../src/app/api/webhooks/conekta/route";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import { ConektaAdapter } from "../../src/modules/payments/conekta";
import { db } from "../../src/infrastructure/db/client";
import { orders, processedWebhookEvents } from "../../src/infrastructure/db/schema";
import { inArray, eq } from "drizzle-orm";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { orderService } from "../../src/modules/orders/service";

describe("Integration: Live Webhook HTTP Route Handlers", () => {
  let testVariantId: string;

  // Hermetic webhook secrets (ISS-120, option A): the route handlers call
  // processWebhook without an explicit secret, so the adapters resolve the
  // verification secret from the environment. CI sets distinct values
  // (ci.yml: STRIPE_WEBHOOK_SECRET=whsec_test_ci_secret), which broke the
  // Stripe fixture with a signature mismatch (400 vs 200) while local dev —
  // where the vars are unset — fell back to the same dev defaults the
  // fixtures use. Stubbing here makes both tests deterministic in every
  // environment. Note (ISS-122): conekta.ts now resolves CONEKTA_WEBHOOK_SECRET
  // first with CONEKTA_SECRET_KEY as a legacy fallback; both remain stubbed to
  // the same fixture value so this file stays hermetic regardless of which
  // name resolves. (Comment-only update; stubs and assertions unchanged.)
  const STRIPE_FIXTURE_SECRET = "whsec_default_dev_secret";
  const CONEKTA_FIXTURE_SECRET = "key_default_dev_secret";

  beforeEach(() => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", STRIPE_FIXTURE_SECRET);
    vi.stubEnv("CONEKTA_SECRET_KEY", CONEKTA_FIXTURE_SECRET);
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", CONEKTA_FIXTURE_SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  beforeAll(async () => {
    const prod = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Webhook Test Product ${Date.now()}`,
      slug: `wh-test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      variants: [
        {
          name: "Standard",
          sku: `SKU-WH-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          priceInCents: 4500,
          currency: "USD",
          initialStock: 30,
        },
      ],
    });
    const full = await catalogService.getProductById(prod.id);
    testVariantId = full!.variants[0]!.id;
  });

  it("handles Stripe webhook POST request via live Next.js route handler", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`stripe_route_${Date.now()}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });

    const order = await orderService.checkout({
      cartId,
      guestEmail: "stripe_route@commerce.local",
      idempotencyKey: `idem_wh_stripe_${Date.now()}`,
      shippingAddress: {
        fullName: "Test User",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      billingAddress: {
        fullName: "Test User",
        line1: "123 Main St",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
    });

    const secret = STRIPE_FIXTURE_SECRET;
    const rawBody = JSON.stringify({
      id: `evt_route_stripe_${Date.now()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: `pi_route_${Date.now()}`,
          amount_received: order.totalInCents,
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });

    const signature = StripeAdapter.generateSignatureHeader(rawBody, secret);

    const req = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: {
        "stripe-signature": signature,
        "content-type": "application/json",
      },
      body: rawBody,
    });

    const response = await stripeWebhookHandler(req);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.status).toBe("processed");
    expect(data.orderId).toBe(order.id);
  });

  it("handles Conekta webhook POST request via live Next.js route handler", async () => {
    // Conekta only accepts MXN. Insert an immutable MXN order fixture directly
    // so this webhook-route test does not pretend an older USD checkout can be
    // re-denominated by the incoming provider event.
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const amountInCents = 4500;
    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-CONEKTA-${token}`,
        guestEmail: `conekta_route_${token}@commerce.local`,
        status: "pending_payment",
        currency: "MXN",
        paymentProvider: "conekta",
        subtotalInCents: amountInCents,
        taxInCents: 0,
        shippingInCents: 0,
        totalInCents: amountInCents,
        idempotencyKey: `idem_wh_conekta_${token}`,
      })
      .returning();
    if (!order) throw new Error("Failed to create MXN Conekta webhook fixture");

    const secret = CONEKTA_FIXTURE_SECRET;
    const rawBody = JSON.stringify({
      id: `evt_route_conekta_${Date.now()}`,
      type: "order.paid",
      data: {
        object: {
          id: `ord_route_conekta_${Date.now()}`,
          amount: order.totalInCents,
          currency: "mxn",
          metadata: { orderId: order.id },
        },
      },
    });

    const signature = ConektaAdapter.generateSignatureHeader(rawBody, secret);

    const req = new NextRequest("http://localhost:3000/api/webhooks/conekta", {
      method: "POST",
      headers: {
        "x-conekta-signature": signature,
        "content-type": "application/json",
      },
      body: rawBody,
    });

    const response = await conektaWebhookHandler(req);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.status).toBe("processed");
    expect(data.orderId).toBe(order.id);
  });

  async function createStripeRouteOrder(label: string) {
    const token = `${label}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const cartId = await cartService.getOrCreateGuestCart(`wh_route_${token}`);
    await cartService.addItem(cartId, { variantId: testVariantId, quantity: 1 });
    const address = {
      fullName: "Test User",
      line1: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    };
    const order = await orderService.checkout({
      cartId,
      guestEmail: `${token}@commerce.local`,
      idempotencyKey: `idem_wh_route_${token}`,
      shippingAddress: address,
      billingAddress: address,
    });
    return order;
  }

  function stripeRouteRequest(rawBody: string, secretForSigning: string) {
    return new NextRequest("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: {
        "stripe-signature": StripeAdapter.generateSignatureHeader(rawBody, secretForSigning),
        "content-type": "application/json",
      },
      body: rawBody,
    });
  }

  it("does not settle an order from a completed-but-unpaid session (FE-SETTLE AC-03)", async () => {
    const order = await createStripeRouteOrder("unpaid_completion");
    const sessionId = `cs_unpaid_${Date.now()}`;
    const paymentIntentId = `pi_unpaid_${Date.now()}`;

    const completedUnpaid = JSON.stringify({
      id: `evt_unpaid_${Date.now()}`,
      type: "checkout.session.completed",
      data: {
        object: {
          id: sessionId,
          payment_intent: paymentIntentId,
          amount_total: order.totalInCents,
          payment_status: "unpaid",
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });

    const unpaidResponse = await stripeWebhookHandler(
      stripeRouteRequest(completedUnpaid, STRIPE_FIXTURE_SECRET),
    );
    expect(unpaidResponse.status).toBe(200);
    expect((await unpaidResponse.json()).status).toBe("processed");

    // A completed hosted session without settlement must not mark paid.
    const [afterUnpaid] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(afterUnpaid?.status).toBe("pending_payment");

    // The async settlement event then settles exactly once.
    const asyncSuccess = JSON.stringify({
      id: `evt_async_success_${Date.now()}`,
      type: "checkout.session.async_payment_succeeded",
      data: {
        object: {
          id: sessionId,
          payment_intent: paymentIntentId,
          amount_total: order.totalInCents,
          payment_status: "paid",
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });
    const settledResponse = await stripeWebhookHandler(
      stripeRouteRequest(asyncSuccess, STRIPE_FIXTURE_SECRET),
    );
    expect(settledResponse.status).toBe(200);

    const [afterSettled] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(afterSettled?.status).toBe("paid");
  });

  it("rejects missing/unknown payment status without suppressing a later valid event (AC-02)", async () => {
    const order = await createStripeRouteOrder("unknown_status");
    const sessionId = `cs_unknown_${Date.now()}`;
    const paymentIntentId = `pi_unknown_${Date.now()}`;

    const badEventIds: string[] = [];
    for (const paymentStatus of [undefined, "requires_action"]) {
      const eventId = `evt_unknown_status_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      badEventIds.push(eventId);
      const completedBad = JSON.stringify({
        id: eventId,
        type: "checkout.session.completed",
        data: {
          object: {
            id: sessionId,
            payment_intent: paymentIntentId,
            amount_total: order.totalInCents,
            currency: "usd",
            metadata: { orderId: order.id },
            ...(paymentStatus ? { payment_status: paymentStatus } : {}),
          },
        },
      });
      const response = await stripeWebhookHandler(
        stripeRouteRequest(completedBad, STRIPE_FIXTURE_SECRET),
      );
      expect(response.status).toBe(400);
    }

    // Unsupported evidence never entered the replay ledger and never changed
    // the order.
    const [orderAfterBad] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderAfterBad?.status).toBe("pending_payment");
    const ledgerRows = await db
      .select()
      .from(processedWebhookEvents)
      .where(inArray(processedWebhookEvents.eventId, badEventIds));
    expect(ledgerRows).toHaveLength(0);

    // A later valid settlement event is processed normally.
    const success = JSON.stringify({
      id: `evt_valid_after_unknown_${Date.now()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: paymentIntentId,
          amount_received: order.totalInCents,
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });
    const response = await stripeWebhookHandler(stripeRouteRequest(success, STRIPE_FIXTURE_SECRET));
    expect(response.status).toBe(200);
    const [afterValid] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(afterValid?.status).toBe("paid");
  });

  it("fails closed on development-only verification material in deployed environments (AC-01)", async () => {
    const order = await createStripeRouteOrder("prod_fail_closed");
    vi.stubEnv("NODE_ENV", "production");
    // The provider is unconfigured and only the public development secret is
    // set: the route must refuse instead of verifying with it.
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", STRIPE_FIXTURE_SECRET);
    vi.stubEnv("CONEKTA_PRIVATE_KEY", "");
    vi.stubEnv("CONEKTA_SECRET_KEY", "");
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", CONEKTA_FIXTURE_SECRET);

    const signedWithDevSecret = JSON.stringify({
      id: `evt_prod_fail_closed_${Date.now()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: `pi_prod_fail_closed_${Date.now()}`,
          amount_received: order.totalInCents,
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });
    const stripeResponse = await stripeWebhookHandler(
      stripeRouteRequest(signedWithDevSecret, STRIPE_FIXTURE_SECRET),
    );
    expect(stripeResponse.status).toBe(400);

    const conektaBody = JSON.stringify({
      id: `evt_prod_fail_closed_conekta_${Date.now()}`,
      type: "order.paid",
      data: {
        object: {
          id: `ord_prod_fail_closed_${Date.now()}`,
          amount: order.totalInCents,
          currency: "mxn",
          metadata: { orderId: order.id },
        },
      },
    });
    const conektaResponse = await conektaWebhookHandler(
      new NextRequest("http://localhost:3000/api/webhooks/conekta", {
        method: "POST",
        headers: {
          "x-conekta-signature": ConektaAdapter.generateSignatureHeader(
            conektaBody,
            CONEKTA_FIXTURE_SECRET,
          ),
          "content-type": "application/json",
        },
        body: conektaBody,
      }),
    );
    expect(conektaResponse.status).toBe(400);

    const [orderAfter] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderAfter?.status).toBe("pending_payment");
  });
});
