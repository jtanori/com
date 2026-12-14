import { db } from "@/infrastructure/db/client";
import { bookings, cartItems, carts, orders } from "@/infrastructure/db/schema";
import { and, eq, gt, isNull, lt, lte, or, sql } from "drizzle-orm";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "./constants";
import { sendBookingEmail, BookingEmailNotification } from "./email";

const BATCH_LIMIT = 50;

export interface ExpirySweepHooks {
  /**
   * Test seam: runs after the candidate read and before the per-booking
   * transaction, so a suite can deterministically confirm a hold in between.
   * Production callers pass no hooks.
   */
  afterSelect?: (bookingId: string) => Promise<void>;
}

export async function processExpiredPendingBookings(hooks: ExpirySweepHooks = {}): Promise<number> {
  const expirationThreshold = new Date(Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS);
  const expired = await db
    .select({
      id: bookings.id,
      cartItemId: bookings.cartItemId,
      orderId: bookings.orderId,
    })
    .from(bookings)
    .leftJoin(orders, eq(bookings.orderId, orders.id))
    .where(
      and(
        eq(bookings.status, "pending"),
        or(isNull(bookings.orderId), eq(orders.status, "cancelled")),
        lt(bookings.createdAt, expirationThreshold),
      ),
    )
    .limit(BATCH_LIMIT);

  let processed = 0;
  for (const item of expired) {
    await hooks.afterSelect?.(item.id);
    const cancelled = await db.transaction(async (tx) => {
      // Match checkout's cart → booking lock order. If checkout links the hold
      // to an order first, its cart line and booking survive this expiry pass.
      let lockedCartId: string | null = null;
      if (item.cartItemId) {
        const [cartItem] = await tx
          .select({ cartId: cartItems.cartId })
          .from(cartItems)
          .where(eq(cartItems.id, item.cartItemId))
          .limit(1);
        if (cartItem) {
          const [lockedCart] = await tx
            .select({ id: carts.id })
            .from(carts)
            .where(eq(carts.id, cartItem.cartId))
            .for("update")
            .limit(1);
          lockedCartId = lockedCart?.id ?? null;
        }
      }

      const [booking] = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.id, item.id))
        .for("update")
        .limit(1);
      if (
        !booking ||
        booking.status !== "pending" ||
        booking.orderId !== item.orderId ||
        booking.cartItemId !== item.cartItemId ||
        booking.createdAt >= expirationThreshold
      ) {
        return false;
      }
      if (booking.orderId) {
        const [linkedOrder] = await tx
          .select({ status: orders.status })
          .from(orders)
          .where(eq(orders.id, booking.orderId))
          .limit(1);
        if (linkedOrder?.status !== "cancelled") return false;
      }

      if (booking.cartItemId) {
        const [deletedCartItem] = await tx
          .delete(cartItems)
          .where(eq(cartItems.id, booking.cartItemId))
          .returning({ id: cartItems.id });
        if (deletedCartItem && lockedCartId) {
          await tx
            .update(carts)
            .set({ revision: sql`${carts.revision} + 1`, updatedAt: new Date() })
            .where(eq(carts.id, lockedCartId));
        }
      }
      const [updated] = await tx
        .update(bookings)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(and(eq(bookings.id, booking.id), eq(bookings.status, "pending")))
        .returning({ id: bookings.id });
      return Boolean(updated);
    });
    if (cancelled) processed += 1;
  }

  return processed;
}

type ReminderType = Extract<
  BookingEmailNotification["type"],
  "booking_reminder_24h" | "booking_reminder_1h"
>;

interface ReminderRow {
  id: string;
  bookingNumber: string;
  customerEmail: string | null;
  customerName: string | null;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  meetingUrl: string | null;
  voiceOnlyUrl: string | null;
}

