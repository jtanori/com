import { describe, it, expect, beforeAll } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { db } from "../../src/infrastructure/db/client";
import { carts } from "../../src/infrastructure/db/schema";
import { runtimeDatabaseUrl } from "../../src/infrastructure/db/urls";
import { identityService } from "../../src/modules/identity/service";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

async function holdCartIdentityLock(identityKey: string) {
  const lockConnection = postgres(runtimeDatabaseUrl(), { max: 1, prepare: false });
  let markAcquired!: () => void;
  let signalRelease!: () => void;
  const acquired = new Promise<void>((resolve) => {
    markAcquired = resolve;
  });
  const released = new Promise<void>((resolve) => {
    signalRelease = resolve;
  });
  const transaction = lockConnection.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtextextended(${identityKey}, 0))`;
    markAcquired();
    await released;
  });
  await acquired;

  let isReleased = false;
  return {
    async release() {
      if (isReleased) return;
      isReleased = true;
      signalRelease();
      try {
        await transaction;
      } finally {
        await lockConnection.end({ timeout: 5 });
      }
    },
  };
}

function observed<T>(promise: Promise<T>) {
  return promise.then(
    (value) => ({ status: "fulfilled" as const, value }),
    (reason: unknown) => ({ status: "rejected" as const, reason }),
  );
}

const delay = (milliseconds: number) =>
  new Promise<boolean>((resolve) => setTimeout(() => resolve(false), milliseconds));

describe("Integration: Cart Management and Merging", () => {
  let variantId: string;
  let storeCurrency: StoreCurrency;

  beforeAll(async () => {
    storeCurrency = await requireStoreCurrency();
    const prod = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Cart Test Product ${Date.now()}`,
      slug: `cart-test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      variants: [
        {
          name: "Standard",
          sku: `SKU-CART-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          priceInCents: 5900,
          currency: storeCurrency,
          initialStock: 50,
        },
      ],
    });
    const full = await catalogService.getProductById(prod.id);
    if (!full || !full.variants[0]) {
      throw new Error("Failed to create cart test product");
    }
    variantId = full.variants[0].id;
  });

  it("creates a guest cart and adds items with stock validation", async () => {
    const guestSessionId = `guest_test_${Date.now()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);

    const updated = await cartService.addItem(cartId, { variantId, quantity: 2 });
    expect(updated).not.toBeNull();
    expect(updated?.itemCount).toBe(2);
    expect(updated?.items[0]?.unitPriceInCents).toBe(5900);
    expect(updated?.subtotalInCents).toBe(11800);
  });

  it("serializes a user-cart lookup with the first item add", async () => {
    const user = await identityService.register({
      email: `cart_lock_user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@commerce.local`,
      password: "Password123!",
    });
    const lock = await holdCartIdentityLock(`cart:user:${user.id}`);

    try {
      const lookup = observed(cartService.getOrCreateUserCart(user.id));
      const firstAdd = observed(cartService.addItemForUser(user.id, { variantId, quantity: 1 }));
      const [lookupSettledEarly, addSettledEarly] = await Promise.all([
        Promise.race([lookup.then(() => true), delay(75)]),
        Promise.race([firstAdd.then(() => true), delay(75)]),
      ]);
      expect([lookupSettledEarly, addSettledEarly]).toEqual([false, false]);

      await lock.release();
      const [lookupResult, addResult] = await Promise.all([lookup, firstAdd]);
      if (lookupResult.status === "rejected") throw lookupResult.reason;
      if (addResult.status === "rejected") throw addResult.reason;

      expect(addResult.value.cartId).toBe(lookupResult.value);
      expect(addResult.value.cart.itemCount).toBe(1);
      const userCarts = await db
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.userId, user.id));
      expect(userCarts).toEqual([{ id: lookupResult.value }]);
    } finally {
      await lock.release();
      await db.delete(carts).where(eq(carts.userId, user.id));
    }
  });

  it("serializes a guest-cart lookup with its first item add", async () => {
    const guestSessionId = `guest_lock_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const lock = await holdCartIdentityLock(`cart:guest:${guestSessionId}`);

    try {
      const lookup = observed(cartService.getOrCreateGuestCart(guestSessionId));
      const firstAdd = observed(
        cartService.addItemForGuestSession(guestSessionId, { variantId, quantity: 1 }),
      );
      const [lookupSettledEarly, addSettledEarly] = await Promise.all([
        Promise.race([lookup.then(() => true), delay(75)]),
        Promise.race([firstAdd.then(() => true), delay(75)]),
      ]);
      expect([lookupSettledEarly, addSettledEarly]).toEqual([false, false]);

      await lock.release();
      const [lookupResult, addResult] = await Promise.all([lookup, firstAdd]);
      if (lookupResult.status === "rejected") throw lookupResult.reason;
      if (addResult.status === "rejected") throw addResult.reason;

      expect(addResult.value.cartId).toBe(lookupResult.value);
      expect(addResult.value.cart.itemCount).toBe(1);
      const guestCarts = await db
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.guestSessionId, guestSessionId));
      expect(guestCarts).toEqual([{ id: lookupResult.value }]);
    } finally {
      await lock.release();
      await db.delete(carts).where(eq(carts.guestSessionId, guestSessionId));
    }
  });

  it("resolves persisted cart lines when a legacy drawer ID is stale", async () => {
    const guestSessionId = `guest_drawer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const added = await cartService.addItemForGuestSession(guestSessionId, {
      variantId,
      quantity: 1,
    });
    const persistedLineId = added.cart.items[0]?.id;
    expect(persistedLineId).toBe(added.cartItemId);

    const staleDrawerId = `${variantId}::[]`;
    const fallback = { variantId, selectedOptions: {} };
    const updated = await cartService.updateItemQuantity(added.cartId, staleDrawerId, 2, fallback);
    expect(updated?.items[0]?.id).toBe(persistedLineId);
    expect(updated?.items[0]?.quantity).toBe(2);

    const removed = await cartService.removeItem(added.cartId, staleDrawerId, fallback);
    expect(removed?.items).toHaveLength(0);
    await expect(cartService.removeItem(added.cartId, staleDrawerId, fallback)).resolves.toBeNull();
  });

  it("merges guest cart into authenticated user cart upon login", async () => {
    const guestSessionId = `guest_merge_${Date.now()}`;
    const guestCartId = await cartService.getOrCreateGuestCart(guestSessionId);
    await cartService.addItem(guestCartId, { variantId, quantity: 1 });

    const user = await identityService.register({
      email: `merge_cart_${Date.now()}@commerce.local`,
      password: "Password123!",
    });

    const userCartId = await cartService.mergeGuestCart(guestSessionId, user.id);
    const userCart = await cartService.getCart(userCartId);

    expect(userCart?.items.length).toBe(1);
    expect(userCart?.items[0]?.quantity).toBe(1);
  });
});
