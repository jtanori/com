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

  it("checks before preparing without Web Locks and never retries a failed preparation", async () => {
    const prepare = vi.fn(async () => undefined);
    const hasSession = vi.fn(async () => true);
    await prepareGuestCartSession({ prepare, hasSession });
    expect(prepare).not.toHaveBeenCalled();
    hasSession.mockResolvedValue(false);
    prepare.mockRejectedValueOnce(new Error("offline"));
    await expect(prepareGuestCartSession({ prepare, hasSession })).rejects.toThrow("offline");
    expect(prepare).toHaveBeenCalledOnce();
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
