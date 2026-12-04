import { describe, it, expect } from "vitest";
import { validateBookingStatusTransition } from "../../src/modules/booking/state-machine";

describe("Booking State Machine", () => {
  it("permits customer cancellation prior to 24h cutoff", () => {
    const scheduled = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h in future
    const res = validateBookingStatusTransition("confirmed", "cancelled", {
      role: "customer",
      scheduledStartAt: scheduled,
    });
    expect(res.allowed).toBe(true);
  });

  it("denies customer cancellation within 24h of start", () => {
    const scheduled = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12h in future
    const res = validateBookingStatusTransition("confirmed", "cancelled", {
      role: "customer",
      scheduledStartAt: scheduled,
    });
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("24 hours");
  });

  it("permits collaborator no-show only after 10-minute grace period", () => {
    const pastStart = new Date(Date.now() - 15 * 60 * 1000); // 15 mins ago
    const res = validateBookingStatusTransition("confirmed", "no_show", {
      role: "collaborator",
      scheduledStartAt: pastStart,
    });
    expect(res.allowed).toBe(true);
  });
});

// ISS-124: owner is staff — unrestricted transition authority, like admin.
describe("Booking State Machine — owner role (ISS-124)", () => {
  const pastStart = new Date(Date.now() - 60 * 60 * 1000);

  it("permits owner to complete a confirmed session", () => {
    const res = validateBookingStatusTransition("confirmed", "completed", {
      role: "owner",
      scheduledStartAt: pastStart,
    });
    expect(res.allowed).toBe(true);
  });

  it("permits owner to cancel a completed session (admin-level authority)", () => {
    const res = validateBookingStatusTransition("completed", "cancelled", {
      role: "owner",
      scheduledStartAt: pastStart,
    });
    expect(res.allowed).toBe(true);
  });

  it("still denies collaborator-only transitions to non-staff roles", () => {
    const res = validateBookingStatusTransition("confirmed", "cancelled", {
      role: "collaborator",
      scheduledStartAt: pastStart,
    });
    expect(res.allowed).toBe(false);
  });
});
