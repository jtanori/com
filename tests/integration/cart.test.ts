import { describe, it, expect, beforeAll, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { db, sql } from "../../src/infrastructure/db/client";
import { carts, storeCurrencySettings } from "../../src/infrastructure/db/schema";
import { runtimeDatabaseUrl } from "../../src/infrastructure/db/urls";
import { identityService } from "../../src/modules/identity/service";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

async function holdCartIdentityLock(
  identityKey: string,
  lockConnection = postgres(runtimeDatabaseUrl(), { max: 1, prepare: false }),
) {
  let markAcquired!: () => void;
  let signalRelease!: () => void;
  const acquired = new Promise<void>((resolve) => {
    markAcquired = resolve;
  });
  const released = new Promise<void>((resolve) => {
    signalRelease = resolve;
  });
  let holderPid!: number;
  let transaction: Promise<void>;
  try {
    transaction = lockConnection.begin(async (tx) => {
      const [gate] =
        await tx`select pg_backend_pid() as pid, pg_advisory_xact_lock(hashtextextended(${identityKey}, 0))`;
      holderPid = gate!.pid;
      markAcquired();
      await released;
    });
    // The callback cannot complete normally before release, but BEGIN or the
    // lock SELECT can reject without ever reaching markAcquired().
    await Promise.race([acquired, transaction]);
  } catch (error) {
    try {
      await lockConnection.end({ timeout: 5 });
    } catch {
      // Cleanup must not obscure the original acquisition error.
    }
    throw error;
  }

  let isReleased = false;
  return {
    async waitForWriters(count: number) {
      await vi.waitFor(
        async () => {
          const rows = await sql`select distinct pid from pg_stat_activity
          where datname=current_database() and wait_event='advisory'
            and ${holderPid}=any(pg_blocking_pids(pid))`;
          expect(rows).toHaveLength(count);
        },
        { timeout: 4000 },
      );
    },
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

describe("identity lock witness", () => {
  it.each(["throw", "begin", "query"])(
    "closes and preserves a pre-acquisition %s error",
    async (stage) => {
      const failure = new Error("database unavailable");
      const end = vi.fn(() => {
        const cleanup = new Error("cleanup also failed");
        if (stage === "throw") throw cleanup;
        return Promise.reject(cleanup);
      });
      const connection = {
        end,
        begin(callback: (query: () => Promise<never>) => Promise<void>) {
          if (stage === "throw") throw failure;
          const failed =
            stage === "begin" ? Promise.reject(failure) : callback(() => Promise.reject(failure));
          // A regression must fail the assertion, not leave an unhandled rejection.
          void failed.catch(() => {});
          return failed;
        },
      } as unknown as ReturnType<typeof postgres>;
      await expect(
        Promise.race([holdCartIdentityLock("test", connection), delay(250)]),
      ).rejects.toBe(failure);
      expect(end).toHaveBeenCalledTimes(1);
    },
  );
});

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

  it("keeps empty-cart persistence readable by N-1 without treating its fallback as store truth", async () => {
    const [profile] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!profile) throw new Error("Expected the store currency profile");

    const cartId = await cartService.getOrCreateGuestCart(`cart-currency-compat-${Date.now()}`);
    const [created] = await db
      .select({ currency: carts.currency })
      .from(carts)
      .where(eq(carts.id, cartId));
    expect(created?.currency).toBe(storeCurrency);

    await cartService.addItem(cartId, { variantId, quantity: 1 });
    await cartService.clearCart(cartId);
    const [cleared] = await db
      .select({ currency: carts.currency })
      .from(carts)
      .where(eq(carts.id, cartId));
    expect(cleared?.currency).toBe(storeCurrency);

    try {
      await db
        .update(storeCurrencySettings)
        .set({ currency: null, currencyLockedAt: null })
        .where(eq(storeCurrencySettings.id, 1));
      const unconfiguredCartId = await cartService.getOrCreateGuestCart(
        `cart-currency-unconfigured-${Date.now()}`,
      );
      const [unconfiguredRow] = await db
        .select({ currency: carts.currency })
        .from(carts)
        .where(eq(carts.id, unconfiguredCartId));
      expect(unconfiguredRow?.currency).toBe("USD");
      expect((await cartService.getCart(unconfiguredCartId))?.currency).toBeNull();
    } finally {
      await db
        .update(storeCurrencySettings)
        .set({ currency: profile.currency, currencyLockedAt: profile.currencyLockedAt })
        .where(eq(storeCurrencySettings.id, 1));
    }
  });

  it("consumes the checked-out quantity once and gives the increment its own identity", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`checkout-line-edit-${Date.now()}`);
    const original = await cartService.addItem(cartId, { variantId, quantity: 1 });
    const originalLine = original.items[0];
    if (!originalLine) throw new Error("Expected the original checkout cart line");

    await cartService.addItem(cartId, { variantId, quantity: 1 });
    expect((await cartService.getCart(cartId))?.items).toMatchObject([
      { id: originalLine.id, quantity: 2 },
    ]);
    const snapshot = [{ id: originalLine.id, quantity: originalLine.quantity }];
    await Promise.all([
      cartService.clearCheckoutSnapshot(cartId, snapshot),
      cartService.clearCheckoutSnapshot(cartId, snapshot),
    ]);
    const after = await cartService.getCart(cartId);
    expect(after?.items).toMatchObject([{ variantId, quantity: 1 }]);
    expect(after?.items[0]?.id).not.toBe(originalLine.id);
    await cartService.clearCheckoutSnapshot(cartId, snapshot);
    expect(await cartService.getCart(cartId)).toEqual(after);
    await cartService.clearCart(cartId);
    expect((await cartService.getCart(cartId))?.items).toEqual([]);
  });

  it("serializes a user-cart lookup with the first item add", async () => {
    const user = await identityService.register({
      email: `cart_lock_user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@commerce.local`,
      password: "Password123!",
    });
    const lock = await holdCartIdentityLock(`cart:user:${user.id}`);

    const lookup = observed(cartService.getOrCreateUserCart(user.id));
    const firstAdd = observed(cartService.addItemForUser(user.id, { variantId, quantity: 1 }));
    try {
      await lock.waitForWriters(2);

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
      await Promise.all([lookup, firstAdd]);
      await db.delete(carts).where(eq(carts.userId, user.id));
    }
  });

  it("serializes a guest-cart lookup with its first item add", async () => {
    const guestSessionId = `guest_lock_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const lock = await holdCartIdentityLock(`cart:guest:${guestSessionId}`);

    const lookup = observed(cartService.getOrCreateGuestCart(guestSessionId));
    const firstAdd = observed(
      cartService.addItemForGuestSession(guestSessionId, { variantId, quantity: 1 }),
    );
    try {
      await lock.waitForWriters(2);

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
      await Promise.all([lookup, firstAdd]);
      await db.delete(carts).where(eq(carts.guestSessionId, guestSessionId));
    }
  });

  it("uses one user key for mixed-case merge, creation and first add", async () => {
    const guest = `guest_${randomUUID()}`;
    await cartService.addItemForGuestSession(guest, { variantId, quantity: 1 });
    const user = await identityService.register({
      email: `merge-${randomUUID()}@commerce.local`,
      password: randomUUID(),
    });
    const lock = await holdCartIdentityLock(`cart:user:${user.id}`);
    const tasks = [
      observed(cartService.mergeGuestCart(guest, user.id.toUpperCase())),
      observed(cartService.getOrCreateUserCart(user.id)),
      observed(
        cartService
          .addItemForUser(user.id.toUpperCase(), { variantId, quantity: 1 })
          .then((result) => result.cartId),
      ),
    ];
    try {
      await lock.waitForWriters(3);
      await lock.release();
      const results = await Promise.all(tasks);
      const [destination] = await db
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.userId, user.id));
      expect(results).toEqual(Array(3).fill({ status: "fulfilled", value: destination!.id }));
      expect((await cartService.getCart(destination!.id))?.items).toMatchObject([{ quantity: 2 }]);
    } finally {
      await lock.release();
      await Promise.all(tasks);
      await db.delete(carts).where(eq(carts.userId, user.id));
    }
  });

  it("resolves legacy composite IDs but rejects stale persisted cart UUIDs", async () => {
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

    const current = await cartService.addItemForGuestSession(guestSessionId, {
      variantId,
      quantity: 1,
    });
    const currentLineId = current.cart.items[0]?.id;
    expect(currentLineId).toBeTruthy();
    const stalePersistedId = randomUUID();
    expect(stalePersistedId).not.toBe(currentLineId);

    await expect(
      cartService.updateItemQuantity(current.cartId, stalePersistedId, 2, fallback),
    ).resolves.toBeNull();
    await expect(
      cartService.removeItem(current.cartId, stalePersistedId, fallback),
    ).resolves.toBeNull();
    expect(await cartService.getCart(current.cartId)).toMatchObject({
      items: [{ id: currentLineId, quantity: 1 }],
    });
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
