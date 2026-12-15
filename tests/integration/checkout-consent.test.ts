import { randomBytes, randomUUID } from "node:crypto";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { count, eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  carts,
  inventoryLevels,
  legalSettings,
  orders,
  payments,
  products,
  productVariants,
  sessions,
  users,
} from "@/infrastructure/db/schema";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { legalIdentityFixture } from "../helpers/legal-fixtures";
import { stableCheckoutIdempotencyKey } from "@/modules/payments/checkout";
import type { PaymentSessionCreated } from "@/modules/payments/types";

const cookies = new Map<string, { value: string }>();
let stripeConfigured = true;
const invalidateTag = vi.fn();
let web: typeof import("@/app/actions/commerce").checkoutAction;
let api: typeof import("@/app/api/v1/checkout/route").POST;
let actions: typeof import("@/app/actions/legal");
let cartService: typeof import("@/modules/cart/service").cartService;
let orderService: typeof import("@/modules/orders/service").orderService;
let paymentService: typeof import("@/modules/payments/service").paymentService;
let readLegalBundle: typeof import("@/modules/compliance/repository").readLegalBundle;
let privacyVersion: string;
let termsVersion: string;
let originalSettings: typeof legalSettings.$inferSelect;
const userIds: string[] = [];
const productIds: string[] = [];
const variantIds: string[] = [];
const cartIds: string[] = [];
const orderIds: string[] = [];
const roleTokens: Record<string, string> = {};
const base = "http://localhost:3000";
const address = {
  fullName: "Consent Fixture Buyer",
  line1: "45 Coastal Road",
  city: "Coastal City",
  state: "Sonora",
  postalCode: "83550",
  country: "MX",
};
const context = { params: Promise.resolve({}) };

