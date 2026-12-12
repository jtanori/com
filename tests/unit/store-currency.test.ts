import { describe, expect, it } from "vitest";
import {
  configuredShippingPolicy,
  normalizeShippingPolicies,
} from "@/modules/store-currency/service";

const usdPolicy = { freeThresholdInCents: 10_000, standardInCents: 500 };
const mxnPolicy = { freeThresholdInCents: 100_000, standardInCents: 5_000 };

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
