export const CHECKOUT_DOMAIN_ERROR_CODES = [
  "currency_unconfigured",
  "currency_mismatch",
  "shipping_unconfigured",
  "provider_currency_unsupported",
  "booking_conflict",
  "cart_changed",
  "checkout_reconciliation_required",
] as const;

export type CheckoutDomainErrorCode = (typeof CHECKOUT_DOMAIN_ERROR_CODES)[number];

export const CHECKOUT_DOMAIN_ERROR_TRANSLATION_KEYS = {
  currency_unconfigured: "currencyProfileRequired",
  currency_mismatch: "currencyMismatch",
  shipping_unconfigured: "shippingUnavailable",
  provider_currency_unsupported: "providerCurrencyUnsupported",
  booking_conflict: "providerCurrencyUnsupported",
  cart_changed: "cartChanged",
  checkout_reconciliation_required: "reconciliationRequired",
} as const satisfies Record<CheckoutDomainErrorCode, string>;
