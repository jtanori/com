import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  bookings,
  cartItems,
  carts,
  inventoryLevels,
  legalSettings,
  orderAddresses,
  orderItems,
  orders,
  payments,
  products,
  storeCurrencySettings,
} from "@/infrastructure/db/schema";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { stripeAdapter } from "@/modules/payments/stripe";
import { paymentService } from "@/modules/payments/service";
import { createCheckoutSession } from "@/modules/checkout/service";
import { orderService } from "@/modules/orders/service";
import { cartService } from "@/modules/cart/service";
import { catalogService } from "@/modules/catalog/service";
import {
  beginPaymentDispatch,
  readPaymentAttempt,
  readPaymentRecovery,
} from "@/modules/payments/attempts";
import {
  reconcilePendingPaymentAttempts,
  PAYMENT_RECOVERY_MAX_RUNS,
  type PaymentRecoveryOptions,
} from "@/modules/payments/recovery";
import type { PaymentSessionLookup } from "@/modules/payments/types";

/**
 * #296 / PAY-SESSION AC-05 — reconciliation of `pending_payment` orders that
 * have no persisted provider session.
 *
 * Real PostgreSQL, real checkout/order/inventory/booking writes. Only Next
 * request plumbing and the provider adapter's *state lookup* are doubled; the
 * outbound create call is replaced by the saved-`fetch` seam already used by
 * `payments-ambiguity.test.ts` (serialized request bytes, synthetic reply).
 * These are persistence/state-transition proofs. They are **not** remote
 * provider acceptance: Stripe idempotency-key replay, session expiry and
 * Conekta parity are simulated, not sandbox-verified.
 */
const address = {
  fullName: "Recovery Fixture",
  line1: "1 Recovery Road",
  city: "Test",
  state: "Sonora",
  postalCode: "83550",
  country: "US",
};

let originalProfile: typeof storeCurrencySettings.$inferSelect;
let originalLegal: typeof legalSettings.$inferSelect;
const productIds: string[] = [];
const cartIds: string[] = [];
const orderIds: string[] = [];

/** Removes every fixture this file created so candidates never leak between tests. */
async function cleanupFixtures() {
  for (const orderId of orderIds.splice(0)) {
    await orderService.cancelPendingOrderAndReleaseStock(orderId).catch(() => undefined);
    await db.delete(payments).where(eq(payments.orderId, orderId));
    await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
    await db.delete(bookings).where(eq(bookings.orderId, orderId));
    await db.delete(orders).where(eq(orders.id, orderId));
  }
  for (const cartId of cartIds.splice(0)) {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    await db.delete(carts).where(eq(carts.id, cartId));
  }
  for (const productId of productIds.splice(0)) {
    await db.delete(products).where(eq(products.id, productId));
  }
}

beforeAll(async () => {
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_recovery_fixture");
  vi.stubEnv("CONEKTA_PRIVATE_KEY", "");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_recovery_fixture");
  [originalProfile] = (await db.select().from(storeCurrencySettings)) as [typeof originalProfile];
  await db
    .update(storeCurrencySettings)
    .set({
      currency: "USD",
      currencyLockedAt: null,
      shippingPolicies: { USD: { freeThresholdInCents: 10000, standardInCents: 500 } },
    })
    .where(eq(storeCurrencySettings.id, 1));
  await seedLegalDefaults(db);
  [originalLegal] = (await db.select().from(legalSettings)) as [typeof originalLegal];
  await db
    .update(legalSettings)
    .set({ complianceMode: "demo", jurisdictionPacks: [] })
    .where(eq(legalSettings.id, 1));
});

let fetchCalls: string[] = [];

/**
 * Fail loudly instead of reaching a real provider. Every outbound call in this
 * file must be a deliberate stub: a CI runner may hold real provider credentials,
 * and an accidental live call would make these fixtures non-deterministic (and
 * could touch a real account).
 */
function installFetchGuard() {
  vi.stubGlobal("fetch", async (url: unknown) => {
    fetchCalls.push(String(url));
    throw new TypeError(`Unexpected outbound request: ${String(url)}`);
  });
}

beforeEach(() => {
  fetchCalls = [];
  installFetchGuard();
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  installFetchGuard();
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_recovery_fixture");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_recovery_fixture");
  await cleanupFixtures();
});

