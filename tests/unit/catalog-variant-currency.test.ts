import { describe, expect, it } from "vitest";
import { isVariantCurrencyWriteAllowed } from "@/modules/catalog/variant-currency";

describe("catalog variant currency write policy", () => {
  const base = {
    storeCurrency: "MXN" as const,
    targetPriceInCents: 1500,
    targetIsActive: false,
    storedVariant: { currency: "EUR", priceInCents: 1500 },
  };

  it("preserves an unchanged inactive historical denomination", () => {
    expect(isVariantCurrencyWriteAllowed({ ...base, targetCurrency: "EUR" })).toBe(true);
  });

  it.each([
    ["relabeling to the store currency", { targetCurrency: "MXN" }],
    ["repricing the historical variant", { targetCurrency: "EUR", targetPriceInCents: 1600 }],
    ["reactivating the historical variant", { targetCurrency: "EUR", targetIsActive: true }],
    ["using an unknown currency", { targetCurrency: "GBP" }],
  ])("rejects %s", (_label, change) => {
    expect(isVariantCurrencyWriteAllowed({ ...base, ...change })).toBe(false);
  });

  it("requires the configured currency for new and current-currency variants", () => {
    expect(
      isVariantCurrencyWriteAllowed({
        storeCurrency: "MXN",
        targetCurrency: "USD",
        targetPriceInCents: 1500,
        targetIsActive: true,
      }),
    ).toBe(false);
    expect(
      isVariantCurrencyWriteAllowed({
        storeCurrency: "MXN",
        targetCurrency: "MXN",
        targetPriceInCents: 1500,
        targetIsActive: true,
      }),
    ).toBe(true);
    expect(
      isVariantCurrencyWriteAllowed({
        storeCurrency: "MXN",
        targetCurrency: "EUR",
        targetPriceInCents: 1500,
        targetIsActive: true,
      }),
    ).toBe(false);
    expect(
      isVariantCurrencyWriteAllowed({
        storeCurrency: "MXN",
        targetCurrency: "MXN",
        targetPriceInCents: 1500,
        targetIsActive: true,
        storedVariant: { currency: "MXN", priceInCents: 1200 },
      }),
    ).toBe(true);
  });
});
