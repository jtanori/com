import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import {
  cartItems,
  inventoryLevels,
  orderItems,
  orders,
  payments,
  productOptions,
  productOptionValues,
  products,
  productVariants,
} from "@/infrastructure/db/schema";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { stableCheckoutIdempotencyKey } from "@/modules/payments/checkout";
import type { PaymentProviderName } from "@/modules/payments/types";
import { fixtureCategoryId } from "./catalog-fixtures";
import { createDisposableDatabase } from "./disposable-database";

export const hosted = "https://checkout.example.test/session";

// Real web action, Next API handler, adapters and PostgreSQL. Replace the Next
// request store and stop outbound traffic at fetch, after serialization.
export function checkoutFixture() {
  let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
  let cart: typeof import("@/modules/cart/service").cartService;
  let checkout: typeof import("@/app/actions/commerce").checkoutAction;
  let post: typeof import("@/app/api/v1/checkout/route").POST;
  const cookies = new Map<string, { value: string }>();
  const contact = "shopper@merchant.test";
  const address = {
    fullName: "Fixture",
    line1: "Calle 1",
    city: "Nogales",
    state: "Sonora",
    postalCode: "84000",
    country: "MX",
  };
  type Transport = "web" | "api";

  beforeAll(async () => {
    vi.resetModules();
    vi.doUnmock("@/modules/auth/service");
    fixture = await createDisposableDatabase();
    await fixture.migrateThrough();
    const db = fixture.connection;
    await seedLegalDefaults(db);
    vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
    vi.doMock("next/headers", () => ({
      cookies: async () => ({
        get: (name: string) => cookies.get(name),
        set: (name: string, value: string) => cookies.set(name, { value }),
      }),
    }));
    vi.doMock("next-intl/server", () => ({ getLocale: async () => "es-MX" }));
    cart = (await import("@/modules/cart/service")).cartService;
    checkout = (await import("@/app/actions/commerce")).checkoutAction;
    post = (await import("@/app/api/v1/checkout/route")).POST;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    cookies.clear();
  });
  afterAll(async () => {
    vi.doUnmock("next/headers");
    vi.doUnmock("next-intl/server");
    vi.doUnmock("@/infrastructure/db/client");
    vi.resetModules();
    await fixture?.close();
  });

  // Pause between the service's first read and attempt lookup. Wait for real
  // blocked PostgreSQL backends; no application hooks or ordering by sleeps.
  async function atLookup<T>(count: number, start: () => Promise<T>, during?: () => Promise<void>) {
    let result!: Promise<T>;
    await fixture.client.begin(async (tx) => {
      await tx`set local lock_timeout='4s'`;
      // A table-wide exclusive lock would now also block a new cart line's
      // checkout_order_id FK, deadlocking the test itself. On this disposable
      // DB, gate the attempt lookup at its index, not the parent table.
      await tx`set local idle_in_transaction_session_timeout='10s'`;
      await tx`reindex index orders_idempotency_key_unique`;
      result = start();
      void result.catch(() => {});
      await vi.waitFor(
        async () => {
          const [r] =
            await tx`select count(distinct pid)::int n from pg_locks where relation='orders_idempotency_key_unique'::regclass
        and database=(select oid from pg_database where datname=current_database()) and mode='AccessShareLock' and not granted`;
          expect(r?.n).toBe(count);
        },
        { timeout: 4500 },
      );
      await during?.();
    });
    return { result };
  }

  async function basket(
    provider: PaymentProviderName,
    currency: "MXN" | "USD" = "MXN",
    apiBuyer?: { userId: string; token: string },
  ) {
    await fixture.configureCheckout(currency);
    const db = fixture.connection;
    const session = randomUUID();
    cookies.set("commerce_guest_session", { value: session });
    const cartId = apiBuyer
      ? await cart.getOrCreateUserCart(apiBuyer.userId)
      : await cart.getOrCreateGuestCart(session);
    const categoryId = await fixtureCategoryId(db);
    async function variant(priceInCents: number) {
      const productId = randomUUID(),
        variantId = randomUUID();
      await db.insert(products).values({
        id: productId,
        categoryId,
        slug: productId,
        title: "Attempt",
        productType: "physical",
      });
      await db.insert(productVariants).values({
        id: variantId,
        productId,
        currency,
        priceInCents,
        sku: variantId,
        name: "Standard",
      });
      await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
      return { productId, variantId };
    }
    const { variantId, productId } = await variant(4450);
    const optionId = randomUUID(),
      valueId = randomUUID();
    await db
      .insert(productOptions)
      .values({ id: optionId, productId, name: "Finish", type: "select" });
    await db
      .insert(productOptionValues)
      .values({ id: valueId, optionId, value: "Premium", priceDeltaInCents: 500 });
    const initial = await cart.addItem(cartId, {
      variantId,
      quantity: 2,
      selectedOptions: { [optionId]: { valueId } },
    });
    const add = async (price: number, quantity = 1) => {
      const extra = await variant(price);
      const current = await cart.addItem(cartId, { variantId: extra.variantId, quantity });
      return current.items.find((line) => line.variantId === extra.variantId)!;
    };
    const stock = async (id: string = variantId) => {
      const [row] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, id));
      return row!;
    };
    const lines = () => db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
    const key = async () => stableCheckoutIdempotencyKey(cartId, await lines());
    const saved = () =>
      db
        .select({ order: orders, item: orderItems, payment: payments })
        .from(orders)
        .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
        .leftJoin(payments, eq(payments.orderId, orders.id))
        .where(eq(orderItems.variantId, variantId))
        .orderBy(orders.createdAt);
    async function submit(transport: Transport, paymentProvider = provider, email = contact) {
      if (transport === "api") {
        const request = new NextRequest("http://localhost:3000/api/v1/checkout", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(apiBuyer ? { authorization: `Bearer ${apiBuyer.token}` } : { "X-Cart-Id": cartId }),
          },
          body: JSON.stringify({
            guestEmail: email,
            paymentProvider,
            shippingAddress: address,
            acceptTerms: true,
            acceptPrivacy: true,
          }),
        });
        const response = await post(request, { params: Promise.resolve({}) });
        const body = await response.json();
        if (!response.ok) {
          expect(Object.keys(body)).toEqual(["error"]);
          expect(Object.keys(body.error).sort()).toEqual(["code", "message"]);
          const { code } = body.error;
          const definitive = code === "payment_failed" || code === "payment_not_configured";
          expect(response.status, code).toBe(definitive ? 402 : 409);
          return { code };
        }
        expect(response.status).toBe(200);
        return {
          code: body.data.paymentStatus,
          redirectUrl: body.data.redirectUrl,
        };
      }
      const form = new FormData();
      for (const [name, value] of Object.entries({
        ...address,
        email,
        paymentProvider,
        acceptTerms: "on",
        acceptPrivacy: "on",
      }))
        form.set(name, value);
      const outcome = await checkout(form).then(
        (result) => ({ result }),
        (error: unknown) => ({ error }),
      );
      if ("error" in outcome) {
        const { CheckoutPaymentError, planCheckoutNavigation } =
          await import("@/modules/payments/checkout");
        const { DomainError } = await import("@/infrastructure/errors/domain-error");
        if (outcome.error instanceof CheckoutPaymentError) {
          expect(planCheckoutNavigation(outcome)).toEqual({
            kind: "payment_error",
            code: outcome.error.code,
          });
          return { code: outcome.error.code };
        }
        if (outcome.error instanceof DomainError) return { code: outcome.error.code };
        throw outcome.error;
      }
      if ("fieldError" in outcome.result) throw Error("Unexpected field error");
      return {
        code: outcome.result.paymentStatus,
        redirectUrl: outcome.result.redirectUrl,
      };
    }
    return {
      cartId,
      variantId,
      optionId,
      valueId,
      lineId: initial.items[0]!.id,
      add,
      lines,
      stock,
      key,
      saved,
      submit,
      address,
    };
  }

  return {
    basket,
    atLookup,
    cookies,
    get client() {
      return fixture.client;
    },
    get connection() {
      return fixture.connection;
    },
    get cart() {
      return cart;
    },
  };
}

