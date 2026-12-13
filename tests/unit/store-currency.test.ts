import { describe, expect, it } from "vitest";
import {
  configuredShippingPolicy,
  normalizeShippingPolicies,
} from "@/modules/store-currency/service";
import {
  ShippingPolicySchema,
  StoreCurrencyProfileInputSchema,
} from "@/modules/store-currency/types";

const usdPolicy = { freeThresholdInCents: 10_000, standardInCents: 500 };
const mxnPolicy = { freeThresholdInCents: 100_000, standardInCents: 5_000 };

describe("store currency profile input", () => {
  it("requires explicit price review and post-live authorization flags", () => {
    const defaults = StoreCurrencyProfileInputSchema.parse({ expectedRevision: 1 });
    expect(defaults.confirmExistingPrices).toBe(false);
    expect(defaults.confirmPostLiveCurrencyChange).toBe(false);

    const confirmed = StoreCurrencyProfileInputSchema.parse({
      expectedRevision: 1,
      confirmExistingPrices: true,
      confirmPostLiveCurrencyChange: true,
    });
    expect(confirmed.confirmExistingPrices).toBe(true);
    expect(confirmed.confirmPostLiveCurrencyChange).toBe(true);
  });
});

describe("store currency shipping policies", () => {
  it("normalizes only valid USD and MXN policies", () => {
    expect(
      normalizeShippingPolicies({
        USD: usdPolicy,
        MXN: mxnPolicy,
        EUR: { freeThresholdInCents: 1, standardInCents: 1 },
        CAD: { freeThresholdInCents: -1, standardInCents: 1 },
      }),
    ).toEqual({ USD: usdPolicy, MXN: mxnPolicy });
  });

  it("rejects shipping policies whose largest charged subtotal overflows an order", () => {
    expect(
      ShippingPolicySchema.safeParse({
        freeThresholdInCents: 2,
        standardInCents: 2_147_483_647,
      }).success,
    ).toBe(false);
    expect(ShippingPolicySchema.safeParse(usdPolicy).success).toBe(true);
    // A zero threshold always makes shipping free, so the configured flat fee
    // cannot contribute to an order total in that policy.
    expect(
      ShippingPolicySchema.safeParse({
        freeThresholdInCents: 0,
        standardInCents: 2_147_483_647,
      }).success,
    ).toBe(true);
  });

  it("never borrows another currency's shipping policy", () => {
    const usdOnlyProfile = { shippingPolicies: { USD: usdPolicy } };
    const mxnOnlyProfile = { shippingPolicies: { MXN: mxnPolicy } };

    expect(configuredShippingPolicy(usdOnlyProfile, "USD")).toEqual(usdPolicy);
    expect(configuredShippingPolicy(usdOnlyProfile, "MXN")).toBeNull();
    expect(configuredShippingPolicy(mxnOnlyProfile, "MXN")).toEqual(mxnPolicy);
    expect(configuredShippingPolicy(mxnOnlyProfile, "USD")).toBeNull();
    expect(configuredShippingPolicy(usdOnlyProfile, null)).toBeNull();
  });
});
