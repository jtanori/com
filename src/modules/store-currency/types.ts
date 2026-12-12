import { z } from "zod";

/** Enabled store currencies for this release; keep the list centralized for later extension. */
export const StoreCurrencySchema = z.enum(["USD", "MXN"]);
export type StoreCurrency = z.infer<typeof StoreCurrencySchema>;

export const ShippingPolicySchema = z.object({
  freeThresholdInCents: z.number().int().min(0).max(2_147_483_647),
  standardInCents: z.number().int().min(0).max(2_147_483_647),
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
});
export type StoreCurrencyProfileInput = z.input<typeof StoreCurrencyProfileInputSchema>;
