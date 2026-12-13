import { describe, expect, it } from "vitest";
import { parseStoredCartItems } from "@/providers/cart-storage";

describe("cart drawer storage", () => {
  it("discards legacy entries without an explicit currency instead of relabelling them", () => {
    const legacy = {
      id: "legacy-line",
      variantId: "variant-1",
      title: "Legacy product",
      variantName: "Standard",
      sku: "LEGACY-1",
      unitPriceInCents: 1200,
      quantity: 1,
    };
    const current = {
      ...legacy,
      id: "current-line",
      currency: "MXN",
      optionSummaries: [],
      optionsDeltaInCents: 0,
    };

    expect(parseStoredCartItems(JSON.stringify([legacy, current]))).toEqual([current]);
  });

  it("discards malformed storage and unknown currencies", () => {
    expect(parseStoredCartItems("not-json")).toEqual([]);
    expect(
      parseStoredCartItems(
        JSON.stringify([{ id: "unknown", variantId: "v", currency: "EUR" }, null]),
      ),
    ).toEqual([]);
  });
});
