import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  slots: vi.fn(),
  reserve: vi.fn(),
  cancel: vi.fn(),
  reschedule: vi.fn(),
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/booking/service", () => ({
  getAvailableSlotsForVariant: mocks.slots,
  reserveSlotForCheckout: mocks.reserve,
  cancelBooking: mocks.cancel,
  rescheduleBooking: mocks.reschedule,
}));

describe("booking action errors", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.user.mockResolvedValue({ id: "customer", role: "customer" });
  });
  it("issues a handoff from the reservation row without changing the public booking number", async () => {
    vi.resetModules();
    const actions = await import("@/app/actions/booking");
    mocks.reserve.mockResolvedValue({
      id: "booking-id",
      bookingNumber: "BK-EXAMPLE",
      updatedAt: new Date("2026-12-16T00:00:00Z"),
      scheduledStartAt: new Date("2026-12-20T13:00:00Z"),
      scheduledEndAt: new Date("2026-12-20T13:30:00Z"),
      collaboratorId: "assigned",
      cartItemId: null,
      status: "pending",
    });
    const form = new FormData();
    form.set("variantId", "variant");
    form.set("start", "2026-12-20T13:00:00Z");
    form.set("end", "2026-12-20T13:30:00Z");
    await expect(actions.reserveBookingSlotAction(form)).resolves.toEqual({
      success: true,
      bookingNumber: "BK-EXAMPLE",
      bookingHandoff: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
    });
    expect(mocks.reserve).toHaveBeenCalledExactlyOnceWith({
      variantId: "variant",
      customerId: "customer",
      scheduledStartAt: new Date("2026-12-20T13:00:00Z"),
      scheduledEndAt: new Date("2026-12-20T13:30:00Z"),
    });
  });

  it("never returns database errors from slot, reservation, cancellation or reschedule", async () => {
    vi.resetModules();
    const actions = await import("@/app/actions/booking");
    const secret = "select person@example.com unauthorized";
    for (const mock of [mocks.slots, mocks.reserve, mocks.cancel, mocks.reschedule])
      mock.mockRejectedValue(new Error(secret));
    const form = new FormData();
    form.set("variantId", "variant");
    form.set("start", "2026-12-10");
    form.set("end", "2026-12-11");
    const results = await Promise.all([
      actions.getAvailableBookingSlotsAction("variant", "2026-12-10", "2026-12-11"),
      actions.reserveBookingSlotAction(form),
      actions.customerCancelBookingAction("booking"),
      actions.customerRescheduleBookingAction("booking", "2026-12-10", "2026-12-11"),
    ]);
    expect(results.every((result) => result.success === false)).toBe(true);
    expect(JSON.stringify(results)).not.toContain(secret);
  });
});
