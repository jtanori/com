import { describe, it, expect, beforeAll } from "vitest";
import { identityService } from "../../src/modules/identity/service";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

describe("Integration: Cart Management and Merging", () => {
  let variantId: string;
  let storeCurrency: StoreCurrency;

  beforeAll(async () => {
    storeCurrency = await requireStoreCurrency();
    const prod = await catalogService.createProduct({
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
