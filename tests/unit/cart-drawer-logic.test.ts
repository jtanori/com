import { describe, expect, it } from "vitest";
import {
  cartErrorMessageKey,
  isCartCheckoutDisabled,
  shouldClearCartStockNotice,
} from "../../src/components/cart/cart-drawer-logic";

describe("cart drawer checkout eligibility", () => {
  const ready = {
    currencyMismatch: false,
    hasCurrency: true,
    hasShippingPolicy: true,
    hasItems: true,
    isSynchronized: true,
  };

  it("keeps checkout enabled for a configured, non-empty cart", () => {
    expect(isCartCheckoutDisabled(ready)).toBe(false);
  });

  it.each([
    ["an empty cart", { hasItems: false }],
    ["a missing currency", { hasCurrency: false }],
    ["a missing shipping policy", { hasShippingPolicy: false }],
    ["mixed currencies", { currencyMismatch: true }],
    ["a pending or uncertain synchronization", { isSynchronized: false }],
  ] as const)("disables checkout for %s", (_description, override) => {
    expect(isCartCheckoutDisabled({ ...ready, ...override })).toBe(true);
  });
});

describe("cart stock notice revision baseline", () => {
  it("does not mistake an unknown baseline for a confirmed empty cart", () => {
    expect(shouldClearCartStockNotice(null, 3)).toBe(false);
    expect(shouldClearCartStockNotice(null, 0)).toBe(false);
    expect(shouldClearCartStockNotice(0, 1)).toBe(true);
    expect(shouldClearCartStockNotice(3, 3)).toBe(false);
    expect(shouldClearCartStockNotice(3, 4)).toBe(true);
  });
});

describe("cart drawer error messages", () => {
  it("maps configuration and checkout errors to actionable messages", () => {
    expect(cartErrorMessageKey("currency_unconfigured", false)).toBe("currencyProfileRequired");
    expect(cartErrorMessageKey("shipping_unconfigured", false)).toBe("shippingPolicyUnavailable");
    expect(cartErrorMessageKey("provider_currency_unsupported", false)).toBe(
      "providerCurrencyUnsupported",
    );
    expect(cartErrorMessageKey("currency_mismatch", false)).toBe("currencyMismatch");
    expect(cartErrorMessageKey("insufficient_stock", false)).toBe("insufficientStock");
    expect(cartErrorMessageKey("not_found", false)).toBe("itemUnavailable");
    expect(cartErrorMessageKey("booking_conflict", false)).toBe("bookingUnavailable");
    expect(cartErrorMessageKey("cart_mutation_failed", false)).toBe("cartMutationFailed");
    expect(cartErrorMessageKey("cart_mutation_uncertain", false)).toBe("cartMutationUncertain");
    expect(cartErrorMessageKey("cart_sync_failed", false)).toBe("cartSyncFailed");
    expect(cartErrorMessageKey("add_to_cart_failed", false)).toBe("addToCartFailed");
    expect(cartErrorMessageKey("unknown", false)).toBe("cartMutationFailed");
  });

  it("reports a server currency mismatch even without a local error code", () => {
    expect(cartErrorMessageKey(null, true)).toBe("currencyMismatch");
    expect(cartErrorMessageKey(null, false)).toBeNull();
  });
});
