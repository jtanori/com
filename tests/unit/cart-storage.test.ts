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

  it("restores signed customization deltas as server-resolved display state", () => {
    const item = {
      id: "customized-line",
      variantId: "variant-2",
      title: "Custom product",
      variantName: "Standard",
      sku: "CUSTOM-2",
      unitPriceInCents: 1200,
      quantity: 1,
      currency: "USD",
      optionsDeltaInCents: -250,
      optionSummaries: [{ name: "Finish", label: "Discounted", priceDeltaInCents: -250 }],
      bookingNumber: "BK-20261212-ABC123",
    };

    expect(parseStoredCartItems(JSON.stringify([item]))).toEqual([item]);
  });

  it("rejects a booking cart line whose stored quantity is not exactly one", () => {
    const booking = {
      id: "booking-line",
      variantId: "variant-booking",
      title: "Consultation",
      variantName: "Standard",
      sku: "BOOKING-1",
      unitPriceInCents: 5000,
      quantity: 2,
      currency: "USD",
      bookingNumber: "BK-20261212-ABC123",
    };
    expect(parseStoredCartItems(JSON.stringify([booking]))).toEqual([]);
  });

  it("discards malformed storage and unsupported currencies without dropping valid lines", () => {
    const supported = {
      id: "supported-line",
      variantId: "variant-supported",
      title: "Supported product",
      variantName: "Standard",
      sku: "SUPPORTED-1",
      unitPriceInCents: 1200,
      quantity: 1,
      currency: "MXN",
      selectedOptions: {},
      optionSummaries: [],
      optionsDeltaInCents: 0,
    };
    const unsupported = { ...supported, currency: "EUR" };

    expect(parseStoredCartItems("not-json")).toEqual([]);
    expect(parseStoredCartItems(JSON.stringify([supported, unsupported, null]))).toEqual([
      supported,
    ]);
  });
});
