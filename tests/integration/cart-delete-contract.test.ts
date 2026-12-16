import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { carts, products, users } from "@/infrastructure/db/schema";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { catalogService } from "@/modules/catalog/service";
import { cartService } from "@/modules/cart/service";
import { requireStoreCurrency } from "@/modules/store-currency/service";
import { createSessionToken, registerUser } from "@/modules/identity/service";
import { DELETE as cartDELETE, GET as cartGET, PATCH as cartPATCH } from "@/app/api/v1/cart/route";

/**
 * ISS-304: DELETE needs one explicit intent, and a write never initializes a
 * cart. Requests run through the real route handlers and PostgreSQL; only the
 * request object is constructed directly.
 */
const BASE = "http://localhost:3000";
const context = { params: Promise.resolve({}) };
const createdCartIds: string[] = [];
const createdUserIds: string[] = [];
let productId: string | undefined;
let variantA: string;
let variantB: string;

function cartRequest(
  method: "DELETE" | "PATCH" | "GET",
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(`${BASE}/api/v1/cart`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function cartItems(cartId: string) {
  const cart = await cartService.getCart(cartId);
  return cart?.items ?? [];
}

async function freshCart() {
  const cartId = await cartService.getOrCreateGuestCart(`iss304-${randomUUID()}`);
  createdCartIds.push(cartId);
  await cartService.addItem(cartId, { variantId: variantA, quantity: 1 });
  await cartService.addItem(cartId, { variantId: variantB, quantity: 1 });
  return cartId;
}

beforeAll(async () => {
  const currency = await requireStoreCurrency();
  const created = await catalogService.createProduct({
    categoryId: await testCategoryId(),
    title: `ISS-304 cart contract ${Date.now()}`,
    slug: `iss304-cart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    variants: [
      {
        name: "A",
        sku: `ISS304-A-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        priceInCents: 1200,
        currency,
        initialStock: 20,
      },
      {
        name: "B",
        sku: `ISS304-B-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        priceInCents: 3400,
        currency,
        initialStock: 20,
      },
    ],
  });
  productId = created.id;
  const full = await catalogService.getProductById(productId);
  if (!full || full.variants.length < 2) throw new Error("Expected two cart test variants");
  variantA = full.variants[0]!.id;
  variantB = full.variants[1]!.id;
});

afterAll(async () => {
  if (createdCartIds.length > 0) {
    await db.delete(carts).where(inArray(carts.id, createdCartIds));
  }
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  if (productId) {
    await db.delete(products).where(eq(products.id, productId));
  }
});

describe("ISS-304 explicit cart DELETE intent", () => {
  it.each([
    ["empty body", undefined],
    ["empty object", {}],
    ["clear false", { clear: false }],
    ["both intents", { itemId: randomUUID(), clear: true }],
    ["unknown field", { itemId: randomUUID(), quantity: 1 }],
    ["missing item", { quantity: 1 }],
  ])("rejects %s with 400 and leaves the cart intact", async (_label, body) => {
    const cartId = await freshCart();

    const response = await cartDELETE(
      cartRequest("DELETE", body, { "x-cart-id": cartId }),
      context,
    );

    expect(response.status, await response.clone().text()).toBe(400);
    const payload = (await response.json()) as { error: { code: string } };
    expect(payload.error.code).toBe("validation_error");
    expect(await cartItems(cartId)).toHaveLength(2);
  });

  it("removes one line and preserves its customized sibling", async () => {
    const cartId = await freshCart();
    const before = await cartItems(cartId);
    const lineA = before.find((item) => item.variantId === variantA);
    if (!lineA) throw new Error("Expected line A");

    const response = await cartDELETE(
      cartRequest("DELETE", { itemId: lineA.id }, { "x-cart-id": cartId }),
      context,
    );

    expect(response.status, await response.clone().text()).toBe(200);
    expect(response.headers.get("x-cart-id")).toBe(cartId);
    const payload = (await response.json()) as {
      data: { items: Array<{ id: string; variantId: string }> };
    };
    expect(payload.data.items.map((item) => item.variantId)).toEqual([variantB]);
    expect(await cartItems(cartId)).toHaveLength(1);
  });

  it("clears only on an explicit clear intent", async () => {
    const cartId = await freshCart();

    const response = await cartDELETE(
      cartRequest("DELETE", { clear: true }, { "x-cart-id": cartId }),
      context,
    );

    expect(response.status, await response.clone().text()).toBe(200);
    expect(response.headers.get("x-cart-id")).toBe(cartId);
    expect(await cartItems(cartId)).toHaveLength(0);
  });

  it("never clears or replaces a cart with a stale or foreign line id", async () => {
    const cartId = await freshCart();
    const otherCartId = await freshCart();
    const otherLine = (await cartItems(otherCartId))[0];
    if (!otherLine) throw new Error("Expected a line in the other cart");

    const response = await cartDELETE(
      cartRequest("DELETE", { itemId: otherLine.id }, { "x-cart-id": cartId }),
      context,
    );

    expect(response.status).toBe(404);
    const payload = (await response.json()) as { error: { code: string } };
    expect(payload.error.code).toBe("cart_item_not_found");
    expect(await cartItems(cartId)).toHaveLength(2);
    expect(await cartItems(otherCartId)).toHaveLength(2);
  });

  it("does not create a cart for an invalid or uninitialized write", async () => {
    const missing = randomUUID();

    const cases = [
      // Malformed intent is rejected before the lookup, even with no cart.
      { method: "DELETE", body: {}, status: 400, code: "validation_error" },
      // A valid command on a missing cart is 404, not a creation.
      { method: "DELETE", body: { clear: true }, status: 404, code: "cart_not_found" },
      {
        method: "PATCH",
        body: { itemId: randomUUID(), quantity: 1 },
        status: 404,
        code: "cart_not_found",
      },
    ] as const;

    for (const entry of cases) {
      const response =
        entry.method === "DELETE"
          ? await cartDELETE(cartRequest("DELETE", entry.body, { "x-cart-id": missing }), context)
          : await cartPATCH(cartRequest("PATCH", entry.body, { "x-cart-id": missing }), context);
      expect(response.status, `${entry.method} ${JSON.stringify(entry.body)}`).toBe(entry.status);
      const payload = (await response.json()) as { error: { code: string } };
      expect(payload.error.code).toBe(entry.code);
    }

    const rows = await db.select({ id: carts.id }).from(carts).where(eq(carts.id, missing));
    expect(rows).toHaveLength(0);
  });

  it("does not create a cart for an authenticated user who has none", async () => {
    const email = `iss304-no-cart-${Date.now()}@example.com`;
    const user = await registerUser({ email, password: `${email}-credential` });
    createdUserIds.push(user.id);
    const token = await createSessionToken(user.id);

    const response = await cartPATCH(
      cartRequest(
        "PATCH",
        { itemId: randomUUID(), quantity: 1 },
        { authorization: `Bearer ${token}` },
      ),
      context,
    );

    expect(response.status).toBe(404);
    const rows = await db.select({ id: carts.id }).from(carts).where(eq(carts.userId, user.id));
    expect(rows).toHaveLength(0);
  });

  it("keeps the documented v1 GET bootstrap that creates a cart", async () => {
    const response = await cartGET(cartRequest("GET"), context);
    expect(response.status, await response.clone().text()).toBe(200);
    const cartId = response.headers.get("x-cart-id");
    expect(cartId).toMatch(/^[0-9a-f-]{36}$/iu);
    if (cartId) {
      createdCartIds.push(cartId);
      const rows = await db.select({ id: carts.id }).from(carts).where(eq(carts.id, cartId));
      expect(rows).toHaveLength(1);
    }
  });
});