async function dispatchReminders(rows: ReminderRow[], type: ReminderType): Promise<number> {
  let sent = 0;
  const stampField =
    type === "booking_reminder_1h" ? bookings.reminder1hSentAt : bookings.reminder24hSentAt;

  for (const row of rows) {
    if (!row.customerEmail) continue;

    // Re-read immediately before sending: ARCO rectification can change the
    // recipient on an open booking. Skip if the recipient or status changed.
    const [current] = await db
      .select({
        id: bookings.id,
        bookingNumber: bookings.bookingNumber,
        customerEmail: bookings.customerEmail,
        customerName: bookings.customerName,
        scheduledStartAt: bookings.scheduledStartAt,
        scheduledEndAt: bookings.scheduledEndAt,
        meetingUrl: bookings.meetingUrl,
        voiceOnlyUrl: bookings.voiceOnlyUrl,
        status: bookings.status,
      })
      .from(bookings)
      .where(eq(bookings.id, row.id))
      .limit(1);
    if (
      !current ||
      current.status !== "confirmed" ||
      !current.customerEmail ||
      current.customerEmail !== row.customerEmail
    ) {
      continue;
    }

    try {
      await sendBookingEmail({
        type,
        recipientEmail: current.customerEmail,
        recipientName: current.customerName ?? "Customer",
        bookingNumber: current.bookingNumber,
        scheduledStartAt: current.scheduledStartAt,
        scheduledEndAt: current.scheduledEndAt,
        meetingUrl: current.meetingUrl ?? undefined,
        voiceOnlyUrl: current.voiceOnlyUrl ?? undefined,
      });

      const stamp =
        type === "booking_reminder_1h"
          ? { reminder1hSentAt: new Date() }
          : { reminder24hSentAt: new Date() };
      // Conditional stamp: if a correction commits while the provider send is
      // in flight, the recipient comparison fails and the next sweep retries
      // for the corrected address instead of treating it as already sent.
      const updated = await db
        .update(bookings)
        .set({ ...stamp, updatedAt: new Date() })
        .where(
          and(
            eq(bookings.id, row.id),
            isNull(stampField),
            eq(bookings.customerEmail, current.customerEmail),
          ),
        )
        .returning({ id: bookings.id });
      if (updated.length > 0) sent += 1;
    } catch {
      // Leave unstamped so the next sweep retries dispatch.
    }
  }

  return sent;
}

/**
 * Sweeps confirmed bookings entering the 24h and 1h windows. Idempotent via
 * reminder stamps. Bookings created inside the 1h window receive only the 1h
 * reminder (the 24h query excludes anything closer than one hour).
 */
export async function processUpcomingBookingReminders(): Promise<number> {
  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
  const inOneDay = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const columns = {
    id: bookings.id,
    bookingNumber: bookings.bookingNumber,
    customerEmail: bookings.customerEmail,
    customerName: bookings.customerName,
    scheduledStartAt: bookings.scheduledStartAt,
    scheduledEndAt: bookings.scheduledEndAt,
    meetingUrl: bookings.meetingUrl,
    voiceOnlyUrl: bookings.voiceOnlyUrl,
  };

  const dueInOneHour = await db
    .select(columns)
    .from(bookings)
    .where(
      and(
        eq(bookings.status, "confirmed"),
        isNull(bookings.reminder1hSentAt),
        gt(bookings.scheduledStartAt, now),
        lte(bookings.scheduledStartAt, inOneHour),
      ),
    )
    .limit(BATCH_LIMIT);

  const dueInOneDay = await db
    .select(columns)
    .from(bookings)
    .where(
      and(
        eq(bookings.status, "confirmed"),
        isNull(bookings.reminder24hSentAt),
        gt(bookings.scheduledStartAt, inOneHour),
        lte(bookings.scheduledStartAt, inOneDay),
      ),
    )
    .limit(BATCH_LIMIT);

  const hourly = await dispatchReminders(dueInOneHour, "booking_reminder_1h");
  const daily = await dispatchReminders(dueInOneDay, "booking_reminder_24h");

  return hourly + daily;
}