beforeAll(async () => {
  // Fresh imports bracket request-plumbing stubs because the repo uses isolate:false.
  // Only Next's request/cache/i18n plumbing is replaced. Auth resolves real session
  // rows; legal, catalog, cart, inventory, order, pricing and API code are all real.
  vi.resetModules();
  vi.doUnmock("@/modules/auth/service");
  vi.doMock("next/headers", () => ({
    cookies: async () => ({
      get: (name: string) => cookies.get(name),
      set: (name: string, value: string) => cookies.set(name, { value }),
    }),
  }));
  // The settings layer (reached via EmailService) registers `unstable_cache`
  // here, so the mock must provide it and must honour tag invalidation —
  // otherwise a cached answer outlives its seeded row. `revalidateTag` stays the
  // local spy *and* invalidates, so this suite's legal-tag assertion still bites.
  const helpers = await import("../helpers/settings-cache-mock");
  vi.doMock("next/cache", () => ({
    ...helpers.nextCacheMock,
    revalidateTag: (tag: string) => {
      invalidateTag(tag);
      helpers.revalidateTag(tag);
    },
  }));
  vi.doMock("next-intl/server", () => ({
    getLocale: async () => "es-MX",
    getTranslations: async () => (key: string) => key,
  }));
  vi.stubEnv("STRIPE_SECRET_KEY", "");
  vi.stubEnv("CONEKTA_PRIVATE_KEY", "");
  paymentService = (await import("@/modules/payments/service")).paymentService;
  vi.spyOn(paymentService, "isConfigured").mockImplementation(
    (provider) => provider === "stripe" && stripeConfigured,
  );
  vi.spyOn(paymentService, "createPaymentSession").mockImplementation(async (provider, order) => {
    const externalId = `cs_consent_${randomUUID()}`;
    const session: PaymentSessionCreated = {
      status: "created",
      provider,
      externalId,
      clientSecret: null,
      redirectUrl: `https://checkout.stripe.test/${externalId}`,
      amountInCents: order.totalInCents,
      currency: order.currency,
      providerStatus: "open",
      raw: { id: externalId, status: "open" },
    };
    return session;
  });
  web = (await import("@/app/actions/commerce")).checkoutAction;
  api = (await import("@/app/api/v1/checkout/route")).POST;
  actions = await import("@/app/actions/legal");
  cartService = (await import("@/modules/cart/service")).cartService;
  orderService = (await import("@/modules/orders/service")).orderService;
  readLegalBundle = (await import("@/modules/compliance/repository")).readLegalBundle;
  await seedLegalDefaults(db);
  [originalSettings] = (await db.select().from(legalSettings)) as [
    typeof legalSettings.$inferSelect,
  ];
  await db.update(legalSettings).set({ complianceMode: "demo", jurisdictionPacks: [] });
  const bundle = await readLegalBundle("es-MX");
  privacyVersion = `demo:${bundle.documents.privacy.pack}/privacy/es-MX@${bundle.documents.privacy.version}`;
  termsVersion = `demo:${bundle.documents.terms.pack}/terms/es-MX@${bundle.documents.terms.version}`;
  for (const role of ["owner", "admin", "customer", "collaborator"]) {
    const [user] = await db
      .insert(users)
      .values({ email: `consent-${role}-${randomUUID()}@merchant.test`, role })
      .returning();
    userIds.push(user!.id);
    const token = randomBytes(32).toString("hex");
    roleTokens[role] = token;
    await db
      .insert(sessions)
      .values({ userId: user!.id, token, expiresAt: new Date(Date.now() + 600000) });
  }
  const { catalogService } = await import("@/modules/catalog/service");
  for (const productType of ["physical", "booking"] as const) {
    const id = randomUUID();
    const product = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Consent ${productType}`,
      slug: `consent-${id}`,
      productType,
      variants: [
        { name: "Standard", sku: id, priceInCents: 5000, currency: "USD", initialStock: 20 },
      ],
    });
    productIds.push(product.id);
    const full = await catalogService.getProductById(product.id);
    variantIds.push(full!.variants[0]!.id);
  }
});
afterAll(async () => {
  if (originalSettings)
    await db.update(legalSettings).set(originalSettings).where(eq(legalSettings.id, 1));
  if (orderIds.length) await db.delete(orders).where(inArray(orders.id, orderIds));
  if (cartIds.length) await db.delete(carts).where(inArray(carts.id, cartIds));
  if (variantIds.length) {
    await db.delete(inventoryLevels).where(inArray(inventoryLevels.variantId, variantIds));
    await db.delete(productVariants).where(inArray(productVariants.id, variantIds));
  }
  if (productIds.length) await db.delete(products).where(inArray(products.id, productIds));
  if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  stripeConfigured = true;
  for (const moduleName of ["next/headers", "next/cache", "next-intl/server"])
    vi.doUnmock(moduleName);
  vi.resetModules();
});
async function cart(variant = variantIds[0]!) {
  const session = `consent-${randomUUID()}`;
  cookies.set("commerce_guest_session", { value: session });
  const id = await cartService.getOrCreateGuestCart(session);
  cartIds.push(id);
  await cartService.addItem(id, { variantId: variant, quantity: 1 });
  return id;
}
function form(accepted: boolean) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...address, email: "buyer@merchant.test" }))
    data.set(key, value);
  if (accepted) {
    data.set("acceptTerms", "on");
    data.set("acceptPrivacy", "on");
  }
  data.set("privacyVersion", "forged-client-version");
  data.set("consentAcceptedAt", "1990-01-01");
  return data;
}
function request(body: unknown, cartId?: string) {
  return new NextRequest(`${base}/api/v1/checkout`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cartId ? { "x-cart-id": cartId } : {}) },
    body: JSON.stringify(body),
  });
}

describe("ISS-126 web/API consent persistence on real PostgreSQL", () => {
  it("web action rejects absent/partial consent before cart mutation", async () => {
    const cartId = await cart();
    const before = await db.select({ count: count() }).from(orders);
    await expect(web(form(false))).rejects.toMatchObject({ code: "consent_required" });
    const partial = form(false);
    partial.set("acceptTerms", "on");
    await expect(web(partial)).rejects.toMatchObject({ code: "consent_required" });
    expect(await db.select({ count: count() }).from(orders)).toEqual(before);
    expect((await cartService.getCart(cartId))!.items).toHaveLength(1);
  });
  it.each([
    {},
    { acceptTerms: true },
    { acceptTerms: true, acceptPrivacy: false },
    { acceptTerms: "true", acceptPrivacy: "true" },
  ])("API rejects invalid consent with 422, even without a cart: %j", async (acceptance) => {
    const result = await api(request({ shippingAddress: address, ...acceptance }), context);
    expect(result.status).toBe(422);
    expect(await result.json()).toMatchObject({ error: { code: "consent_required" } });
  });
  it("web acceptance writes current locale versions and server time, ignoring forged versions", async () => {
    await cart();
    const start = Date.now();
    const result = await web(form(true));
    const row = await orderService.getOrderByNumber(result.orderNumber);
    orderIds.push(row!.id);
    expect(row).toMatchObject({ privacyVersion, termsVersion });
    expect(row!.consentAcceptedAt!.getTime()).toBeGreaterThanOrEqual(start);
    expect(row!.consentAcceptedAt!.getTime()).toBeLessThanOrEqual(Date.now());
  });
  it("API persists the same consent for a product cart", async () => {
    const cartId = await cart(variantIds[0]!);
    const response = await api(
      request(
        {
          guestEmail: "buyer@merchant.test",
          shippingAddress: address,
          locale: "es-MX",
          acceptTerms: true,
          acceptPrivacy: true,
          privacyVersion: "forged",
          termsVersion: "forged",
          consentAcceptedAt: "1990-01-01",
        },
        cartId,
      ),
      context,
    );
    expect(response.status, await response.clone().text()).toBe(200);
    const body = await response.json();
    const row = await orderService.getOrderByNumber(body.data.orderNumber);
    orderIds.push(row!.id);
    expect(row).toMatchObject({ privacyVersion, termsVersion });
    expect(row!.consentAcceptedAt).toBeInstanceOf(Date);
    expect(row!.items[0]!.variantId).toBe(variantIds[0]);
  });
  it("rejects a guest cart addition for a booking variant without an owned slot hold", async () => {
    const session = `consent-booking-${randomUUID()}`;
    const cartId = await cartService.getOrCreateGuestCart(session);
    cartIds.push(cartId);
    await expect(
      cartService.addItem(cartId, { variantId: variantIds[1]!, quantity: 1 }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    expect((await cartService.getCart(cartId))!.items).toHaveLength(0);
  });
  it("live drafts fail closed in both transports without creating an order", async () => {
    const cartId = await cart();
    const before = await db.select({ count: count() }).from(orders);
    await db.update(legalSettings).set({ complianceMode: "live" });
    stripeConfigured = false;
    try {
      await expect(web(form(false))).rejects.toMatchObject({ code: "consent_required" });
      await expect(web(form(true))).rejects.toMatchObject({ code: "legal_unavailable" });
      const response = await api(
        request(
          {
            guestEmail: "buyer@merchant.test",
            shippingAddress: address,
            acceptTerms: true,
            acceptPrivacy: true,
          },
          cartId,
        ),
        context,
      );
      expect(response.status).toBe(503);
      expect(await db.select({ count: count() }).from(orders)).toEqual(before);
      expect((await cartService.getCart(cartId))!.items).toHaveLength(1);
    } finally {
      stripeConfigured = true;
      await db.update(legalSettings).set({ complianceMode: "demo" });
    }
  });
  it.each(["paid", "cancelled"] as const)(
    "handles %s replay after legal becomes live-unready without rewriting consent",
    async (status) => {
      const cartId = await cart();
      const current = (await cartService.getCart(cartId))!;
      const acceptedAt = new Date();
      const original = await orderService.checkout({
        cartId,
        guestEmail: "buyer@merchant.test",
        shippingAddress: address,
        billingAddress: address,
        clearCart: false,
        idempotencyKey: stableCheckoutIdempotencyKey(
          cartId,
          current.items.map((item) => ({ id: item.id, quantity: item.quantity })),
        ),
        consent: { privacyVersion, termsVersion, consentAcceptedAt: acceptedAt },
      });
      orderIds.push(original.id);
      if (status === "paid") await orderService.updateOrderStatus(original.id, "paid");
      else await orderService.cancelPendingOrderAndReleaseStock(original.id);
      const before = await db.select({ count: count() }).from(orders);
      await db.update(legalSettings).set({ complianceMode: "live" });
      stripeConfigured = false;
      try {
        await expect(web(form(false))).rejects.toMatchObject({ code: "consent_required" });
        const payload = {
          shippingAddress: address,
          guestEmail: "buyer@merchant.test",
          locale: "es-MX",
          acceptTerms: true,
          acceptPrivacy: true,
        };
        if (status === "paid") {
          const invalidReplay = form(true);
          invalidReplay.set("fullName", "");
          await expect(web(invalidReplay)).rejects.toThrow();
          expect(await web(form(true))).toMatchObject({
            orderNumber: original.orderNumber,
            paymentStatus: "already_settled",
          });
          const response = await api(request(payload, cartId), context);
          expect(response.status).toBe(200);
          expect((await response.json()).data).toMatchObject({
            orderNumber: original.orderNumber,
            paymentStatus: "already_settled",
          });
          // A changed cart is a NEW order, never exempted by the old paid order.
          await cartService.updateItemQuantity(cartId, current.items[0]!.id, 2);
        }
        await expect(web(form(true))).rejects.toMatchObject({ code: "legal_unavailable" });
        const denied = await api(request(payload, cartId), context);
        expect(denied.status).toBe(503);
        expect(await db.select({ count: count() }).from(orders)).toEqual(before);
        expect(await orderService.getOrderById(original.id)).toMatchObject({
          privacyVersion,
          termsVersion,
          consentAcceptedAt: acceptedAt,
        });
      } finally {
        stripeConfigured = true;
        await db.update(legalSettings).set({ complianceMode: "demo" });
      }
    },
  );

  it("returns a distinct refunded replay outcome without reopening the order or rewriting consent", async () => {
    const cartId = await cart();
    const current = (await cartService.getCart(cartId))!;
    const acceptedAt = new Date();
    const original = await orderService.checkout({
      cartId,
      guestEmail: "buyer@merchant.test",
      shippingAddress: address,
      billingAddress: address,
      clearCart: false,
      idempotencyKey: stableCheckoutIdempotencyKey(
        cartId,
        current.items.map((item) => ({ id: item.id, quantity: item.quantity })),
      ),
      consent: { privacyVersion, termsVersion, consentAcceptedAt: acceptedAt },
    });
    orderIds.push(original.id);
    await orderService.updateOrderStatus(original.id, "refunded");
    const before = await db.select({ count: count() }).from(orders);
    await db.update(legalSettings).set({ complianceMode: "live" });
    stripeConfigured = false;
    try {
      await expect(web(form(false))).rejects.toMatchObject({ code: "consent_required" });
      expect(await web(form(true))).toMatchObject({
        orderNumber: original.orderNumber,
        paymentStatus: "refunded",
        redirectUrl: null,
      });
      const response = await api(
        request(
          {
            shippingAddress: address,
            guestEmail: "buyer@merchant.test",
            locale: "es-MX",
            acceptTerms: true,
            acceptPrivacy: true,
          },
          cartId,
        ),
        context,
      );
      expect(response.status).toBe(200);
      expect((await response.json()).data).toMatchObject({
        orderNumber: original.orderNumber,
        paymentStatus: "refunded",
        redirectUrl: null,
      });
      // A refunded order is terminal: replay creates no order, reopens nothing,
      // and never rewrites the stored consent snapshot.
      expect(await db.select({ count: count() }).from(orders)).toEqual(before);
      expect(await orderService.getOrderById(original.id)).toMatchObject({
        status: "refunded",
        privacyVersion,
        termsVersion,
        consentAcceptedAt: acceptedAt,
      });
    } finally {
      stripeConfigured = true;
      await db.update(legalSettings).set({ complianceMode: "demo" });
    }
  });

  it("reports a refund that lands while the provider session request is in flight without clearing the cart", async () => {
    const cartId = await cart();
    const suffix = randomUUID();
    const webhookSecret = `integration_consent_secret_${suffix}`;
    let inFlightOrderId = "";
    const sessionImpl = (
      paymentService.createPaymentSession as unknown as {
        getMockImplementation: () => (
          provider: "stripe",
          order: { id: string; totalInCents: number; currency: string },
        ) => Promise<PaymentSessionCreated>;
      }
    ).getMockImplementation()!;
    (
      paymentService.createPaymentSession as unknown as {
        mockImplementationOnce: (fn: typeof sessionImpl) => void;
      }
    ).mockImplementationOnce(async (provider, order) => {
      inFlightOrderId = order.id;
      // The full-refund webhook commits while the provider request is in
      // flight: it closes the pending order and releases capacity before the
      // session can be persisted.
      const externalId = `cs_consent_refund_${suffix}`;
      const chargeId = `ch_consent_refund_${suffix}`;
      const rawBody = JSON.stringify({
        id: `evt_consent_refund_${suffix}`,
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
      });
      const { StripeAdapter } = await import("@/modules/payments/stripe");
      await paymentService.processWebhook({
        provider: "stripe",
        rawBody,
        signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, webhookSecret),
        secret: webhookSecret,
      });
      return {
        status: "created",
        provider,
        externalId,
        clientSecret: null,
        redirectUrl: `https://checkout.stripe.test/${externalId}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "open",
        raw: { id: externalId, status: "open" },
      };
    });
    try {
      const result = await web(form(true));
      if (!inFlightOrderId) throw new Error("provider session stub did not run");
      orderIds.push(inFlightOrderId);
      expect(result).toMatchObject({
        paymentStatus: "refunded",
        redirectUrl: null,
      });
      expect((await cartService.getCart(cartId))!.items).toHaveLength(1);
      const rows = await db.select().from(payments).where(eq(payments.orderId, inFlightOrderId));
      expect(rows.map((row) => row.status)).toEqual(["refunded"]);
      expect(await orderService.getOrderById(inFlightOrderId)).toMatchObject({
        status: "refunded",
      });
    } finally {
      (
        paymentService.createPaymentSession as unknown as {
          mockImplementation: (fn: typeof sessionImpl) => void;
        }
      ).mockImplementation(sessionImpl);
    }
  });

  it("returns the refunded outcome when a definitive failure races a refund that closed the order", async () => {
    const cartId = await cart();
    const suffix = randomUUID();
    let orderIdInFlight = "";
    const sessionImpl = (
      paymentService.createPaymentSession as unknown as {
        getMockImplementation: () => (
          provider: "stripe",
          order: { id: string; totalInCents: number; currency: string },
        ) => Promise<PaymentSessionCreated>;
      }
    ).getMockImplementation()!;
    (
      paymentService.createPaymentSession as unknown as {
        mockImplementationOnce: (fn: typeof sessionImpl) => void;
      }
    ).mockImplementationOnce(async (_provider, order) => {
      orderIdInFlight = order.id;
      // The refund closes the order before the provider rejects the attempt
      // definitively, so cancelPendingOrderAndReleaseStock cannot cancel it.
      await orderService.updateOrderStatus(order.id, "refunded");
      const { PaymentProviderError } = await import("@/modules/payments/types");
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_request",
        message: `definitive failure ${suffix}`,
        retryable: false,
      });
    });
    try {
      const result = await web(form(true));
      if (!orderIdInFlight) throw new Error("provider session stub did not run");
      orderIds.push(orderIdInFlight);
      expect(result).toMatchObject({
        paymentStatus: "refunded",
        redirectUrl: null,
      });
      expect(await orderService.getOrderById(orderIdInFlight)).toMatchObject({
        status: "refunded",
      });
    } finally {
      (
        paymentService.createPaymentSession as unknown as {
          mockImplementation: (fn: typeof sessionImpl) => void;
        }
      ).mockImplementation(sessionImpl);
    }
  });

  it("returns the refunded outcome when a retryable provider timeout races a refund", async () => {
    const cartId = await cart();
    const suffix = randomUUID();
    let orderIdInFlight = "";
    const sessionImpl = (
      paymentService.createPaymentSession as unknown as {
        getMockImplementation: () => (
          provider: "stripe",
          order: { id: string; totalInCents: number; currency: string },
        ) => Promise<PaymentSessionCreated>;
      }
    ).getMockImplementation()!;
    (
      paymentService.createPaymentSession as unknown as {
        mockImplementationOnce: (fn: typeof sessionImpl) => void;
      }
    ).mockImplementationOnce(async (_provider, order) => {
      orderIdInFlight = order.id;
      // The refund commits before a retryable provider timeout: the attempt is
      // ambiguous, but the order is already terminally refunded.
      await orderService.updateOrderStatus(order.id, "refunded");
      const { PaymentProviderError } = await import("@/modules/payments/types");
      throw new PaymentProviderError({
        provider: "stripe",
        code: "timeout",
        message: `retryable timeout ${suffix}`,
        retryable: true,
      });
    });
    try {
      const result = await web(form(true));
      if (!orderIdInFlight) throw new Error("provider session stub did not run");
      orderIds.push(orderIdInFlight);
      expect(result).toMatchObject({
        paymentStatus: "refunded",
        redirectUrl: null,
      });
      expect(await orderService.getOrderById(orderIdInFlight)).toMatchObject({
        status: "refunded",
      });
    } finally {
      (
        paymentService.createPaymentSession as unknown as {
          mockImplementation: (fn: typeof sessionImpl) => void;
        }
      ).mockImplementation(sessionImpl);
    }
  });

  it.each([
    { status: "refunded" as const, expected: "refunded" },
    { status: "paid" as const, expected: "already_settled" },
  ])(
    "returns $expected when a $status transition commits between a failed cancel and the status check",
    async ({ status, expected }) => {
      const cartId = await cart();
      const suffix = randomUUID();
      let orderIdInFlight = "";
      const sessionImpl = (
        paymentService.createPaymentSession as unknown as {
          getMockImplementation: () => (
            provider: "stripe",
            order: { id: string; totalInCents: number; currency: string },
          ) => Promise<PaymentSessionCreated>;
        }
      ).getMockImplementation()!;
      (
        paymentService.createPaymentSession as unknown as {
          mockImplementationOnce: (fn: typeof sessionImpl) => void;
        }
      ).mockImplementationOnce(async (_provider, order) => {
        orderIdInFlight = order.id;
        const { PaymentProviderError } = await import("@/modules/payments/types");
        throw new PaymentProviderError({
          provider: "stripe",
          code: "invalid_request",
          message: `definitive failure ${suffix}`,
          retryable: false,
        });
      });
      // The refund/settlement commits after the checkout has entered the
      // cancellation attempt: cancelPendingOrderAndReleaseStock then returns
      // false and the post-cancel status read must see the terminal state.
      const originalCancel = orderService.cancelPendingOrderAndReleaseStock.bind(orderService);
      const originalUpdate = orderService.updateOrderStatus.bind(orderService);
      const cancelSpy = vi
        .spyOn(orderService, "cancelPendingOrderAndReleaseStock")
        .mockImplementation(async (id) => {
          await originalUpdate(id, status);
          return originalCancel(id);
        });
      try {
        const result = await web(form(true));
        if (!orderIdInFlight) throw new Error("provider session stub did not run");
        orderIds.push(orderIdInFlight);
        expect(cancelSpy).toHaveBeenCalledWith(orderIdInFlight);
        expect(result).toMatchObject({
          paymentStatus: expected,
          redirectUrl: null,
        });
        expect(await orderService.getOrderById(orderIdInFlight)).toMatchObject({ status });
      } finally {
        cancelSpy.mockRestore();
        (
          paymentService.createPaymentSession as unknown as {
            mockImplementation: (fn: typeof sessionImpl) => void;
          }
        ).mockImplementation(sessionImpl);
      }
    },
  );

  it("idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable", async () => {
    const cartId = await cart();
    const input = {
      cartId,
      guestEmail: "buyer@merchant.test",
      idempotencyKey: `consent-${randomUUID()}`,
      shippingAddress: address,
      billingAddress: address,
      clearCart: false,
    };
    const acceptedAt = new Date();
    const first = await orderService.checkout({
      ...input,
      consent: { privacyVersion, termsVersion, consentAcceptedAt: acceptedAt },
    });
    orderIds.push(first.id);
    const replay = await orderService.checkout({
      ...input,
      consent: {
        privacyVersion: "later-version",
        termsVersion: "later-version",
        consentAcceptedAt: new Date(0),
      },
    });
    expect(replay).toMatchObject({
      id: first.id,
      privacyVersion,
      termsVersion,
      consentAcceptedAt: acceptedAt,
    });
    const legacy = await orderService.checkout({
      ...input,
      idempotencyKey: `legacy-${randomUUID()}`,
    });
    orderIds.push(legacy.id);
    expect(legacy).toMatchObject({
      privacyVersion: null,
      termsVersion: null,
      consentAcceptedAt: null,
    });
  });
});

