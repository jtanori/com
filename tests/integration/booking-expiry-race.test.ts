import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { bookings, orders, users } from "@/infrastructure/db/schema";
import { processExpiredPendingBookings } from "@/modules/booking/jobs";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "@/modules/booking/constants";

/**
 * ISS-301 AC-03: the expiry pass must not overwrite a confirmation that lands
 * between its candidate read and its write. The suite confirms the hold in the
 * worker's post-select hook, then runs the real per-booking transaction.
 */
const unique = Date.now();
const userIds: string[] = [];
const orderIds: string[] = [];
const bookingIds: string[] = [];
let collaboratorId: string;
let customerId: string;

async function insertAgedPending(orderId?: string) {
  // Each fixture gets its own future window: the exclusion constraint forbids
  // overlapping active bookings for one collaborator.
  const startMs = Date.now() + 60 * 60 * 1000 + bookingIds.length * 3 * 60 * 60 * 1000;
  const [booking] = await db
    .insert(bookings)
    .values({
      bookingNumber: `BK-RACE-${unique}-${bookingIds.length}`,
      collaboratorId,
      orderId: orderId ?? null,
      status: "pending",
      scheduledStartAt: new Date(startMs),
      scheduledEndAt: new Date(startMs + 30 * 60 * 1000),
      createdAt: new Date(Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS - 5 * 60 * 1000),
      updatedAt: new Date(Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS - 5 * 60 * 1000),
    })
    .returning({ id: bookings.id });
  if (!booking) throw new Error("Expected a pending booking");
  bookingIds.push(booking.id);
  return booking;
}

async function insertPayableOrder() {
  const [order] = await db
    .insert(orders)
    .values({
      orderNumber: `ORD-RACE-${unique}-${orderIds.length}`,
      userId: customerId,
      status: "pending_payment",
      currency: "USD",
      subtotalInCents: 1000,
      totalInCents: 1000,
    })
    .returning({ id: orders.id });
  if (!order) throw new Error("Expected a pending order");
  orderIds.push(order.id);
  return order;
}

beforeAll(async () => {
  const rows = await db
    .insert(users)
    .values([
      {
        email: `expiry-race-collab-${unique}@example.com`,
        passwordHash: "h",
        role: "collaborator",
      },
      { email: `expiry-race-customer-${unique}@example.com`, passwordHash: "h", role: "customer" },
    ])
    .returning();
  collaboratorId = rows[0]!.id;
  customerId = rows[1]!.id;
  userIds.push(...rows.map((row) => row.id));
});

afterAll(async () => {
  if (bookingIds.length > 0) {
    await db.delete(bookings).where(inArray(bookings.id, bookingIds));
  }
  if (orderIds.length > 0) {
    await db.delete(orders).where(inArray(orders.id, orderIds));
  }
  if (userIds.length > 0) {
    await db.delete(users).where(inArray(users.id, userIds));
  }
});

describe("ISS-301 expiry selection/write race", () => {
  it("keeps a hold confirmed between the candidate read and the write", async () => {
    const booking = await insertAgedPending();
    let confirmedBetween = false;

    await processExpiredPendingBookings({
      afterSelect: async (bookingId) => {
        if (bookingId !== booking.id) return;
        await db
          .update(bookings)
          .set({ status: "confirmed", updatedAt: new Date() })
          .where(eq(bookings.id, booking.id));
        confirmedBetween = true;
      },
    });

    expect(confirmedBetween).toBe(true);
    const [row] = await db
      .select({ status: bookings.status })
      .from(bookings)
      .where(eq(bookings.id, booking.id))
      .limit(1);
    expect(row?.status).toBe("confirmed");
  });

  it("does not release an aged hold linked to a payable order", async () => {
    const order = await insertPayableOrder();
    const booking = await insertAgedPending(order.id);

    await processExpiredPendingBookings();

    const [row] = await db
      .select({ status: bookings.status })
      .from(bookings)
      .where(eq(bookings.id, booking.id))
      .limit(1);
    expect(row?.status).toBe("pending");

    const [orderRow] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(eq(orders.id, order.id))
      .limit(1);
    expect(orderRow?.status).toBe("pending_payment");
  });
});
