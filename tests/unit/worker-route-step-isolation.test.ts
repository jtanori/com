import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/**
 * The cron slot runs unrelated maintenance duties back to back: payment
 * reconciliation, booking expiry, reminders, account deletion, retention, and the
 * queue drain. A rejection from one of them (a provider lookup that fails, a
 * cross-order identifier guard) used to escape the handler and abort the rest.
 * These tests pin the isolation, not the individual duties.
 */
const reconcile = vi.fn();
const expireBookings = vi.fn();
const remindBookings = vi.fn();
const executeDeletions = vi.fn();
const enqueueRetention = vi.fn();
const drainQueue = vi.fn();

vi.mock("@/modules/payments/recovery", () => ({
  reconcilePendingPaymentAttempts: () => reconcile(),
}));
vi.mock("@/modules/booking/jobs", () => ({
  processExpiredPendingBookings: () => expireBookings(),
  processUpcomingBookingReminders: () => remindBookings(),
}));
vi.mock("@/modules/privacy/deletion", () => ({
  executeDueAccountDeletions: () => executeDeletions(),
}));
vi.mock("@/modules/privacy/retention", () => ({
  enqueueDailyRetentionJob: () => enqueueRetention(),
}));
vi.mock("@/modules/jobs/register-handlers", () => ({}));
vi.mock("@/modules/jobs/worker", () => ({
  defaultWorker: {
    drainQueue: (queue: string, limit: number) => drainQueue(queue, limit),
    drainAllQueues: () => drainQueue("all", 0),
  },
}));

const { POST } = await import("@/app/api/jobs/process/route");

function request(queue = "deliverables") {
  return new NextRequest(`https://shop.example.com/api/jobs/process?queue=${queue}`, {
    method: "POST",
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("CRON_SECRET", "");
  reconcile.mockResolvedValue({ scanned: 0 });
  expireBookings.mockResolvedValue({ expired: 0 });
  remindBookings.mockResolvedValue({ sent: 0 });
  executeDeletions.mockResolvedValue({ executed: 0 });
  enqueueRetention.mockResolvedValue({ enqueued: false });
  drainQueue.mockResolvedValue({ queue: "deliverables", processedCount: 0, completedIds: [] });
});

describe("Unit: worker cron route isolates maintenance steps", () => {
  it("still expires bookings, runs deletion, retention and the drain when payment reconciliation rejects", async () => {
    reconcile.mockRejectedValue(new Error("cross-order identifier guard"));

    const response = await POST(request());
    // The failure is still reported the documented way — a detail-free 500, never
    // exception text — but only after every other duty has run.
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ status: "error", error: "Worker failed" });
    expect(expireBookings).toHaveBeenCalledTimes(1);
    expect(remindBookings).toHaveBeenCalledTimes(1);
    expect(executeDeletions).toHaveBeenCalledTimes(1);
    expect(enqueueRetention).toHaveBeenCalledTimes(1);
    expect(drainQueue).toHaveBeenCalledTimes(1);
  });

  it("keeps running the remaining duties when two steps fail", async () => {
    expireBookings.mockRejectedValue(new Error("booking sweep failed"));
    enqueueRetention.mockRejectedValue(new Error("retention failed"));

    const response = await POST(request());
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ status: "error", error: "Worker failed" });
    // Reconciliation still ran, and the drain was not skipped.
    expect(reconcile).toHaveBeenCalledTimes(1);
    expect(executeDeletions).toHaveBeenCalledTimes(1);
    expect(drainQueue).toHaveBeenCalledTimes(1);
  });

  it("keeps the response shape unchanged when every step succeeds", async () => {
    const response = await POST(request());
    const body = (await response.json()) as {
      status: string;
      maintenance: Record<string, unknown>;
      results: unknown[];
    };
    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.results).toHaveLength(1);
    expect(body.maintenance.paymentRecoveries).toEqual({ scanned: 0 });
  });
});