describe("ISS-126 real-session server action/page boundaries", () => {
  it.each(["admin", "customer", "collaborator", "anonymous"])(
    "rejects %s on owner pages and actions, including forged actor fields",
    async (role) => {
      cookies.set("commerce_session_user", { value: roleTokens[role] ?? "forged" });
      const data = new FormData();
      data.set("role", "owner");
      data.set("actorUserId", userIds[0]!);
      for (const action of [
        actions.initializeLegalAction,
        actions.saveLegalIdentityAction,
        actions.saveLegalJurisdictionAction,
        actions.saveLegalDraftAction,
        actions.publishLegalDocumentAction,
        actions.archiveLegalDocumentAction,
        actions.restoreLegalDocumentAction,
      ]) {
        await expect(action({ status: "idle" }, data)).rejects.toThrow("legal:manage");
      }
      const LegalPage = (await import("@/app/[locale]/admin/settings/legal/page")).default;
      const CompliancePage = (await import("@/app/[locale]/admin/compliance/page")).default;
      await expect(
        LegalPage({ params: Promise.resolve({ locale: "en" }), searchParams: Promise.resolve({}) }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
      await expect(CompliancePage({ params: Promise.resolve({ locale: "en" }) })).rejects.toThrow(
        "NEXT_HTTP_ERROR_FALLBACK;404",
      );
    },
  );
  it("owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected", async () => {
    cookies.set("commerce_session_user", { value: roleTokens.owner! });
    const [settings] = await db.select().from(legalSettings);
    const data = new FormData();
    data.set("expectedRevision", String(settings!.revision));
    for (const [key, value] of Object.entries(legalIdentityFixture)) data.set(key, value);
    const result = await actions.saveLegalIdentityAction({ status: "idle" }, data);
    expect(result).toEqual({ status: "success", code: "saved" });
    expect(invalidateTag).toHaveBeenCalledWith("legal");
    const [after] = await db.select().from(legalSettings);
    expect(after).toMatchObject({
      legalName: legalIdentityFixture.legalName,
      updatedBy: userIds[0],
    });
    expect(await actions.saveLegalIdentityAction({ status: "idle" }, data)).toMatchObject({
      status: "error",
      code: "conflict",
    });
  });
});