// Capture the actual minor units and idempotency key, not an order object.
// Every response is synthetic, not evidence of a live provider's behavior.
export function intercept(
  provider: PaymentProviderName,
  first?: () => Promise<Response> | Response,
  second?: () => Promise<Response> | Response,
) {
  vi.stubEnv("STRIPE_SECRET_KEY", "fixture-only");
  vi.stubEnv("CONEKTA_PRIVATE_KEY", "fixture-only");
  const requests: { key: string | null; lines: number[]; currencies: string[] }[] = [];
  // Permit only the local mail sink for the signed settlement checks.
  vi.stubEnv("EMAIL_PROVIDER", "mailpit");
  const send = globalThis.fetch;
  const mail = `${process.env.MAILPIT_URL || "http://localhost:8026"}/api/v1/send`;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url === mail && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(mail).hostname))
      return send(url, init);
    const lines: number[] = [],
      currencies: string[] = [];
    expect(init.method).toBe("POST");
    if (provider === "stripe") {
      expect(url).toBe("https://api.stripe.com/v1/checkout/sessions");
      const form = new URLSearchParams(String(init.body));
      for (let i = 0; form.has(`line_items[${i}][quantity]`); i++) {
        const prefix = `line_items[${i}]`;
        currencies.push(form.get(`${prefix}[price_data][currency]`)!.toUpperCase());
        lines.push(
          Number(form.get(`${prefix}[price_data][unit_amount]`)) *
            Number(form.get(`${prefix}[quantity]`)),
        );
      }
    } else {
      expect(url).toBe("https://api.conekta.io/orders");
      const body = JSON.parse(String(init.body));
      for (const line of body.line_items) {
        currencies.push(body.currency);
        lines.push(line.quantity * line.unit_price);
      }
    }
    const key = new Headers(init.headers).get("Idempotency-Key");
    requests.push({ key, lines, currencies });
    if (first && requests.length === 1) return first();
    if (second && requests.length === 2) return second();
    const total = lines.reduce((a, b) => a + b, 0),
      currency = currencies[0];
    const id = randomUUID();
    return Response.json(
      provider === "stripe"
        ? { id, amount_total: total, currency, url: hosted }
        : { id, amount: total, currency, checkout: { url: hosted } },
    );
  });
  return requests;
}
