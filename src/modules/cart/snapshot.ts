import type { CartSummary } from "./types";

/** Shared display allowlist. Only v1 adds the possession-based cart ID and user
 * ID. Neither transport may expose the session secret or internal hold ID. */
export function toCartSnapshot(cart: CartSummary) {
  return {
    currency: cart.currency,
    itemCount: cart.itemCount,
    subtotalInCents: cart.subtotalInCents,
    items: cart.items.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      productType: item.productType,
      isActive: item.isActive,
      ...(item.bookingNumber ? { bookingNumber: item.bookingNumber } : {}),
      quantity: item.quantity,
      productTitle: item.productTitle,
      variantName: item.variantName,
      sku: item.sku,
      unitPriceInCents: item.unitPriceInCents,
      optionsDeltaInCents: item.optionsDeltaInCents,
      totalPriceInCents: item.totalPriceInCents,
      currency: item.currency,
      availableStock: item.availableStock,
      selectedOptions: item.selectedOptions,
    })),
  };
}

export type CartSnapshot = ReturnType<typeof toCartSnapshot>;
export type CartLine = CartSnapshot["items"][number];
