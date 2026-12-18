import type { CartResponseSnapshot } from "@/modules/cart/types";

const GUEST_SESSION_LOCK = "commerce_guest_session";
const PREPARATION_PREFIX = "commerce_guest_session_preparation_v1:";
const PREPARATION_TTL_MS = 30_000;
const PREPARATION_WAIT_TIMEOUT_MS = 60_000;
const ACTIVE_PREPARATION_EXPIRY = Number.MAX_SAFE_INTEGER;
const PREPARATION_POLL_MS = 25;

type PreparationStorage = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;
type PreparationTicket = { owner: string; choosing: boolean; ticket: number; expiresAt: number };

function browserPreparationStorage(): PreparationStorage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

function preparationOwner(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function readPreparationTickets(storage: PreparationStorage): PreparationTicket[] {
  const entries: PreparationTicket[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key?.startsWith(PREPARATION_PREFIX)) continue;
    const raw = storage.getItem(key);
    if (!raw) continue;
    try {
      const value = JSON.parse(raw) as Partial<PreparationTicket>;
      if (
        typeof value.owner === "string" &&
        typeof value.choosing === "boolean" &&
        Number.isSafeInteger(value.ticket) &&
        typeof value.expiresAt === "number" &&
        value.expiresAt > Date.now()
      ) {
        entries.push(value as PreparationTicket);
      }
    } catch {
      // Unrelated/corrupt coordination data is never cart identity.
    }
  }
  return entries;
}

function writePreparationTicket(
  storage: PreparationStorage,
  key: string,
  ticket: PreparationTicket,
) {
  storage.setItem(key, JSON.stringify(ticket));
}

function releasePreparationTicket(storage: PreparationStorage, key: string, owner: string) {
  try {
    const raw = storage.getItem(key);
    if (raw && (JSON.parse(raw) as Partial<PreparationTicket>).owner === owner) {
      storage.removeItem(key);
    }
  } catch {
    // A disabled/cleared storage area must not hide the original mutation result.
  }
}

/**
 * Web Locks are preferred. Where unavailable, a localStorage bakery election
 * serializes preparation across tabs without storing the HTTP-only cookie value.
 * Per-tab records plus a choosing flag and ordered tickets avoid a read/write
 * race on one shared lease. Waiting tickets expire if a tab disappears; a waiter
 * whose ticket expires while paused fails closed instead of reviving it, and all
 * waiters give up after a bounded wait. After a holder starts the cookie-setting
 * action, its ticket becomes non-expiring until that response settles so a
 * throttled heartbeat cannot admit a competing tab. If storage is unavailable,
 * callers may use an existing cookie but must fail closed before creating a new one.
 */
async function withFallbackPreparationLock(
  storage: PreparationStorage | undefined,
  action: () => Promise<void>,
): Promise<void> {
  if (!storage) {
    throw new Error("Cannot safely prepare a guest session without cross-tab storage.");
  }
  const owner = preparationOwner();
  const key = `${PREPARATION_PREFIX}${owner}`;
  let record: PreparationTicket = {
    owner,
    choosing: true,
    ticket: 0,
    expiresAt: Date.now() + PREPARATION_TTL_MS,
  };
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let actionStarted = false;
  const onPageHide = () => {
    if (!actionStarted) releasePreparationTicket(storage, key, owner);
  };
  if (typeof window !== "undefined")
    window.addEventListener("pagehide", onPageHide, { once: true });
  try {
    writePreparationTicket(storage, key, record);
    const tickets = readPreparationTickets(storage);
    record = {
      ...record,
      choosing: false,
      ticket: Math.max(0, ...tickets.map((entry) => entry.ticket)) + 1,
      expiresAt: Date.now() + PREPARATION_TTL_MS,
    };
    writePreparationTicket(storage, key, record);
  } catch (error) {
    if (typeof window !== "undefined") window.removeEventListener("pagehide", onPageHide);
    releasePreparationTicket(storage, key, owner);
    throw error;
  }

  heartbeat = setInterval(() => {
    try {
      const current = storage.getItem(key);
      const currentRecord = current ? (JSON.parse(current) as Partial<PreparationTicket>) : null;
      if (
        currentRecord?.owner === owner &&
        typeof currentRecord.expiresAt === "number" &&
        currentRecord.expiresAt > Date.now()
      ) {
        record = {
          ...record,
          expiresAt: actionStarted ? ACTIVE_PREPARATION_EXPIRY : Date.now() + PREPARATION_TTL_MS,
        };
        writePreparationTicket(storage, key, record);
      }
    } catch {
      // Storage failure must not retry or replace a preparation already in flight.
    }
  }, PREPARATION_TTL_MS / 3);

  try {
    const waitDeadline = Date.now() + PREPARATION_WAIT_TIMEOUT_MS;
    for (;;) {
      const tickets = readPreparationTickets(storage);
      const currentTicket = tickets.find((entry) => entry.owner === owner);
      if (!currentTicket) {
        throw new Error("Guest session preparation ticket expired while waiting.");
      }
      record = currentTicket;
      const others = tickets.filter((entry) => entry.owner !== owner);
      const blocked = others.some(
        (entry) =>
          entry.choosing ||
          (entry.ticket > 0 &&
            (entry.ticket < record.ticket ||
              (entry.ticket === record.ticket && entry.owner < owner))),
      );
      if (!blocked) break;
      const remaining = waitDeadline - Date.now();
      if (remaining <= 0) {
        throw new Error("Timed out waiting for another tab to prepare a guest session.");
      }
      await new Promise<void>((resolve) =>
        setTimeout(resolve, Math.min(PREPARATION_POLL_MS, remaining)),
      );
    }

    const current = storage.getItem(key);
    const currentRecord = current ? (JSON.parse(current) as Partial<PreparationTicket>) : null;
    if (
      currentRecord?.owner !== owner ||
      currentRecord.choosing !== false ||
      currentRecord.ticket !== record.ticket ||
      typeof currentRecord.expiresAt !== "number" ||
      currentRecord.expiresAt <= Date.now()
    ) {
      throw new Error("Guest session preparation ticket expired before use.");
    }
    record = { ...record, expiresAt: ACTIVE_PREPARATION_EXPIRY };
    writePreparationTicket(storage, key, record);
    actionStarted = true;
    await action();
  } finally {
    clearInterval(heartbeat);
    if (typeof window !== "undefined") window.removeEventListener("pagehide", onPageHide);
    releasePreparationTicket(storage, key, owner);
  }
}

/** The first cold tab prepares directly. A tab that had to wait checks whether
 * that preparation installed a cookie before issuing another preparation.
 * The HTTP-only cookie value itself is never read or stored by the browser. */
export async function prepareGuestCartSession(input: {
  prepare: () => Promise<void>;
  hasSession: () => Promise<boolean>;
  locks?: Pick<LockManager, "request">;
  storage?: PreparationStorage;
}): Promise<void> {
  const { prepare, hasSession, locks } = input;
  if (!locks) {
    if (await hasSession()) return;
    const storage = input.storage ?? browserPreparationStorage();
    await withFallbackPreparationLock(storage, async () => {
      if (await hasSession()) return;
      await prepare();
    });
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
