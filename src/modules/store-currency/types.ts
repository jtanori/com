import { z } from "zod";

/** Enabled store currencies for this release; keep the list centralized for later extension. */
export const StoreCurrencySchema = z.enum(["USD", "MXN"]);
export type StoreCurrency = z.infer<typeof StoreCurrencySchema>;

const MAX_POSTGRES_MONEY = 2_147_483_647;

export const ShippingPolicySchema = z
  .object({
    freeThresholdInCents: z.number().int().min(0).max(MAX_POSTGRES_MONEY),
    standardInCents: z.number().int().min(0).max(MAX_POSTGRES_MONEY),
  })
  .superRefine((policy, ctx) => {
    // The largest subtotal that still incurs standard shipping is one cent
    // below the threshold. Reject policies whose subtotal + shipping alone
    // cannot fit the order's PostgreSQL integer total. Checkout separately
    // validates tax-inclusive totals before it reserves stock.
    const largestShippedSubtotal = Math.max(0, policy.freeThresholdInCents - 1);
    if (largestShippedSubtotal + policy.standardInCents > MAX_POSTGRES_MONEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["standardInCents"],
        message:
          "The maximum below-threshold subtotal plus standard shipping exceeds the order limit.",
      });
    }
  });
export type ShippingPolicy = z.infer<typeof ShippingPolicySchema>;
export type ShippingPolicies = Partial<Record<StoreCurrency, ShippingPolicy>>;

export const DEFAULT_NEW_STORE_CURRENCY: StoreCurrency = "MXN";

/** Existing fixed values remain explicitly attached to USD only. */
export const LEGACY_USD_SHIPPING_POLICY: ShippingPolicy = {
  freeThresholdInCents: 10_000,
  standardInCents: 500,
};

export const StoreCurrencyProfileInputSchema = z.object({
  currency: StoreCurrencySchema.optional(),
  expectedRevision: z.number().int().positive(),
  shippingPolicies: z.partialRecord(StoreCurrencySchema, ShippingPolicySchema).optional(),
  clearShippingPolicies: z.array(StoreCurrencySchema).optional().default([]),
  /** Owner attestation: existing prices have been reviewed, not converted. */
  confirmExistingPrices: z.boolean().optional().default(false),
  /** Explicitly authorize a currency change even though the store is already live. */
  confirmPostLiveCurrencyChange: z.boolean().optional().default(false),
});
export type StoreCurrencyProfileInput = z.input<typeof StoreCurrencyProfileInputSchema>;
