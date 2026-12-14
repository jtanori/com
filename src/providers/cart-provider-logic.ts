import type { CartResponseSnapshot } from "@/modules/cart/types";

/**
 * Reject stale server replies before they can replace the last confirmed cart.
 * Revisions order snapshots for one cart; request sequence orders concurrent
 * refreshes when a guest cart has been replaced by a different cart id.
 */
export function canFinalizeFromMutationSnapshot(input: {
  outcome: "accepted" | "rejected" | "uncertain" | null;
  hasSnapshot: boolean;
  externalChange: boolean;
}): boolean {
  return input.outcome === "accepted" && input.hasSnapshot && !input.externalChange;
}

export function shouldApplyCartSnapshot(
  current: CartResponseSnapshot | null,
  incoming: CartResponseSnapshot | null,
  requestSequence?: number,
  lastAppliedRefreshSequence = 0,
): boolean {
  if (incoming && current?.cartId === incoming.cartId && incoming.revision < current.revision) {
    return false;
  }

  if (
    requestSequence !== undefined &&
    requestSequence < lastAppliedRefreshSequence &&
    current?.cartId !== incoming?.cartId
  ) {
    return false;
  }

  return true;
}
