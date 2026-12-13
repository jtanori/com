import { describe, expect, it } from "vitest";
import { freeShippingProgress, shippingForSubtotal, type ShippingPolicy } from "@/config/policy";

const usdPolicy: ShippingPolicy = { freeThresholdInCents: 10_000, standardInCents: 500 };
const mxnPolicy: ShippingPolicy = { freeThresholdInCents: 100_000, standardInCents: 5_000 };

describe("currency-specific store shipping policy", () => {
  it.each([
    ["USD", usdPolicy],
    ["MXN", mxnPolicy],
  ] as const)(
    "charges the configured %s policy without converting its amounts",
    (_currency, policy) => {
      expect(shippingForSubtotal(policy.freeThresholdInCents - 1, policy)).toBe(
        policy.standardInCents,
      );
      expect(shippingForSubtotal(policy.freeThresholdInCents, policy)).toBe(0);
      expect(shippingForSubtotal(policy.freeThresholdInCents + 1, policy)).toBe(0);
    },
  );

  it("does not let negative or non-finite input produce a negative charge", () => {
    expect(shippingForSubtotal(-1, usdPolicy)).toBe(usdPolicy.standardInCents);
    expect(shippingForSubtotal(Number.NaN, usdPolicy)).toBe(usdPolicy.standardInCents);
  });

  it.each([
    { standardInCents: 0, freeThresholdInCents: 13_457 },
    { standardInCents: 875, freeThresholdInCents: 0 },
  ])("does not advertise a minimum when the configured charge is always zero: %j", (policy) => {
    for (const subtotal of [0, 1, 13_456, 13_457]) {
      expect(shippingForSubtotal(subtotal, policy)).toBe(0);
      expect(freeShippingProgress(subtotal, policy)).toEqual({
        thresholdInCents: 0,
        amountLeftInCents: 0,
        percent: 100,
      });
    }
  });

  it("uses the supplied currency policy for progress and shows nothing when policy is unset", () => {
    const empty = freeShippingProgress(0, usdPolicy);
    expect(empty).toEqual({
      thresholdInCents: usdPolicy.freeThresholdInCents,
      amountLeftInCents: usdPolicy.freeThresholdInCents,
      percent: 0,
    });

    const half = freeShippingProgress(mxnPolicy.freeThresholdInCents / 2, mxnPolicy);
    expect(half).toEqual({
      thresholdInCents: mxnPolicy.freeThresholdInCents,
      amountLeftInCents: mxnPolicy.freeThresholdInCents / 2,
      percent: 50,
    });

    expect(freeShippingProgress(0, null)).toBeNull();
  });
});
