export type CartErrorMessageKey =
  | "currencyProfileRequired"
  | "shippingPolicyUnavailable"
  | "providerCurrencyUnsupported"
  | "currencyMismatch"
  | "insufficientStock"
  | "itemUnavailable"
  | "bookingUnavailable"
  | "outcomeUnknown"
  | "syncFailed"
  | "variantInactive"
  | "bookingReleased"
  | "bookingReleaseUnknown"
  | "bookingSignIn"
  | "cartMutationFailed"
  | "cartMutationUncertain"
  | "cartSyncFailed"
  | "addToCartFailed";

/** Eligibility belongs to the existing cart, not to the most recent add attempt. */
export function isCartCheckoutDisabled(input: {
  currencyMismatch: boolean;
  hasCurrency: boolean;
  hasShippingPolicy: boolean;
  hasItems: boolean;
  isSynchronized?: boolean;
  hasInactiveItems?: boolean;
  replay?: boolean;
}): boolean {
  if (input.currencyMismatch || !input.hasCurrency || !input.hasItems) return true;
  // A surface that cannot confirm its snapshot blocks checkout outright.
  if (input.isSynchronized === false) return true;
  // Only a new order requires today's policy and active selections. The
  // checkout service still verifies the buyer and saved attempt on submit.
  return !input.replay && (!input.hasShippingPolicy || Boolean(input.hasInactiveItems));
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
    case "cart_outcome_unknown":
      return "outcomeUnknown";
    case "variant_inactive":
      return "variantInactive";
    case "booking_hold_released":
      return "bookingReleased";
    case "booking_cart_add_failed":
      return "bookingReleaseUnknown";
    case "forbidden":
      return "bookingSignIn";
    case "validation_error":
    case "cart_mutation_failed":
      return "cartMutationFailed";
    case "cart_mutation_uncertain":
      return "cartMutationUncertain";
    case "cart_sync_failed":
      return "cartSyncFailed";
    case "add_to_cart_failed":
      return "addToCartFailed";
    default:
      return "cartMutationFailed";
  }
}
