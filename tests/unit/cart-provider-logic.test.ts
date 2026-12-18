import { describe, expect, it, vi } from "vitest";
import type { CartResponseSnapshot } from "@/modules/cart/types";
import {
  canFinalizeFromMutationSnapshot,
  needsCookieReadForEmptyShell,
  prepareGuestCartSession,
  releaseUnsentBookingHold,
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

describe("guest cart session preparation", () => {
  const lock = {} as Lock;
  function storage() {
    const values = new Map<string, string>();
    return {
      get length() {
        return values.size;
      },
      key: (index: number) => [...values.keys()][index] ?? null,
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
    };
  }
  function locks(available: boolean) {
    const request = vi.fn(
      async (
        _name: string,
        optionsOrCallback: LockOptions | LockGrantedCallback<unknown>,
        callback?: LockGrantedCallback<unknown>,
      ) => {
        if (typeof optionsOrCallback === "function") return optionsOrCallback(lock);
        return callback?.(available ? lock : null);
      },
    );
    return { request: request as unknown as LockManager["request"], spy: request };
  }

  it("prepares directly when the first cold tab can acquire the lock", async () => {
    const manager = locks(true);
    const prepare = vi.fn(async () => undefined);
    const hasSession = vi.fn(async () => false);
    await prepareGuestCartSession({ prepare, hasSession, locks: manager });
    expect(manager.spy).toHaveBeenCalledWith(
      "commerce_guest_session",
      { ifAvailable: true },
      expect.any(Function),
    );
    expect(prepare).toHaveBeenCalledOnce();
    expect(hasSession).not.toHaveBeenCalled();
  });

  it("rechecks after waiting and does not overwrite a cookie another tab prepared", async () => {
    const manager = locks(false);
    const prepare = vi.fn(async () => undefined);
    const hasSession = vi.fn(async () => true);
    await prepareGuestCartSession({ prepare, hasSession, locks: manager });
    expect(manager.spy).toHaveBeenCalledTimes(2);
    expect(manager.spy).toHaveBeenLastCalledWith("commerce_guest_session", expect.any(Function));
    expect(hasSession).toHaveBeenCalledOnce();
    expect(prepare).not.toHaveBeenCalled();
  });

  it("prepares after waiting when the first tab did not establish a session", async () => {
    const manager = locks(false);
    const prepare = vi.fn(async () => undefined);
    const hasSession = vi.fn(async () => false);
    await prepareGuestCartSession({ prepare, hasSession, locks: manager });
    expect(hasSession).toHaveBeenCalledOnce();
    expect(prepare).toHaveBeenCalledOnce();
  });

  it("checks for an existing session but fails closed when fallback storage is unavailable", async () => {
    const prepare = vi.fn(async () => undefined);
    const hasSession = vi.fn(async () => true);
    await prepareGuestCartSession({ prepare, hasSession });
    expect(prepare).not.toHaveBeenCalled();

    hasSession.mockResolvedValue(false);
    await expect(prepareGuestCartSession({ prepare, hasSession })).rejects.toThrow(
      "cross-tab storage",
    );
    expect(prepare).not.toHaveBeenCalled();

    const brokenStorage = storage();
    brokenStorage.setItem = () => {
      throw new Error("storage disabled");
    };
    await expect(
      prepareGuestCartSession({
        prepare,
        hasSession: async () => false,
        storage: brokenStorage,
      }),
    ).rejects.toThrow("storage disabled");
    expect(prepare).not.toHaveBeenCalled();
  });

  it("serializes cold tabs without Web Locks and rechecks after another tab prepares", async () => {
    const shared = storage();
    let session = false;
    let started!: () => void;
    let finish!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const firstPrepare = vi.fn(async () => {
      started();
      await held;
      session = true;
    });
    const secondPrepare = vi.fn(async () => {
      session = true;
    });
    const hasSession = vi.fn(async () => session);
    const first = prepareGuestCartSession({ prepare: firstPrepare, hasSession, storage: shared });
    await firstStarted;
    const second = prepareGuestCartSession({ prepare: secondPrepare, hasSession, storage: shared });
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    expect(secondPrepare).not.toHaveBeenCalled();
    finish();
    await Promise.all([first, second]);
    expect(firstPrepare).toHaveBeenCalledOnce();
    expect(secondPrepare).not.toHaveBeenCalled();
    expect(shared.length).toBe(0);
  });

  it("elects one winner when two cold tabs enter the fallback at the same time", async () => {
    const shared = storage();
    let session = false;
    let started!: () => void;
    let finish!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const prepare = vi.fn(async () => {
      started();
      await held;
      session = true;
    });
    const hasSession = vi.fn(async () => session);
    const first = prepareGuestCartSession({ prepare, hasSession, storage: shared });
    const second = prepareGuestCartSession({ prepare, hasSession, storage: shared });
    await firstStarted;
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    expect(prepare).toHaveBeenCalledOnce();
    finish();
    await Promise.all([first, second]);
    expect(prepare).toHaveBeenCalledOnce();
    expect(shared.length).toBe(0);
  });

  it("keeps an in-flight ticket when browser timer throttling outlives its normal TTL", async () => {
    let now = Date.now();
    const nowSpy = vi.spyOn(Date, "now").mockImplementation(() => now);
    const shared = storage();
    let started!: () => void;
    let finish!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    let session = false;
    const firstPrepare = vi.fn(async () => {
      started();
      await held;
      session = true;
    });
    const secondPrepare = vi.fn(async () => {
      session = true;
    });
    const first = prepareGuestCartSession({
      prepare: firstPrepare,
      hasSession: async () => session,
      storage: shared,
    });
    let second: Promise<void> | undefined;

    try {
      await firstStarted;
      const key = shared.key(0);
      expect(key).toBeTruthy();
      const activeTicket = JSON.parse(shared.getItem(key!) ?? "null") as {
        expiresAt: number;
      };
      expect(activeTicket.expiresAt).toBe(Number.MAX_SAFE_INTEGER);

      // Advance wall time without running the holder's heartbeat interval.
      now += 60_000;
      const secondHasSession = vi.fn(async () => session);
      second = prepareGuestCartSession({
        prepare: secondPrepare,
        hasSession: secondHasSession,
        storage: shared,
      });
      await new Promise<void>((resolve) => setTimeout(resolve, 60));
      expect(secondHasSession).toHaveBeenCalledOnce();
      expect(secondPrepare).not.toHaveBeenCalled();

      finish();
      await Promise.all([first, second]);
      expect(firstPrepare).toHaveBeenCalledOnce();
      expect(secondPrepare).not.toHaveBeenCalled();
    } finally {
      finish();
      await Promise.allSettled([first, ...(second ? [second] : [])]);
      nowSpy.mockRestore();
    }
  });

  it("does not revive a fallback ticket after the waiter was paused past its lease", async () => {
    vi.useFakeTimers();
    const shared = storage();
    let started!: () => void;
    let finish!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    let session = false;
    const firstPrepare = vi.fn(async () => {
      started();
      await held;
      session = true;
    });
    const secondPrepare = vi.fn(async () => undefined);
    const first = prepareGuestCartSession({
      prepare: firstPrepare,
      hasSession: async () => session,
      storage: shared,
    });
    let second: Promise<void> | undefined;
    let secondSettlement: Promise<"resolved" | "rejected"> | undefined;

    try {
      await firstStarted;
      const secondHasSession = vi.fn(async () => session);
      second = prepareGuestCartSession({
        prepare: secondPrepare,
        hasSession: secondHasSession,
        storage: shared,
      });
      let settled = false;
      secondSettlement = second.then(
        () => {
          settled = true;
          return "resolved" as const;
        },
        () => {
          settled = true;
          return "rejected" as const;
        },
      );
      await Promise.resolve();
      const waitingKey = Array.from({ length: shared.length }, (_, index) => shared.key(index))
        .filter((key): key is string => key !== null)
        .find((key) => {
          const value = JSON.parse(shared.getItem(key) ?? "null") as { expiresAt?: number };
          return value.expiresAt !== Number.MAX_SAFE_INTEGER;
        });
      expect(waitingKey).toBeTruthy();
      const waitingTicket = JSON.parse(shared.getItem(waitingKey!) ?? "null") as Record<
        string,
        unknown
      >;
      shared.setItem(waitingKey!, JSON.stringify({ ...waitingTicket, expiresAt: Date.now() - 1 }));

      await vi.advanceTimersByTimeAsync(25);
      expect(settled).toBe(true);
      await expect(second).rejects.toThrow("ticket expired while waiting");
      expect(secondHasSession).toHaveBeenCalledOnce();
      expect(secondPrepare).not.toHaveBeenCalled();
      expect(shared.length).toBe(1);
    } finally {
      finish();
      await vi.advanceTimersByTimeAsync(25);
      await Promise.allSettled([first, ...(second ? [second] : [])]);
      if (secondSettlement) await secondSettlement;
      vi.useRealTimers();
    }
  });

  it("fails closed when a fallback waiter exceeds its preparation wait deadline", async () => {
    vi.useFakeTimers();
    const shared = storage();
    let started!: () => void;
    let finish!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    let session = false;
    const firstPrepare = vi.fn(async () => {
      started();
      await held;
      session = true;
    });
    const secondPrepare = vi.fn(async () => undefined);
    const first = prepareGuestCartSession({
      prepare: firstPrepare,
      hasSession: async () => session,
      storage: shared,
    });
    let second: Promise<void> | undefined;

    try {
      await firstStarted;
      const secondHasSession = vi.fn(async () => session);
      second = prepareGuestCartSession({
        prepare: secondPrepare,
        hasSession: secondHasSession,
        storage: shared,
      });
      const timedOut = expect(second).rejects.toThrow("Timed out waiting");
      await vi.advanceTimersByTimeAsync(60_000);
      await timedOut;
      expect(secondHasSession).toHaveBeenCalledOnce();
      expect(secondPrepare).not.toHaveBeenCalled();
      expect(shared.length).toBe(1);
    } finally {
      finish();
      await Promise.allSettled([first, ...(second ? [second] : [])]);
      vi.useRealTimers();
    }
  });

  it("releases a failed fallback election without retrying preparation", async () => {
    const shared = storage();
    const prepare = vi.fn(async () => {
      throw new Error("offline");
    });
    await expect(
      prepareGuestCartSession({ prepare, hasSession: async () => false, storage: shared }),
    ).rejects.toThrow("offline");
    expect(prepare).toHaveBeenCalledOnce();
    expect(shared.length).toBe(0);
  });
});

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
    expect(shouldApplyCartSnapshot(current, null, 3, 4)).toBe(false);
    expect(shouldApplyCartSnapshot(current, null, 5, 4)).toBe(true);
  });

  it("never lets request ordering override a newer revision for the same cart", () => {
    const current = snapshot("cart-a", 10);

    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 9), 6, 7)).toBe(false);
    expect(shouldApplyCartSnapshot(current, snapshot("cart-a", 11), 6, 7)).toBe(true);
  });

  it("rechecks an unordered empty shell before it can erase a confirmed cart", () => {
    const current = snapshot("cart-a", 1);
    expect(needsCookieReadForEmptyShell(current, null, null)).toBe(true);
    expect(needsCookieReadForEmptyShell(null, null, null)).toBe(false);
    expect(needsCookieReadForEmptyShell(current, snapshot("cart-a", 1), null)).toBe(false);
    expect(needsCookieReadForEmptyShell(current, null, "cart_sync_failed")).toBe(false);
  });
});

describe("booking hold cleanup before cart add", () => {
  it("releases only a supplied hold and handoff and does not retry failed cleanup", async () => {
    const release = vi.fn(async () => undefined);
    await releaseUnsentBookingHold({ variantId: "variant", release });
    await releaseUnsentBookingHold({ bookingNumber: "hold", variantId: "variant", release });
    await releaseUnsentBookingHold({ bookingHandoff: "version", variantId: "variant", release });
    expect(release).not.toHaveBeenCalled();
    const input = {
      bookingNumber: "hold",
      bookingHandoff: "version",
      variantId: "variant",
      release,
    };
    await releaseUnsentBookingHold(input);
    expect(release).toHaveBeenCalledExactlyOnceWith("hold", "variant", "version");
    release.mockRejectedValueOnce(new Error("offline"));
    await expect(releaseUnsentBookingHold(input)).resolves.toBeUndefined();
    expect(release).toHaveBeenCalledTimes(2);
  });
});
