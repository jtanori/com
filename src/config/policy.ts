/**
 * Store policy — server-authoritative values that affect money, availability,
 * or customer promises. This is not a theme token and must never be writable by
 * a client request.
 */
export interface ShippingPolicy {
  /** Subtotal at or above which standard shipping is free. */
  freeThresholdInCents: number;
  /** Flat standard shipping charged below the threshold. */
  standardInCents: number;
}

export interface StorePolicy {
  returns: {
    windowDays: number;
  };
  inventory: {
    lowStockThreshold: number;
  };
  payments: {
    supportedBadges: string[];
  };
}

export const storePolicy: StorePolicy = {
  returns: {
    windowDays: 30,
  },
  inventory: {
    lowStockThreshold: 5,
  },
  payments: {
    supportedBadges: ["Visa", "Mastercard", "Stripe", "Conekta", "OXXO"],
  },
};

/** The one shipping calculation used by checkout and order totals. */
export function shippingForSubtotal(
  subtotalInCents: number,
  policy: ShippingPolicy,
): number {
  const subtotal = Number.isFinite(subtotalInCents) ? Math.max(0, Math.trunc(subtotalInCents)) : 0;
  if (subtotal >= policy.freeThresholdInCents) return 0;
  return policy.standardInCents;
}

/** Display-only progress used by the cart drawer and promo copy. */
export function freeShippingProgress(
  subtotalInCents: number,
  policy: ShippingPolicy | null | undefined,
): {
  thresholdInCents: number;
  amountLeftInCents: number;
  percent: number;
} | null {
  // `null` means this currency has no reviewed shipping policy. Do not display
  // a threshold expressed in another denomination.
  if (!policy) return null;
  const threshold = policy.freeThresholdInCents;
  // A nonzero threshold is immaterial when the standard fee is zero.
  if (shippingForSubtotal(0, policy) === 0) {
    return { thresholdInCents: 0, amountLeftInCents: 0, percent: 100 };
  }
  const subtotal = Number.isFinite(subtotalInCents) ? Math.max(0, subtotalInCents) : 0;
  return {
    thresholdInCents: threshold,
    amountLeftInCents: Math.max(threshold - subtotal, 0),
    percent: Math.min((subtotal / threshold) * 100, 100),
  };
}
