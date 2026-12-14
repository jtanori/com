import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/infrastructure/db/client";
import {
  carts,
  inventoryLevels,
  legalSettings,
  orders,
  payments,
  products,
  storeCurrencySettings,
} from "@/infrastructure/db/schema";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import type { PaymentProviderName } from "@/modules/payments/types";

// Only Next request plumbing is replaced. Pricing, adapters (including wire
// serialization), persistence, compensation, auth and HTTP error mapping are real.
const cookies = new Map<string, { value: string }>();
let checkout: typeof import("@/modules/checkout/service").createCheckoutSession;
let web: typeof import("@/app/actions/commerce").checkoutAction;
let api: typeof import("@/app/api/v1/checkout/route").POST;
let catalog: typeof import("@/modules/catalog/service").catalogService;
let cart: typeof import("@/modules/cart/service").cartService;
let orderService: typeof import("@/modules/orders/service").orderService;
let originalProfile: typeof storeCurrencySettings.$inferSelect;
let originalLegal: typeof legalSettings.$inferSelect;
const productIds: string[] = [];
const cartIds: string[] = [];
const orderIds: string[] = [];
const attemptKeys: string[] = [];
const address = {
  fullName: "Payment Fixture",
  line1: "1 Test Road",
  city: "Test",
  state: "Sonora",
  postalCode: "83550",
  country: "MX",
};

beforeAll(async () => {
  vi.resetModules();
  vi.doUnmock("@/modules/auth/service");
  vi.doMock("next/headers", () => ({
    cookies: async () => ({
      get: (name: string) => cookies.get(name),
      set: (name: string, value: string) => cookies.set(name, { value }),
    }),
  }));
  vi.doMock("next-intl/server", () => ({
    getLocale: async () => "en",
    getTranslations: async () => (key: string) => key,
  }));
  checkout = (await import("@/modules/checkout/service")).createCheckoutSession;
  web = (await import("@/app/actions/commerce")).checkoutAction;
  api = (await import("@/app/api/v1/checkout/route")).POST;
  catalog = (await import("@/modules/catalog/service")).catalogService;
  cart = (await import("@/modules/cart/service")).cartService;
  orderService = (await import("@/modules/orders/service")).orderService;
  [originalProfile] = (await db.select().from(storeCurrencySettings)) as [typeof originalProfile];
  await seedLegalDefaults(db);
  [originalLegal] = (await db.select().from(legalSettings)) as [typeof originalLegal];
  await db
    .update(legalSettings)
    .set({ complianceMode: "demo", jurisdictionPacks: [] })
    .where(eq(legalSettings.id, 1));
});
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  // Also clean an order if an assertion failed before savedOrder registered it.
  for (const key of attemptKeys.splice(0)) {
    const order = await orderService.getLatestOrderByIdempotencyPrefix(key);
    if (order && !orderIds.includes(order.id)) orderIds.push(order.id);
  }
  for (const id of orderIds) await orderService.cancelPendingOrderAndReleaseStock(id);
  if (orderIds.length) await db.delete(orders).where(inArray(orders.id, orderIds.splice(0)));
  if (cartIds.length) await db.delete(carts).where(inArray(carts.id, cartIds.splice(0)));
  if (productIds.length)
    await db.delete(products).where(inArray(products.id, productIds.splice(0)));
  if (originalProfile)
    await db
      .update(storeCurrencySettings)
      .set(originalProfile)
      .where(eq(storeCurrencySettings.id, 1));
});
afterAll(async () => {
  if (originalLegal)
    await db.update(legalSettings).set(originalLegal).where(eq(legalSettings.id, 1));
  for (const name of ["next/headers", "next-intl/server"]) vi.doUnmock(name);
  vi.resetModules();
});

