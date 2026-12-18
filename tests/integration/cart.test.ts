import { describe, it, expect, beforeAll } from "vitest";
import { randomUUID } from "node:crypto";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { db } from "../../src/infrastructure/db/client";
import { cartItems, carts, storeCurrencySettings } from "../../src/infrastructure/db/schema";
import { runtimeDatabaseUrl } from "../../src/infrastructure/db/urls";
import { identityService } from "../../src/modules/identity/service";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

async function holdCartIdentityLock(identityKey: string) {
  const lockConnection = postgres(runtimeDatabaseUrl(), {
    max: 1,
    prepare: false,
    connect_timeout: 5,
  });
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
  // Attach the rejection handler immediately so a failed connection/begin/lock
  // races acquisition instead of becoming an unhandled rejection or a hang.
  const settled = transaction.then(
    () => ({ status: "fulfilled" as const }),
    (reason: unknown) => ({ status: "rejected" as const, reason }),
  );
  let acquisitionTimer: ReturnType<typeof setTimeout> | undefined;
  try {
    const acquiredOrFailed = await Promise.race([
      acquired.then(() => "acquired" as const),
      settled.then((result) => {
        if (result.status === "rejected") throw result.reason;
        throw new Error("Cart identity lock transaction ended before acquiring its lock");
      }),
      new Promise<never>((_, reject) => {
        acquisitionTimer = setTimeout(
          () => reject(new Error("Timed out acquiring cart identity lock in integration test")),
          5_000,
        );
      }),
    ]);
    if (acquiredOrFailed !== "acquired") {
      throw new Error("Unexpected cart identity lock acquisition result");
    }
  } catch (error) {
    signalRelease();
    let cleanupTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        settled,
        new Promise<void>((resolve) => {
          cleanupTimer = setTimeout(resolve, 5_000);
        }),
      ]);
    } finally {
      if (cleanupTimer) clearTimeout(cleanupTimer);
      await lockConnection.end({ timeout: 5 }).catch(() => undefined);
    }
    throw error;
  } finally {
    if (acquisitionTimer) clearTimeout(acquisitionTimer);
  }

  let releasePromise: Promise<void> | null = null;
  return {
    release(): Promise<void> {
      if (releasePromise) return releasePromise;
      signalRelease();
      releasePromise = (async () => {
        let transactionError: unknown;
        let hasTransactionError = false;
        let cleanupTimer: ReturnType<typeof setTimeout> | undefined;
        try {
          const result = await Promise.race([
            settled,
            new Promise<{ status: "timeout" }>((resolve) => {
              cleanupTimer = setTimeout(() => resolve({ status: "timeout" }), 5_000);
            }),
          ]);
          if (result.status === "rejected") {
            transactionError = result.reason;
            hasTransactionError = true;
          } else if (result.status === "timeout") {
            transactionError = new Error(
              "Timed out releasing cart identity lock in integration test",
            );
            hasTransactionError = true;
          }
        } finally {
          if (cleanupTimer) clearTimeout(cleanupTimer);
          try {
            await lockConnection.end({ timeout: 5 });
          } catch (error) {
            if (!hasTransactionError) {
              transactionError = error;
              hasTransactionError = true;
            }
          }
        }
        if (hasTransactionError) throw transactionError;
      })();
      return releasePromise;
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

  it("reads an existing guest cart without creating one for a cookie alone", async () => {
    const session = `cart_read_${randomUUID()}`;
    expect(await cartService.readGuestCart(session)).toBeNull();
    expect(await db.select().from(carts).where(eq(carts.guestSessionId, session))).toHaveLength(0);
    const added = await cartService.addItemForGuestSession(session, { variantId, quantity: 1 });
    expect(await cartService.readGuestCart(session)).toMatchObject({
      id: added.cartId,
      revision: added.cart.revision,
      itemCount: 1,
    });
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

  it("increments the server revision only for committed mutations and preserves checkout snapshots", async () => {
    const guestSessionId = `cart_revision_${randomUUID()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
    const initial = await cartService.getCart(cartId);
    if (!initial) throw new Error("Expected the revision test cart");
    expect(initial.revision).toBe(0);

    const added = await cartService.addItem(cartId, { variantId, quantity: 1 });
    const line = added.items[0];
    if (!line) throw new Error("Expected a cart line after add");
    expect(added.revision).toBe(initial.revision + 1);

    const updated = await cartService.updateItemQuantity(cartId, line.id, 2);
    expect(updated?.revision).toBe(added.revision + 1);
    const removed = await cartService.removeItem(cartId, line.id);
    expect(removed?.revision).toBe(updated!.revision + 1);

    await cartService.clearCart(cartId);
    const cleared = await cartService.getCart(cartId);
    expect(cleared?.revision).toBe(removed!.revision + 1);
    await cartService.clearCheckoutSnapshot(cartId, [{ id: line.id, quantity: 2 }]);
    expect((await cartService.getCart(cartId))?.revision).toBe(cleared?.revision);
  });

  it("canonicalizes UUID casing before matching variant lines", async () => {
    const guestSessionId = `cart_uuid_case_${randomUUID()}`;
    const first = await cartService.addItemForGuestSession(guestSessionId, {
      variantId,
      quantity: 1,
    });
    const second = await cartService.addItemForGuestSession(guestSessionId, {
      variantId: variantId.toUpperCase(),
      quantity: 1,
    });

    expect(second.cartId).toBe(first.cartId);
    expect(second.cart.items).toHaveLength(1);
    expect(second.cart.items[0]).toMatchObject({ id: first.cartItemId, variantId, quantity: 2 });
  });

  it("keeps independent guest sessions isolated and refuses a populated currency relabel", async () => {
    const firstSession = `cart_session_a_${randomUUID()}`;
    const secondSession = `cart_session_b_${randomUUID()}`;
    const first = await cartService.addItemForGuestSession(firstSession, {
      variantId,
      quantity: 1,
    });
    const secondCartId = await cartService.getOrCreateGuestCart(secondSession);

    expect(secondCartId).not.toBe(first.cartId);
    expect(await cartService.getCart(secondCartId)).toMatchObject({ items: [], itemCount: 0 });

    const alternateCurrency = storeCurrency === "USD" ? "MXN" : "USD";
    await db.update(carts).set({ currency: alternateCurrency }).where(eq(carts.id, first.cartId));
    await expect(cartService.getCart(first.cartId)).rejects.toMatchObject({
      code: "currency_mismatch",
    });
    const [stillMislabeled] = await db
      .select({ currency: carts.currency })
      .from(carts)
      .where(eq(carts.id, first.cartId));
    expect(stillMislabeled?.currency).toBe(alternateCurrency);

    const beforeRejectedMutation = await db
      .select({ revision: carts.revision })
      .from(carts)
      .where(eq(carts.id, first.cartId));
    const linesBeforeRejectedMutation = await db
      .select({ id: cartItems.id, quantity: cartItems.quantity })
      .from(cartItems)
      .where(eq(cartItems.cartId, first.cartId));
    await expect(
      cartService.addItem(first.cartId, { variantId, quantity: 1 }),
    ).rejects.toMatchObject({
      code: "currency_mismatch",
    });
    expect(
      await db.select({ revision: carts.revision }).from(carts).where(eq(carts.id, first.cartId)),
    ).toEqual(beforeRejectedMutation);
    expect(
      await db
        .select({ id: cartItems.id, quantity: cartItems.quantity })
        .from(cartItems)
        .where(eq(cartItems.cartId, first.cartId)),
    ).toEqual(linesBeforeRejectedMutation);

    await cartService.clearCart(first.cartId);
    expect(await cartService.getCart(first.cartId)).toMatchObject({
      currency: storeCurrency,
      items: [],
    });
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

  it("leaves an edited cart line intact when clearing a completed checkout snapshot", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`checkout-line-edit-${Date.now()}`);
    const original = await cartService.addItem(cartId, { variantId, quantity: 1 });
    const originalLine = original.items[0];
    if (!originalLine) throw new Error("Expected the original checkout cart line");

    await cartService.addItem(cartId, { variantId, quantity: 1 });
    await cartService.clearCheckoutSnapshot(cartId, [
      { id: originalLine.id, quantity: originalLine.quantity },
    ]);

    expect(await cartService.getCart(cartId)).toMatchObject({
      items: [{ id: originalLine.id, quantity: 2 }],
    });
    await cartService.clearCart(cartId);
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

  it("serializes concurrent guest merges and first user-cart creation to one destination", async () => {
    const stamp = randomUUID();
    const firstGuestSession = `guest_merge_a_${stamp}`;
    const secondGuestSession = `guest_merge_b_${stamp}`;
    const user = await identityService.register({
      email: `merge_race_${stamp}@commerce.local`,
      password: "Password123!",
    });
    await cartService.addItemForGuestSession(firstGuestSession, { variantId, quantity: 1 });
    await cartService.addItemForGuestSession(secondGuestSession, { variantId, quantity: 1 });

    try {
      const [firstMergeId, secondMergeId, firstUserAdd] = await Promise.all([
        cartService.mergeGuestCart(firstGuestSession, user.id),
        cartService.mergeGuestCart(secondGuestSession, user.id),
        cartService.addItemForUser(user.id, { variantId, quantity: 1 }),
      ]);

      expect(firstMergeId).toBe(secondMergeId);
      expect(firstUserAdd.cartId).toBe(firstMergeId);
      expect(await cartService.getCart(firstMergeId)).toMatchObject({
        itemCount: 3,
        items: [expect.objectContaining({ variantId, quantity: 3 })],
      });
      const userCarts = await db
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.userId, user.id));
      expect(userCarts).toEqual([{ id: firstMergeId }]);
      expect(
        await db
          .select({ id: carts.id })
          .from(carts)
          .where(eq(carts.guestSessionId, firstGuestSession)),
      ).toEqual([]);
      expect(
        await db
          .select({ id: carts.id })
          .from(carts)
          .where(eq(carts.guestSessionId, secondGuestSession)),
      ).toEqual([]);
    } finally {
      await db.delete(carts).where(eq(carts.userId, user.id));
      await db.delete(carts).where(eq(carts.guestSessionId, firstGuestSession));
      await db.delete(carts).where(eq(carts.guestSessionId, secondGuestSession));
    }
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
