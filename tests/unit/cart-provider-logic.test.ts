import { describe, expect, it } from "vitest";
import type { CartResponseSnapshot } from "@/modules/cart/types";
import {
  canFinalizeFromMutationSnapshot,
  shouldApplyCartSnapshot,
} from "@/providers/cart-provider-logic";

function snapshot(cartId: string, revision: number): CartResponseSnapshot {
  return {
    cartId,
    userId: null,
    revision,
    currency: "USD",
    itemCount: 0,
    subtotalInCents: 0,
    items: [],
  };
}

describe("authoritative cart snapshot ordering", () => {
  it("uses mutation snapshots only for accepted writes without an external change", () => {
    expect(
      canFinalizeFromMutationSnapshot({
        outcome: "accepted",
        hasSnapshot: true,
        externalChange: false,
      }),
    ).toBe(true);
    expect(
      canFinalizeFromMutationSnapshot({
        outcome: "uncertain",
        hasSnapshot: true,
        externalChange: false,
      }),
    ).toBe(false);
    expect(
      canFinalizeFromMutationSnapshot({
        outcome: "rejected",
        hasSnapshot: false,
        externalChange: false,
      }),
    ).toBe(false);
    expect(
      canFinalizeFromMutationSnapshot({
        outcome: "accepted",
        hasSnapshot: true,
        externalChange: true,
      }),
    ).toBe(false);
  });

  it("rejects lower revisions for the same cart and accepts equal or newer revisions", () => {
    const current = snapshot("cart-a", 8);

    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 7))).toBe(false);
    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 8))).toBe(true);
    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 9))).toBe(true);
  });

  it("rejects a late response from an older refresh when it would switch cart identity", () => {
    const current = snapshot("cart-b", 1);

    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 30), 3, 4)).toBe(false);
    expect(shouldApplyCartSnapshot(current, snapshot("cart-c", 0), 5, 4)).toBe(true);
  });

  it("never lets request ordering override a newer revision for the same cart", () => {
    const current = snapshot("cart-a", 10);

    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 9), 6, 7)).toBe(false);
    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 11), 6, 7)).toBe(true);
  });
});