async function fixture(provider: PaymentProviderName, currency: "USD" | "MXN", subtotal = 9999) {
  vi.stubEnv("STRIPE_SECRET_KEY", provider === "stripe" ? "sk_test_fixture" : "");
  vi.stubEnv("CONEKTA_PRIVATE_KEY", provider === "conekta" ? "test_fixture" : "");
  await db
    .update(storeCurrencySettings)
    .set({
      currency,
      currencyLockedAt: null,
      shippingPolicies: { [currency]: { freeThresholdInCents: 10000, standardInCents: 500 } },
    })
    .where(eq(storeCurrencySettings.id, 1));
  const p = await catalog.createProduct({
    categoryId: await testCategoryId(),
    title: "Payment matrix",
    slug: `matrix-${randomUUID()}`,
    variants: [
      { name: "Custom", sku: randomUUID(), priceInCents: 4450, currency, initialStock: 20 },
      {
        name: "Remainder",
        sku: randomUUID(),
        priceInCents: subtotal - 9900,
        currency,
        initialStock: 20,
      },
    ],
    options: [
      { name: "Finish", type: "select", values: [{ value: "Extra", priceDeltaInCents: 500 }] },
    ],
  });
  productIds.push(p.id);
  const full = (await catalog.getProductById(p.id))!;
  // Relations do not promise insertion order. Select fixture variants by name.
  const custom = full.variants.find((variant) => variant.name === "Custom")!;
  const remainder = full.variants.find((variant) => variant.name === "Remainder")!;
  const session = `matrix-${randomUUID()}`;
  cookies.clear();
  cookies.set("commerce_guest_session", { value: session });
  const cartId = await cart.getOrCreateGuestCart(session);
  cartIds.push(cartId);
  await cart.addItem(cartId, {
    variantId: custom.id,
    quantity: 2,
    selectedOptions: { [full.options[0]!.id]: { valueId: full.options[0]!.values[0]!.id } },
  });
  await cart.addItem(cartId, { variantId: remainder.id, quantity: 1 });
  const { stableCheckoutIdempotencyKey } = await import("@/modules/payments/checkout");
  attemptKeys.push(stableCheckoutIdempotencyKey(cartId, (await cart.getCart(cartId))!.items));
  const input = {
    cartId,
    baseUrl: "https://store.test",
    locale: "en",
    guestEmail: "fixture@merchant.test",
    shippingAddress: address,
    acceptTerms: true as const,
    acceptPrivacy: true as const,
    paymentProvider: provider,
  };
  return { input, variantId: custom.id };
}
async function savedOrder(cartId: string) {
  const { stableCheckoutIdempotencyKey } = await import("@/modules/payments/checkout");
  const c = (await cart.getCart(cartId))!;
  const o = (await orderService.getLatestOrderByIdempotencyPrefix(
    stableCheckoutIdempotencyKey(cartId, c.items),
  ))!;
  expect(o).toBeTruthy();
  if (!orderIds.includes(o.id)) orderIds.push(o.id);
  return o;
}
function reply(provider: PaymentProviderName, amount: number, currency: string) {
  return provider === "stripe"
    ? {
        id: "cs_matrix",
        amount_total: amount,
        currency: currency.toLowerCase(),
        url: "https://checkout.stripe.test/session",
      }
    : {
        id: "ord_matrix",
        amount,
        currency,
        checkout: { url: "https://checkout.conekta.test/session" },
      };
}

