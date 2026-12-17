import type { CartResponseSnapshot } from "@/modules/cart/types";

const GUEST_SESSION_LOCK = "commerce_guest_session";

/** The first cold tab prepares directly. A tab that had to wait checks whether
 * that preparation installed a cookie before issuing another preparation.
 * The HTTP-only cookie value itself is never read or stored by the browser. */
export async function prepareGuestCartSession(input: {
  prepare: () => Promise<void>;
  hasSession: () => Promise<boolean>;
  locks?: Pick<LockManager, "request">;
}): Promise<void> {
  const { prepare, hasSession, locks } = input;
  if (!locks) {
    if (await hasSession()) return;
    await prepare();
    return;
  }

  const immediate = await locks.request(GUEST_SESSION_LOCK, { ifAvailable: true }, async (lock) => {
    if (!lock) return false;
    await prepare();
    return true;
  });
  if (immediate) return;

  await locks.request(GUEST_SESSION_LOCK, async () => {
    if (await hasSession()) return;
    await prepare();
  });
}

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

/** An empty shell has no cart identity or revision to order against a local
 * confirmation. Re-read the cookie instead of letting that shell erase it. */
export function needsCookieReadForEmptyShell(
  current: CartResponseSnapshot | null,
  incoming: CartResponseSnapshot | null,
  error: string | null,
): boolean {
  return current !== null && incoming === null && error === null;
}

/** Called only when the caller knows the booking-aware add was never sent. */
export async function releaseUnsentBookingHold(input: {
  bookingNumber?: string;
  bookingHandoff?: string;
  variantId: string;
  release: (bookingNumber: string, variantId: string, bookingHandoff: string) => Promise<unknown>;
}): Promise<void> {
  if (!input.bookingNumber || !input.bookingHandoff) return;
  try {
    await input.release(input.bookingNumber, input.variantId, input.bookingHandoff);
  } catch {
    // Cleanup is best effort; a failed or ambiguous add must never be retried
    // here, and the caller still reports its original definite failure.
  }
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
