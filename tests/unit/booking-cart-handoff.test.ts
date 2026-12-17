import { afterEach, describe, expect, it, vi } from "vitest";
import { issueBookingCartHandoff, matchesBookingCartHandoff } from "@/modules/booking/cart-handoff";

const owner = {
  userId: "11111111-1111-4111-8111-111111111111",
  variantId: "22222222-2222-4222-8222-222222222222",
};
const booking = {
  id: "33333333-3333-4333-8333-333333333333",
  bookingNumber: "BK-20261216-ABC123",
  updatedAt: new Date("2026-12-16T00:00:00.000Z"),
  scheduledStartAt: new Date("2026-12-20T13:00:00.000Z"),
  scheduledEndAt: new Date("2026-12-20T13:30:00.000Z"),
  collaboratorId: "44444444-4444-4444-8444-444444444444",
  cartItemId: null,
  status: "pending",
};

afterEach(() => vi.unstubAllEnvs());

describe("booking cart handoff", () => {
  it("issues an opaque, deterministic token for the original reservation", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "unit-handoff-secret");
    const handoff = issueBookingCartHandoff(booking, owner);
    expect(handoff).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(handoff).not.toContain(booking.bookingNumber);
    expect(handoff).toBe(issueBookingCartHandoff(booking, owner));
    expect(matchesBookingCartHandoff(handoff, booking, owner)).toBe(true);
    expect(
      matchesBookingCartHandoff(handoff, booking, {
        userId: owner.userId.toUpperCase(),
        variantId: owner.variantId.toUpperCase(),
      }),
    ).toBe(true);
  });

  it("rejects a different owner, variant, identity, schedule, collaborator or custody", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "unit-handoff-secret");
    const handoff = issueBookingCartHandoff(booking, owner);
    expect(matchesBookingCartHandoff(handoff, booking, { ...owner, userId: "other" })).toBe(false);
    expect(matchesBookingCartHandoff(handoff, booking, { ...owner, variantId: "other" })).toBe(
      false,
    );
    for (const changed of [
      { id: "other" },
      { bookingNumber: "other" },
      { updatedAt: new Date(booking.updatedAt.getTime() + 1) },
      { scheduledStartAt: new Date(booking.scheduledStartAt.getTime() + 1) },
      { scheduledEndAt: new Date(booking.scheduledEndAt.getTime() + 1) },
      { collaboratorId: "other" },
      { cartItemId: "line" },
      { status: "confirmed" },
    ]) {
      expect(matchesBookingCartHandoff(handoff, { ...booking, ...changed }, owner)).toBe(false);
    }
  });

  it("rejects malformed or altered values and a rotated signing key", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "unit-handoff-secret");
    const handoff = issueBookingCartHandoff(booking, owner);
    for (const invalid of ["", "invalid", "!".repeat(43), "A".repeat(42), "A".repeat(44)]) {
      expect(matchesBookingCartHandoff(invalid, booking, owner)).toBe(false);
    }
    const altered = `${handoff[0] === "A" ? "B" : "A"}${handoff.slice(1)}`;
    expect(matchesBookingCartHandoff(altered, booking, owner)).toBe(false);
    vi.stubEnv("BETTER_AUTH_SECRET", "rotated-unit-handoff-secret");
    expect(matchesBookingCartHandoff(handoff, booking, owner)).toBe(false);
  });

  it("fails closed in production if the authentication signing key is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BETTER_AUTH_SECRET", "");
    expect(() => issueBookingCartHandoff(booking, owner)).toThrow(/BETTER_AUTH_SECRET/);
  });
});
