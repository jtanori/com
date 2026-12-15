/** A deliberately public, fixed error contract for expected domain failures. */
const CONTRACTS = {
  not_found: { status: 404, message: "Resource not found" },
  forbidden: { status: 403, message: "Forbidden" },
  image_cleanup_frozen: {
    status: 503,
    message: "Image cleanup is temporarily paused. The image was not detached.",
  },
  invalid_category: {
    status: 422,
    message: "Select an active category for this product.",
  },
  booking_conflict: {
    status: 409,
    message: "The booking cannot be changed or the selected slot is unavailable.",
  },
  // #292 BOOK-CANCEL AC-02: the refusal is actionable, not a generic conflict.
  booking_payment_pending: {
    status: 409,
    message:
      "This session belongs to an order that is still awaiting payment. Complete or abandon that payment first; if it does not complete, the session is released automatically.",
  },
  currency_unconfigured: {
    status: 409,
    message: "Store currency must be explicitly configured before commerce can continue.",
  },
  currency_mismatch: {
    status: 409,
    message: "Cart items must use the store currency; incompatible amounts cannot be combined.",
  },
  currency_locked: {
    status: 409,
    message: "Store currency is locked and cannot be changed.",
  },
  currency_conflict: {
    status: 409,
    message: "Store currency settings changed. Refresh and try again.",
  },
  checkout_reconciliation_required: {
    status: 409,
    message:
      "This cart overlaps an earlier checkout. Check its status before placing another order.",
  },
  cart_changed: {
    status: 409,
    message: "The cart changed while checkout was being prepared. Review it and try again.",
  },
  shipping_unconfigured: {
    status: 409,
    message: "Shipping prices are not configured for the store currency.",
  },
  provider_currency_unsupported: {
    status: 422,
    message: "The selected payment provider does not support the store currency.",
  },
  money_out_of_range: {
    status: 422,
    message: "The order total is outside the supported money range.",
  },
  payment_snapshot_conflict: {
    status: 409,
    message: "Payment details need reconciliation before checkout can continue.",
  },
  webhook_amount_mismatch: {
    status: 409,
    message: "The payment event does not match the order amount or currency.",
  },
} as const;

export class DomainError extends Error {
  readonly status: number;
  readonly publicMessage: string;
  constructor(
    readonly code: keyof typeof CONTRACTS,
    internalMessage: string,
  ) {
    super(internalMessage);
    this.name = "DomainError";
    this.status = CONTRACTS[code].status;
    this.publicMessage = CONTRACTS[code].message;
  }
}
