export type CartErrorMessageKey =
  | "currencyProfileRequired"
  | "shippingPolicyUnavailable"
  | "providerCurrencyUnsupported"
  | "currencyMismatch"
  | "insufficientStock"
  | "itemUnavailable"
  | "bookingUnavailable"
  | "cartMutationFailed"
  | "addToCartFailed";

/** Eligibility belongs to the existing cart, not to the most recent add attempt. */
export function isCartCheckoutDisabled(input: {
  currencyMismatch: boolean;
  hasCurrency: boolean;
  hasShippingPolicy: boolean;
  hasItems: boolean;
}): boolean {
  return (
    input.currencyMismatch || !input.hasCurrency || !input.hasShippingPolicy || !input.hasItems
  );
}

export function cartErrorMessageKey(
  code: string | null,
  currencyMismatch: boolean,
): CartErrorMessageKey | null {
  if (!code) return currencyMismatch ? "currencyMismatch" : null;
  switch (code) {
    case "currency_unconfigured":
      return "currencyProfileRequired";
    case "shipping_unconfigured":
      return "shippingPolicyUnavailable";
    case "provider_currency_unsupported":
      return "providerCurrencyUnsupported";
    case "currency_mismatch":
      return "currencyMismatch";
    case "insufficient_stock":
      return "insufficientStock";
    case "not_found":
      return "itemUnavailable";
    case "booking_conflict":
      return "bookingUnavailable";
    case "cart_mutation_failed":
      return "cartMutationFailed";
    default:
      return "addToCartFailed";
  }
}
