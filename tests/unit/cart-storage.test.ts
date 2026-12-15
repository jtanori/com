import { afterEach, describe, expect, it, vi } from "vitest";
import { cartInvalidations, discardStoredCart } from "@/providers/cart-storage";
import { toCartSnapshot } from "@/modules/cart/snapshot";

// Previously the display cache parsed select entries, including legacy IDs
// and possibly forged prices. None of them should be restored, even briefly.
describe("drawer storage and invalidations", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("deletes both retired cache versions without reading a line", () => {
    const getItem = vi.fn();
    const removeItem = vi.fn();
    vi.stubGlobal("sessionStorage", { getItem, removeItem });
    discardStoredCart();
    expect(getItem).not.toHaveBeenCalled();
    expect(removeItem.mock.calls).toEqual([
      ["commerce_drawer_cart_v1"],
      ["commerce_drawer_cart_v2"],
    ]);
  });

  it("works with disabled storage or cross-tab messaging", () => {
    vi.stubGlobal("sessionStorage", undefined);
    vi.stubGlobal("BroadcastChannel", undefined);
    expect(discardStoredCart).not.toThrow();
    expect(cartInvalidations(vi.fn())).toBeNull();
  });

  it("shares an invalidation, not a receipt or owner identity", () => {
    const postMessage = vi.fn(),
      close = vi.fn();
    vi.stubGlobal(
      "BroadcastChannel",
      class {
        postMessage = postMessage;
        close = close;
      },
    );
    const channel = cartInvalidations(vi.fn());
    channel?.notify();
    channel?.close();
    expect(postMessage.mock.calls).toEqual([["changed"]]);
    expect(close).toHaveBeenCalledOnce();
  });

  it("preserves signed server deltas and the exact hold number, without internal IDs", () => {
    const receipt = toCartSnapshot({
      id: "private-cart",
      guestSessionId: "private-secret",
      userId: "private-owner",
      revision: 1,
      currency: "MXN",
      itemCount: 1,
      subtotalInCents: 950,
      items: [
        {
          id: "line",
          variantId: "variant",
          productType: "booking",
          isActive: true,
          bookingId: "private-hold",
          bookingNumber: "BK-EXAMPLE",
          quantity: 1,
          productTitle: "Session",
          variantName: "Standard",
          sku: "SESSION",
          availableStock: 2,
          currency: "MXN",
          unitPriceInCents: 1200,
          optionsDeltaInCents: -250,
          totalPriceInCents: 950,
          selectedOptions: [
            {
              optionId: "finish",
              optionName: "Finish",
              valueType: "select",
              valueLabel: "Discounted",
              priceDeltaInCents: -250,
            },
          ],
          selectedOptionRefs: { finish: { valueId: "option-value" } },
        },
      ],
    });
    expect(JSON.stringify(receipt)).not.toContain("private");
    expect(receipt.items).toMatchObject([
      {
        bookingNumber: "BK-EXAMPLE",
        quantity: 1,
        optionsDeltaInCents: -250,
        totalPriceInCents: 950,
        selectedOptions: [{ priceDeltaInCents: -250 }],
      },
    ]);
  });
});