// Synthetic replies echo the serialized request, not a mocked adapter session.
// No claim about remote provider acceptance is made by these tests.
describe("R-01 integrated order / serialized request / payment", () => {
  it.each(
    (
      [
        ["stripe", "USD"],
        ["stripe", "MXN"],
        ["conekta", "MXN"],
      ] as const
    ).flatMap(([provider, currency]) =>
      [9999, 10000, 10001, 10004].map((subtotal) => ({ provider, currency, subtotal })),
    ),
  )(
    "$provider $currency subtotal $subtotal survives lost reply with one hold and one payment",
    async ({ provider, currency, subtotal }) => {
      const { input, variantId } = await fixture(provider, currency, subtotal);
      const requests: Array<{ amount: number; currencies: string[]; key: string; body: string }> =
        [];
      const fetchMock = vi.fn(async (_url: unknown, init: RequestInit) => {
        let amount = 0;
        let currencies: string[] = [];
        if (provider === "stripe") {
          const form = new URLSearchParams(String(init.body));
          for (let i = 0; form.has(`line_items[${i}][quantity]`); i++) {
            amount +=
              Number(form.get(`line_items[${i}][price_data][unit_amount]`)) *
              Number(form.get(`line_items[${i}][quantity]`));
            currencies.push(form.get(`line_items[${i}][price_data][currency]`)!);
          }
        } else {
          const body = JSON.parse(String(init.body));
          amount = body.line_items.reduce(
            (sum: number, line: { unit_price: number; quantity: number }) =>
              sum + line.unit_price * line.quantity,
            0,
          );
          currencies = [body.currency];
        }
        requests.push({
          amount,
          currencies,
          key: new Headers(init.headers).get("Idempotency-Key")!,
          body: String(init.body),
        });
        if (requests.length === 1) throw new TypeError("Synthetic lost response");
        return Response.json(reply(provider, amount, currency));
      });
      vi.stubGlobal("fetch", fetchMock);
      await expect(checkout(input)).rejects.toMatchObject({ code: "payment_pending" });
      const pending = await savedOrder(input.cartId);
      const snapshot = (await orderService.getOrderById(pending.id))!;
      const customized = snapshot.items.find((item) => item.variantId === variantId)!;
      expect(customized).toMatchObject({ unitPriceInCents: 4950, quantity: 2 });
      expect(customized.optionsSnapshot).toEqual([
        expect.objectContaining({ priceDeltaInCents: 500 }),
      ]);
      const [hold] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, variantId));
      expect(hold!.reservedStock).toBe(2);
      expect(await db.select().from(payments).where(eq(payments.orderId, pending.id))).toHaveLength(
        0,
      );
      const result = await checkout(input);
      expect(result.orderId).toBe(pending.id);
      const [persisted] = await db.select().from(orders).where(eq(orders.id, pending.id));
      const tax = Math.round((subtotal * 1600) / 10000);
      const shipping = subtotal < 10000 ? 500 : 0;
      expect(persisted).toMatchObject({
        subtotalInCents: subtotal,
        taxInCents: tax,
        shippingInCents: shipping,
        totalInCents: subtotal + tax + shipping,
        currency,
      });
      expect(requests).toHaveLength(2);
      expect(requests[0]).toEqual(requests[1]);
      expect(requests[0]!.key).toBe(`checkout_${pending.id}`);
      expect(requests[0]!.amount).toBe(persisted!.totalInCents);
      expect(requests[0]!.currencies.every((value) => value.toUpperCase() === currency)).toBe(true);
      const rows = await db.select().from(payments).where(eq(payments.orderId, pending.id));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ provider, currency, amountInCents: persisted!.totalInCents });
      expect(
        (
          await db.select().from(inventoryLevels).where(eq(inventoryLevels.variantId, variantId))
        )[0]!.reservedStock,
      ).toBe(2);
      expect((await cart.getCart(input.cartId))!.items).toHaveLength(0);
    },
  );

  it.each(
    (["stripe", "conekta"] as const).flatMap((provider) =>
      (["web", "api"] as const).flatMap((surface) =>
        ["null", "malformed", "missing_id", "wrong_amount", "wrong_currency", "declined"].map(
          (kind) => ({ provider, surface, kind }),
        ),
      ),
    ),
  )(
    "$provider $surface $kind retains ambiguity and recovers with the original key",
    async ({ provider, surface, kind }) => {
      const { input, variantId } = await fixture(provider, "MXN");
      const keys: string[] = [];
      let recover = false;
      vi.stubGlobal(
        "fetch",
        vi.fn(async (_url: unknown, init: RequestInit) => {
          keys.push(new Headers(init.headers).get("Idempotency-Key")!);
          if (!recover && kind === "declined") return Response.json({}, { status: 402 });
          if (!recover && kind === "malformed") return new Response("not-json", { status: 200 });
          if (!recover && kind === "null") return Response.json(null);
          const body = reply(
            provider,
            12099 + (!recover && kind === "wrong_amount" ? 1 : 0),
            !recover && kind === "wrong_currency" ? "USD" : "MXN",
          );
          if (!recover && kind === "missing_id") delete (body as { id?: string }).id;
          return Response.json(body);
        }),
      );
      const submit = async () => {
        if (surface === "web") {
          const form = new FormData();
          for (const [key, value] of Object.entries({
            ...address,
            email: input.guestEmail,
            paymentProvider: provider,
            acceptTerms: "on",
            acceptPrivacy: "on",
          }))
            form.set(key, value);
          return web(form);
        }
        return api(
          new NextRequest("http://localhost:3000/api/v1/checkout", {
            method: "POST",
            headers: { "content-type": "application/json", "x-cart-id": input.cartId },
            body: JSON.stringify(input),
          }),
          { params: Promise.resolve({}) },
        );
      };
      const code = kind === "declined" ? "payment_failed" : "payment_pending";
      if (surface === "web") await expect(submit()).rejects.toMatchObject({ code });
      else {
        const response = (await submit()) as Response;
        expect(response.status).toBe(kind === "declined" ? 402 : 409);
        expect(await response.json()).toMatchObject({ error: { code } });
      }
      const pending = await savedOrder(input.cartId);
      expect(pending.status).toBe(kind === "declined" ? "cancelled" : "pending_payment");
      expect((await cart.getCart(input.cartId))!.items).toHaveLength(2);
      expect(await db.select().from(payments).where(eq(payments.orderId, pending.id))).toHaveLength(
        0,
      );
      const stock = (
        await db.select().from(inventoryLevels).where(eq(inventoryLevels.variantId, variantId))
      )[0]!;
      expect(stock.reservedStock).toBe(kind === "declined" ? 0 : 2);
      if (kind === "declined") return;
      recover = true;
      const result = await submit();
      if (surface === "api") expect((result as Response).status).toBe(200);
      else expect(result).toMatchObject({ paymentStatus: "session_created" });
      expect(keys).toEqual([`checkout_${pending.id}`, `checkout_${pending.id}`]);
      const rows = await db.select().from(payments).where(eq(payments.orderId, pending.id));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ currency: "MXN", amountInCents: 12099, status: "pending" });
      expect((await cart.getCart(input.cartId))!.items).toHaveLength(0);
    },
  );
});