afterAll(async () => {
  try {
    if (originalProfile)
      await db
        .update(storeCurrencySettings)
        .set(originalProfile)
        .where(eq(storeCurrencySettings.id, 1));
    if (originalLegal)
      await db.update(legalSettings).set(originalLegal).where(eq(legalSettings.id, 1));
    await cleanupFixtures();
  } finally {
    // Cleanup above ran with the guard still armed. Tear both down afterwards, in a
    // `finally` so a failed settings restore cannot leak stubs into the next file —
    // and do **not** leave the guard installed: this repo's CI runs integration
    // files in one shared environment, where a surviving `fetch` stub would reject
    // every later suite's real (stubbed) storage calls.
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});

async function physicalVariant(priceInCents = 5900) {
  const product = await catalogService.createProduct({
    categoryId: await testCategoryId(),
    title: `Recovery ${randomUUID()}`,
    slug: `recovery-${randomUUID()}`,
    variants: [
      { name: "Standard", sku: randomUUID(), priceInCents, currency: "USD", initialStock: 25 },
    ],
  });
  productIds.push(product.id);
  const full = await catalogService.getProductById(product.id);
  return full!.variants[0]!.id;
}

/** A cart + checkout input for one isolated attempt. */
async function checkoutInput(variantId: string, quantity = 1) {
  const session = `recovery-${randomUUID()}`;
  const cartId = await cartService.getOrCreateGuestCart(session);
  cartIds.push(cartId);
  await cartService.addItem(cartId, { variantId, quantity });
  return {
    cartId,
    baseUrl: "https://store.test",
    locale: "en",
    guestEmail: `recovery-${randomUUID()}@merchant.test`,
    shippingAddress: address,
    acceptTerms: true as const,
    acceptPrivacy: true as const,
    paymentProvider: "stripe" as const,
  };
}

/**
 * Forces the `session_created` state: the provider answered, the marker was
 * committed, and the local payment row is genuinely absent.
 */
async function markSessionCreatedOnly(orderId: string, externalId: string) {
  await db.transaction(async (tx) => {
    const [current] = await tx
      .select({ metadata: orders.metadata })
      .from(orders)
      .where(eq(orders.id, orderId))
      .for("update");
    const metadata = (current!.metadata ?? {}) as Record<string, unknown>;
    const previous = (metadata.paymentAttempt ?? {}) as Record<string, unknown>;
    await tx
      .update(orders)
      .set({
        metadata: {
          ...metadata,
          paymentAttempt: {
            ...previous,
            status: "session_created",
            provider: "stripe",
            idempotencyKey: `checkout_${orderId}`,
            externalId,
            startedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        },
      })
      .where(eq(orders.id, orderId));
  });
}

function stripeSessionReply(amountInCents: number, id = `cs_${randomUUID()}`) {
  return {
    id,
    amount_total: amountInCents,
    currency: "usd",
    url: `https://checkout.stripe.test/${id}`,
    status: "open",
    payment_status: "unpaid",
  };
}

/** Replaces only the outbound network call; serialized request bodies are kept. */
function stubCreateSession(handler: (init: RequestInit) => Response | never) {
  const requests: Array<{ body: string; key: string }> = [];
  const fetchMock = vi.fn(async (_url: unknown, init: RequestInit) => {
    requests.push({
      body: String(init.body),
      key: new Headers(init.headers).get("Idempotency-Key")!,
    });
    return handler(init);
  });
  vi.stubGlobal("fetch", fetchMock);
  return requests;
}

function stubLookup(lookup: PaymentSessionLookup | (() => Promise<PaymentSessionLookup>)) {
  return vi
    .spyOn(stripeAdapter, "retrievePaymentSession")
    .mockImplementation(typeof lookup === "function" ? lookup : async () => lookup);
}

/**
 * A pending order whose provider request was accepted but whose reply never
 * arrived: exactly the "accepted-but-reply-lost" shape.
 */
async function pendingOrderWithLostReply(variantId: string, quantity = 1) {
  const input = await checkoutInput(variantId, quantity);
  stubCreateSession(() => {
    throw new TypeError("Synthetic lost response");
  });
  await expect(createCheckoutSession(input)).rejects.toMatchObject({ code: "payment_pending" });
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  installFetchGuard();

  const order = await orderService.getLatestOrderByIdempotencyPrefix(
    (await import("@/modules/payments/checkout")).stableCheckoutIdempotencyKey(
      input.cartId,
      (await cartService.getCart(input.cartId))!.items,
    ),
  );
  if (!order) throw new Error("Pending order fixture was not created");
  orderIds.push(order.id);
  return { input, order };
}

async function stockFor(variantId: string) {
  const [level] = await db
    .select()
    .from(inventoryLevels)
    .where(eq(inventoryLevels.variantId, variantId));
  return { available: level!.availableStock, reserved: level!.reservedStock };
}

async function orderRow(orderId: string) {
  const [row] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return row!;
}

function later(minutes: number) {
  return new Date(Date.now() + minutes * 60_000);
}

/**
 * Options scoped to this file's fixtures: the regression database is shared with
 * other suites, so a global sweep would also act on their leftovers and make
 * the counts meaningless. The global batch selection is still exercised by the
 * jobs-route wiring, not by these assertions.
 */
function recoveryOptions(
  now: Date,
  orderIds: string[],
  extra: PaymentRecoveryOptions = {},
): PaymentRecoveryOptions {
  return {
    now,
    // The fixtures create their orders during the run, so the release epoch only
    // has to be older than the fixture; the production value is exercised by
    // the pre-marker test below.
    markerEpoch: new Date(0),
    onlyOrderIds: orderIds,
    ...extra,
  };
}

describe("Integration: payment attempt reconciliation (#296)", () => {
  it("records that a request may have left the process before the network call", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);

    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(await db.select().from(payments).where(eq(payments.orderId, order.id))).toHaveLength(0);
    expect(readPaymentAttempt(row.metadata)).toMatchObject({
      status: "dispatching",
      provider: "stripe",
      idempotencyKey: `checkout_${order.id}`,
    });
    // The reservation is still held: an unknown outcome may not be released.
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("replays with the original idempotency key and stores the recovered session", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const before = await orderRow(order.id);

    const externalId = `cs_${randomUUID()}`;
    const requests = stubCreateSession(() =>
      Response.json(stripeSessionReply(before.totalInCents, externalId)),
    );
    // A create replay identifies the session; the sweep then verifies its current
    // state before ending recovery.
    const verifications = stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "open",
      providerStatus: "open",
      amountInCents: before.totalInCents,
      currency: "USD",
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      raw: {},
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.sessionRecovered).toBeGreaterThanOrEqual(1);

    // One create request, carrying the *original* key: a retry, not a second attempt.
    expect(requests).toHaveLength(1);
    expect(requests[0]!.key).toBe(`checkout_${order.id}`);
    // Identification is not verification: the recovered session was looked up too.
    expect(verifications).toHaveBeenCalledTimes(1);

    const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(payment).toMatchObject({ externalId, status: "pending", provider: "stripe" });
    const after = await orderRow(order.id);
    expect(after.status).toBe("pending_payment");
    expect(readPaymentAttempt(after.metadata)).toMatchObject({
      status: "persisted",
      externalId,
    });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("heals a session that was created but never stored locally", async () => {
    const variantId = await physicalVariant();
    const input = await checkoutInput(variantId);
    const externalId = `cs_${randomUUID()}`;
    let amount = 0;
    stubCreateSession(() => {
      throw new TypeError("Synthetic lost response");
    });
    await expect(createCheckoutSession(input)).rejects.toMatchObject({ code: "payment_pending" });
    vi.unstubAllGlobals();
    installFetchGuard();

    const order = (await orderService.getLatestOrderByIdempotencyPrefix(
      (await import("@/modules/payments/checkout")).stableCheckoutIdempotencyKey(
        input.cartId,
        (await cartService.getCart(input.cartId))!.items,
      ),
    ))!;
    orderIds.push(order.id);
    amount = order.totalInCents;

    // The provider created the session; persist the marker only, so the local
    // payment row is genuinely missing.
    await markSessionCreatedOnly(order.id, externalId);
    expect(await db.select().from(payments).where(eq(payments.orderId, order.id))).toHaveLength(0);

    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "open",
      providerStatus: "open",
      amountInCents: amount,
      currency: "USD",
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      raw: {},
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.sessionRecovered).toBeGreaterThanOrEqual(1);

    const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(payment).toMatchObject({ externalId, amountInCents: amount, currency: "USD" });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("never releases while the provider lookup is unavailable, then flags an operator", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    stubCreateSession(() => {
      const error = new TypeError("Synthetic provider outage");
      throw error;
    });

    // `toNetworkPaymentError` marks this retryable, so recovery keeps it pending.
    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.released).toBe(0);
    expect((await orderRow(order.id)).status).toBe("pending_payment");
    expect((await stockFor(variantId)).reserved).toBe(1);

    // Bounded: after the run budget the attempt is surfaced, still not released.
    for (let run = 0; run < PAYMENT_RECOVERY_MAX_RUNS + 1; run += 1) {
      await reconcilePendingPaymentAttempts(
        recoveryOptions(later(6 + run * 5), [order.id], { leaseMs: 0, minAgeMs: 0 }),
      );
    }
    const finalRow = await orderRow(order.id);
    expect(finalRow.status).toBe("pending_payment");
    expect(readPaymentRecovery(finalRow.metadata)).toMatchObject({
      requiresOperator: true,
      outcome: "lookup_unavailable",
    });
    const before = await stockFor(variantId);
    expect(before.reserved).toBe(1);

    // A released pass must never happen after the operator flag is set.
    const afterBudget = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(120), [order.id], { leaseMs: 0, minAgeMs: 0 }),
    );
    expect(afterBudget.released).toBe(0);
  });

  it("releases stock and the booking hold only after definitive terminal evidence and the quiet window", async () => {
    const variantId = await physicalVariant();
    const input = await checkoutInput(variantId);
    const externalId = `cs_${randomUUID()}`;
    stubCreateSession(() => {
      throw new TypeError("Synthetic lost response");
    });
    await expect(createCheckoutSession(input)).rejects.toMatchObject({ code: "payment_pending" });
    vi.unstubAllGlobals();
    installFetchGuard();
    const order = (await orderService.getLatestOrderByIdempotencyPrefix(
      (await import("@/modules/payments/checkout")).stableCheckoutIdempotencyKey(
        input.cartId,
        (await cartService.getCart(input.cartId))!.items,
      ),
    ))!;
    orderIds.push(order.id);

    // Attach a pending booking hold to the same order, as booking checkout does.
    const [collaborator] = await db
      .insert((await import("@/infrastructure/db/schema")).users)
      .values({ email: `recovery-collab-${randomUUID()}@example.com`, role: "collaborator" })
      .returning();
    const [booking] = await db
      .insert(bookings)
      .values({
        bookingNumber: `BK-REC-${randomUUID()}`,
        orderId: order.id,
        collaboratorId: collaborator!.id,
        status: "pending",
        scheduledStartAt: new Date(Date.now() + 86_400_000),
        scheduledEndAt: new Date(Date.now() + 86_400_000 + 1_800_000),
        createdAt: new Date(Date.now() - 60_000),
      })
      .returning();

    await markSessionCreatedOnly(order.id, externalId);

    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "terminal_unpaid",
      providerStatus: "expired",
      amountInCents: order.totalInCents,
      currency: "USD",
      redirectUrl: null,
      raw: {},
    });

    // First pass: record the observation only. An asynchronous payment method
    // can still settle, so nothing is released yet.
    const first = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(first.released).toBe(0);
    expect(first.awaitingQuietWindow).toBeGreaterThanOrEqual(1);
    expect((await orderRow(order.id)).status).toBe("pending_payment");
    expect((await stockFor(variantId)).reserved).toBe(1);

    // Second pass inside the quiet window: still nothing released.
    const second = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(10), [order.id], { leaseMs: 0 }),
    );
    expect(second.released).toBe(0);
    expect((await orderRow(order.id)).status).toBe("pending_payment");

    // After the quiet window the same definitive state releases exactly once.
    const third = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(120), [order.id], { leaseMs: 0 }),
    );
    expect(third.released).toBeGreaterThanOrEqual(1);

    const finalRow = await orderRow(order.id);
    expect(finalRow.status).toBe("cancelled");
    expect(readPaymentAttempt(finalRow.metadata)).toMatchObject({ status: "no_payment" });
    const stock = await stockFor(variantId);
    expect(stock.reserved).toBe(0);
    expect(stock.available).toBe(25);
    const [releasedBooking] = await db.select().from(bookings).where(eq(bookings.id, booking!.id));
    expect(releasedBooking).toMatchObject({
      status: "cancelled",
      cancelledBy: "system",
      cancelReason: "payment_not_completed",
    });

    // Duplicate passes are inert.
    const fourth = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(180), [order.id], { leaseMs: 0 }),
    );
    expect(fourth.released).toBe(0);
    expect((await stockFor(variantId)).reserved).toBe(0);
  });

  it("treats a definitive rejection of the replayed request as no payment", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);

    stubCreateSession(() => new Response(JSON.stringify({ error: "invalid" }), { status: 400 }));

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.released).toBe(1);
    const row = await orderRow(order.id);
    expect(row.status).toBe("cancelled");
    expect(readPaymentAttempt(row.metadata)).toMatchObject({
      status: "no_payment",
      lastErrorCode: "http_400",
    });
    expect((await stockFor(variantId)).reserved).toBe(0);
  });

  it("releases a marker-less order only when it was created after the marker shipped", async () => {
    const variantId = await physicalVariant();
    const createBoundOrder = async () => {
      const input = await checkoutInput(variantId);
      const order = await orderService.checkout(
        {
          cartId: input.cartId,
          guestEmail: input.guestEmail,
          idempotencyKey: `idem_${randomUUID()}`,
          paymentProvider: "stripe",
          shippingAddress: address,
          billingAddress: address,
          taxRateBps: 1600,
          clearCart: false,
        },
        undefined,
      );
      orderIds.push(order.id);
      await orderService.bindPaymentProvider(order.id, "stripe");
      return order;
    };

    // Pre-marker: no evidence either way, so an operator decides.
    const preMarkerOrder = await createBoundOrder();
    const preMarker = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(60), [preMarkerOrder.id], { markerEpoch: later(30) }),
    );
    expect(preMarker.released).toBe(0);
    expect(preMarker.requiresOperator).toBeGreaterThanOrEqual(1);
    expect((await orderRow(preMarkerOrder.id)).status).toBe("pending_payment");

    // Post-marker: the absence of the marker proves no request was sent.
    const postMarkerOrder = await createBoundOrder();
    expect((await stockFor(variantId)).reserved).toBe(2);
    const postMarker = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(60), [postMarkerOrder.id]),
    );
    expect(postMarker.released).toBe(1);
    const row = await orderRow(postMarkerOrder.id);
    expect(row.status).toBe("cancelled");
    // Only the post-marker order released its reservation.
    expect((await stockFor(variantId)).reserved).toBe(1);
    expect((await orderRow(preMarkerOrder.id)).status).toBe("pending_payment");
  });

  it("does not overwrite a settled order or double-release on duplicate runs and webhooks", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    // `session_created`: the sweep's network step is the state lookup below, never a
    // real create call, so the race with the webhook is fully deterministic.
    await markSessionCreatedOnly(order.id, externalId);

    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "terminal_unpaid",
      providerStatus: "expired",
      amountInCents: order.totalInCents,
      currency: "USD",
      redirectUrl: null,
      raw: {},
    });
    await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));

    // The signed webhook wins the race and settles the order.
    const { StripeAdapter } = await import("@/modules/payments/stripe");
    const rawBody = JSON.stringify({
      id: `evt_recovery_${randomUUID()}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: `pi_recovery_${randomUUID()}`,
          amount_received: order.totalInCents,
          currency: "usd",
          metadata: { orderId: order.id },
        },
      },
    });
    const result = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, "whsec_recovery_fixture"),
      secret: "whsec_recovery_fixture",
    });
    expect(result.status).toBe("processed");
    expect((await orderRow(order.id)).status).toBe("paid");

    // A later recovery pass and a duplicate event must not undo settlement.
    const afterSettlement = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(240), [order.id], { leaseMs: 0 }),
    );
    expect(afterSettlement.released).toBe(0);
    expect((await orderRow(order.id)).status).toBe("paid");
    expect((await stockFor(variantId)).reserved).toBe(0);
    expect((await stockFor(variantId)).available).toBe(24);

    const replay = await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, "whsec_recovery_fixture"),
      secret: "whsec_recovery_fixture",
    });
    expect(replay.status).toBe("already_processed");
    expect((await orderRow(order.id)).status).toBe("paid");
  });

  it("surfaces a paid provider session instead of settling or releasing the order", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    await markSessionCreatedOnly(order.id, externalId);

    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "paid",
      providerStatus: "complete",
      amountInCents: order.totalInCents,
      currency: "USD",
      redirectUrl: null,
      raw: {},
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.paidRequiresSettlement).toBeGreaterThanOrEqual(1);
    expect(summary.released).toBe(0);

    const row = await orderRow(order.id);
    // Settlement stays on the signed-webhook path; the order is neither paid nor
    // cancelled from a provider read.
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)).toMatchObject({
      outcome: "paid_requires_settlement",
      requiresOperator: true,
    });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("leaves a fresh in-flight attempt alone until it is old enough", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const totalInCents = (await orderRow(order.id)).totalInCents;
    const requests = stubCreateSession(() => Response.json(stripeSessionReply(totalInCents)));
    // `minAgeMs` gate: the live checkout may still be working on this order.
    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(new Date(), [order.id]));
    expect(summary.scanned).toBe(0);
    expect(requests).toHaveLength(0);
    expect((await orderRow(order.id)).status).toBe("pending_payment");
  });

  it("does not treat a rejection of a diverged replay as proof of no payment", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);

    // Authorized rectification changes what a replay would send (the provider
    // projection carries the shipping name). The saved key and URLs are the same,
    // but the request is not: a rejection of *this* request says nothing about the
    // request the buyer actually dispatched.
    await db
      .update(orderAddresses)
      .set({ fullName: "Rectified Name" })
      .where(and(eq(orderAddresses.orderId, order.id), eq(orderAddresses.type, "shipping")));

    stubCreateSession(() => new Response(JSON.stringify({ error: "invalid" }), { status: 400 }));

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.released).toBe(0);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)).toMatchObject({
      outcome: "unknown_outcome",
      requiresOperator: true,
    });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("never treats a credential rejection as evidence that the first dispatch failed", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);

    // A 401 rejects the credentials the worker uses *now*; the original request may
    // have been accepted with the credentials that were valid then.
    stubCreateSession(
      () => new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 }),
    );

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.released).toBe(0);
    expect(summary.unknown).toBeGreaterThanOrEqual(1);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)?.outcome).toBe("lookup_unavailable");
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("flags a recovered session that is already paid instead of ending recovery quietly", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    const totalInCents = (await orderRow(order.id)).totalInCents;

    stubCreateSession(() => Response.json(stripeSessionReply(totalInCents, externalId)));
    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "paid",
      providerStatus: "complete",
      amountInCents: totalInCents,
      currency: "USD",
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      raw: {},
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.paidRequiresSettlement).toBeGreaterThanOrEqual(1);
    expect(summary.sessionRecovered).toBe(0);
    const row = await orderRow(order.id);
    // Funds are confirmed but settlement belongs to the signed-webhook path.
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)).toMatchObject({
      outcome: "paid_requires_settlement",
      requiresOperator: true,
    });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("fences a worker whose lease was taken over while it was on the network", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    // A `session_created` attempt, so the sweep's network step is the state lookup
    // (a lost-reply attempt would replay the create instead).
    await markSessionCreatedOnly(order.id, externalId);
    const totalInCents = (await orderRow(order.id)).totalInCents;

    // The provider answers "terminal unpaid", but before that reply lands a second
    // worker claims the same attempt (lease expired). The first worker's evidence is
    // now stale and must not release or clear the successor's lease.
    const successorNow = later(64);
    let stole = false;
    stubLookup(async () => {
      if (!stole) {
        stole = true;
        await reconcilePendingPaymentAttempts(
          recoveryOptions(successorNow, [order.id], { leaseMs: 0, minAgeMs: 0 }),
        );
      }
      return {
        status: "found",
        provider: "stripe",
        externalId,
        paymentState: "terminal_unpaid",
        providerStatus: "expired",
        amountInCents: totalInCents,
        currency: "USD",
        redirectUrl: null,
        raw: {},
      };
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(61), [order.id]));
    expect(summary.released).toBe(0);
    expect(summary.superseded).toBeGreaterThanOrEqual(1);

    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect((await stockFor(variantId)).reserved).toBe(1);
    // The bookkeeping is the successor's: its first observation, not the stale
    // worker's, and no terminal release outcome written by either.
    const recovery = readPaymentRecovery(row.metadata);
    expect(recovery?.firstTerminalObservedAt).toBe(successorNow.toISOString());
    expect(recovery?.outcome).toBe("awaiting_quiet_window");
    expect(recovery?.requiresOperator).toBe(false);
  });

  it("turns an exhausted run budget into a durable operator flag that stops the batch", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    stubCreateSession(() => {
      throw new TypeError("Synthetic provider outage");
    });

    // Two runs, then the budget is spent with no terminal outcome.
    for (let run = 0; run < 2; run += 1) {
      await reconcilePendingPaymentAttempts(
        recoveryOptions(later(6 + run * 5), [order.id], { leaseMs: 0, maxRuns: 2 }),
      );
    }
    let row = await orderRow(order.id);
    expect(readPaymentRecovery(row.metadata)).toMatchObject({ requiresOperator: true });

    // The flag is durable: the record leaves the bounded batch and nothing releases.
    const afterwards = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(120), [order.id], { leaseMs: 0, maxRuns: 2 }),
    );
    expect(afterwards.released).toBe(0);
    row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)?.requiresOperator).toBe(true);
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("stops claiming orders when the sweep exceeds its time budget", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);

    // The cron route has to run booking maintenance, deletion and retention after
    // this sweep, so a spent budget must end the pass without acting on the order.
    const summary = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(6), [order.id], { budgetMs: 0 }),
    );
    expect(summary.scanned).toBe(1);
    expect(summary.processed).toBe(0);
    expect(summary.released).toBe(0);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)?.claimedAt ?? null).toBeNull();
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("keeps sweeping when the recovered session is not provably payable", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    const totalInCents = (await orderRow(order.id)).totalInCents;
    await markSessionCreatedOnly(order.id, externalId);

    // A dead session is terminal, but *not* payment evidence: it goes through the
    // same quiet window as any other terminal observation instead of ending
    // recovery on "the session exists".
    stubLookup({
      status: "found",
      provider: "stripe",
      externalId,
      paymentState: "terminal_unpaid",
      providerStatus: "expired",
      amountInCents: totalInCents,
      currency: "USD",
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      raw: {},
    });

    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.sessionRecovered).toBe(0);
    expect(summary.awaitingQuietWindow).toBeGreaterThanOrEqual(1);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)?.firstTerminalObservedAt).not.toBeNull();
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("restarts the quiet window when a later observation is unavailable", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const externalId = `cs_${randomUUID()}`;
    const totalInCents = (await orderRow(order.id)).totalInCents;
    await markSessionCreatedOnly(order.id, externalId);

    let call = 0;
    stubLookup(async () => {
      call += 1;
      if (call === 1) {
        return {
          status: "found",
          provider: "stripe",
          externalId,
          paymentState: "terminal_unpaid",
          providerStatus: "expired",
          amountInCents: totalInCents,
          currency: "USD",
          redirectUrl: `https://checkout.stripe.test/${externalId}`,
          raw: {},
        } as PaymentSessionLookup;
      }
      return {
        status: "unavailable",
        provider: "stripe",
        reason: "synthetic outage",
      } as PaymentSessionLookup;
    });

    await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    const first = readPaymentRecovery((await orderRow(order.id)).metadata);
    expect(first?.firstTerminalObservedAt).not.toBeNull();

    // The clock only counts *continuous* terminal evidence: an unavailable answer
    // in between invalidates the earlier observation.
    await reconcilePendingPaymentAttempts(
      recoveryOptions(later(12), [order.id], { leaseMs: 0, minAgeMs: 0 }),
    );
    const second = readPaymentRecovery((await orderRow(order.id)).metadata);
    expect(second?.firstTerminalObservedAt ?? null).toBeNull();
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("does not declare exhaustion while a worker still holds the lease", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const liveClaim = randomUUID();
    // Still inside the 2-minute default lease at the moment of the sweep.
    const claimedAt = later(5).toISOString();
    await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ metadata: orders.metadata })
        .from(orders)
        .where(eq(orders.id, order.id))
        .for("update");
      const metadata = (current!.metadata ?? {}) as Record<string, unknown>;
      await tx
        .update(orders)
        .set({
          metadata: {
            ...metadata,
            paymentRecovery: {
              runs: PAYMENT_RECOVERY_MAX_RUNS,
              claimedAt,
              claimId: liveClaim,
              lastRunAt: claimedAt,
            },
          },
        })
        .where(eq(orders.id, order.id));
    });

    // The run budget is spent, but the claim is still live: flagging the record
    // here would clear a `claimId` whose worker is still deciding this attempt.
    const summary = await reconcilePendingPaymentAttempts(recoveryOptions(later(6), [order.id]));
    expect(summary.requiresOperator).toBe(0);
    const recovery = readPaymentRecovery((await orderRow(order.id)).metadata);
    expect(recovery).toMatchObject({ claimId: liveClaim, claimedAt });
    expect(recovery?.requiresOperator ?? false).toBe(false);

    // Once the lease expires the budget is genuinely spent.
    const afterLease = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(6), [order.id], { leaseMs: 1 }),
    );
    expect(afterLease.requiresOperator).toBeGreaterThanOrEqual(1);
    expect(readPaymentRecovery((await orderRow(order.id)).metadata)?.requiresOperator).toBe(true);
  });

  it("never releases a marker-less order without a proven marker rollout epoch", async () => {
    vi.stubEnv("PAYMENT_ATTEMPT_MARKER_EPOCH", "");
    const variantId = await physicalVariant();
    const input = await checkoutInput(variantId);
    const order = await orderService.checkout(
      {
        cartId: input.cartId,
        guestEmail: input.guestEmail,
        idempotencyKey: `idem_${randomUUID()}`,
        paymentProvider: "stripe",
        shippingAddress: address,
        billingAddress: address,
        taxRateBps: 1600,
        clearCart: false,
      },
      undefined,
    );
    orderIds.push(order.id);
    await orderService.bindPaymentProvider(order.id, "stripe");

    // No epoch configured: the absence of a marker is not proof that no request
    // was sent, so the record is surfaced to an operator, never auto-released.
    const summary = await reconcilePendingPaymentAttempts({
      now: later(60),
      onlyOrderIds: [order.id],
    });
    expect(summary.released).toBe(0);
    expect(summary.requiresOperator).toBeGreaterThanOrEqual(1);
    expect((await orderRow(order.id)).status).toBe("pending_payment");
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("carries the original request snapshot through a re-dispatch of the same attempt", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const before = readPaymentAttempt((await orderRow(order.id)).metadata)!;
    expect(before.requestFingerprint).toBeTruthy();

    // A buyer retry rebuilds the projection today; the provider will still replay
    // the *first* request, so the evidence describing it must survive the retry.
    await beginPaymentDispatch({
      orderId: order.id,
      provider: "stripe",
      idempotencyKey: before.idempotencyKey,
      requestFingerprint: "fp_of_a_different_projection",
    });
    const afterRetry = readPaymentAttempt((await orderRow(order.id)).metadata)!;
    expect(afterRetry.requestFingerprint).toBe(before.requestFingerprint);
    expect(afterRetry.startedAt).toBe(before.startedAt);
    expect(afterRetry.status).toBe("dispatching");

    // A genuinely new attempt (new idempotency key) owns its own snapshot.
    await beginPaymentDispatch({
      orderId: order.id,
      provider: "stripe",
      idempotencyKey: `${before.idempotencyKey}_next`,
      requestFingerprint: "fp_of_a_different_projection",
    });
    const afterNewAttempt = readPaymentAttempt((await orderRow(order.id)).metadata)!;
    expect(afterNewAttempt.requestFingerprint).toBe("fp_of_a_different_projection");
    expect(afterNewAttempt.startedAt).not.toBe(before.startedAt);
  });

  it("honours an explicit null marker epoch even when the environment sets one", async () => {
    // The environment default is only a default: a caller (an operator, a targeted
    // run, a test) that says "do not release marker-less orders" must win.
    vi.stubEnv("PAYMENT_ATTEMPT_MARKER_EPOCH", "2020-01-01T00:00:00.000Z");
    try {
      const variantId = await physicalVariant();
      const input = await checkoutInput(variantId);
      const order = await orderService.checkout(
        {
          cartId: input.cartId,
          guestEmail: input.guestEmail,
          idempotencyKey: `idem_${randomUUID()}`,
          paymentProvider: "stripe",
          shippingAddress: address,
          billingAddress: address,
          taxRateBps: 1600,
          clearCart: false,
        },
        undefined,
      );
      orderIds.push(order.id);
      await orderService.bindPaymentProvider(order.id, "stripe");

      const summary = await reconcilePendingPaymentAttempts({
        now: later(60),
        onlyOrderIds: [order.id],
        markerEpoch: null,
      });
      expect(summary.released).toBe(0);
      expect(summary.requiresOperator).toBeGreaterThanOrEqual(1);
      expect((await orderRow(order.id)).status).toBe("pending_payment");
      expect((await stockFor(variantId)).reserved).toBe(1);
    } finally {
      vi.stubEnv("PAYMENT_ATTEMPT_MARKER_EPOCH", "");
    }
  });

  it("keeps reconciling the batch when one order's processing throws", async () => {
    const variantId = await physicalVariant();
    const sharedExternalId = `cs_${randomUUID()}`;
    // The throwing order is created (and therefore selected) *first*, so the failure
    // really happens before the healthy candidate is examined.
    const throwing = await pendingOrderWithLostReply(variantId);
    const total = (await orderRow(throwing.order.id)).totalInCents;
    // Created second, so it sorts after the throwing candidate in the batch.
    const healthy = await pendingOrderWithLostReply(variantId);

    // A provider id already owned by an unrelated order makes the cross-order
    // identifier guard reject the persist step with a hard conflict.
    const unrelated = await pendingOrderWithLostReply(variantId);
    await db.insert(payments).values({
      orderId: unrelated.order.id,
      provider: "stripe",
      status: "pending",
      amountInCents: 1,
      currency: "USD",
      externalId: sharedExternalId,
    });

    // The healthy candidate: a stored session the provider reports as gone, which
    // takes it through the quiet window and writes bookkeeping. Both stubs are
    // installed last: building the fixtures above re-arms the fail-loud guard.
    await markSessionCreatedOnly(healthy.order.id, `cs_${randomUUID()}`);
    stubCreateSession(() => Response.json(stripeSessionReply(total, sharedExternalId)));
    stubLookup({
      status: "not_found",
      provider: "stripe",
      externalId: `cs_${randomUUID()}`,
    });

    const summary = await reconcilePendingPaymentAttempts(
      recoveryOptions(later(6), [throwing.order.id, healthy.order.id], { leaseMs: 0 }),
    );
    expect(summary.failed).toBeGreaterThanOrEqual(1);
    expect(summary.scanned).toBe(2);
    // The healthy candidate was still processed after the failure: it observed
    // terminal evidence and armed its quiet window.
    expect(summary.awaitingQuietWindow).toBeGreaterThanOrEqual(1);
    expect(
      readPaymentRecovery((await orderRow(healthy.order.id)).metadata)?.firstTerminalObservedAt,
    ).not.toBeNull();
    expect((await orderRow(throwing.order.id)).status).toBe("pending_payment");
  });

  it("refuses to replay an attempt older than the provider's idempotency retention", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const requests = stubCreateSession(() => Response.json(stripeSessionReply(100)));

    // 48 hours later: a replay could create a *successor* session, and verifying
    // that successor says nothing about the original request.
    const summary = await reconcilePendingPaymentAttempts(
      recoveryOptions(new Date(Date.now() + 48 * 60 * 60_000), [order.id]),
    );
    expect(requests).toHaveLength(0);
    expect(summary.released).toBe(0);
    expect(summary.sessionRecovered).toBe(0);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)).toMatchObject({
      outcome: "unknown_outcome",
      requiresOperator: true,
    });
    expect((await stockFor(variantId)).reserved).toBe(1);
  });

  it("hands a marker-less order with no provider binding to an operator instead of rescanning it", async () => {
    const variantId = await physicalVariant();
    const input = await checkoutInput(variantId);
    // No `paymentProvider`: the order is bound to nothing and never dispatched.
    const order = await orderService.checkout(
      {
        cartId: input.cartId,
        guestEmail: input.guestEmail,
        idempotencyKey: `idem_${randomUUID()}`,
        shippingAddress: address,
        billingAddress: address,
        taxRateBps: 1600,
        clearCart: false,
      },
      undefined,
    );
    orderIds.push(order.id);

    const summary = await reconcilePendingPaymentAttempts({
      now: later(60),
      onlyOrderIds: [order.id],
    });
    expect(summary.requiresOperator).toBeGreaterThanOrEqual(1);
    const row = await orderRow(order.id);
    expect(row.status).toBe("pending_payment");
    expect(readPaymentRecovery(row.metadata)?.requiresOperator).toBe(true);

    // Flagged records leave the candidate set, so the batch is not starved.
    const again = await reconcilePendingPaymentAttempts({
      now: later(120),
      onlyOrderIds: [order.id],
    });
    expect(again.scanned).toBe(0);
  });

  it("keeps the attempt marker out of unrelated order metadata", async () => {
    const variantId = await physicalVariant();
    const { order } = await pendingOrderWithLostReply(variantId);
    const row = await orderRow(order.id);
    const metadata = (row.metadata ?? {}) as Record<string, unknown>;
    expect(Object.keys(metadata)).toContain("paymentAttempt");
    // The marker never carries provider payloads or buyer PII.
    expect(JSON.stringify(metadata)).not.toContain("clientSecret");
  });
});
