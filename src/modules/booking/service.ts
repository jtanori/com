import { DomainError } from "@/infrastructure/errors/domain-error";
import crypto from "node:crypto";
import { db, type Database, type DrizzleTx } from "@/infrastructure/db/client";
import {
  collaboratorProfiles,
  collaboratorAvailability,
  availabilityExceptions,
  bookingConfigs,
  bookings,
  cartItems,
  carts,
  orders,
  productVariants,
  users,
} from "@/infrastructure/db/schema";
import { eq, and, gte, lte, asc, inArray, sql } from "drizzle-orm";
import { lockStoreCurrencyForCheckout } from "@/modules/store-currency/service";
import {
  generateDailyTimeSlots,
  mergeCollaboratorSlots,
  type WeeklyAvailabilityRule,
  type AvailabilityExceptionRule,
  type ExistingBookingSlot,
} from "./slots";
import { generateJitsiMeetingDetails } from "./jitsi";
import { validateBookingStatusTransition } from "./state-machine";
import { rethrowBookingOverlap } from "./errors";
import { sendBookingEmail } from "./email";
import { createLogger } from "@/infrastructure/logging/logger";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "./constants";
import { matchesBookingCartHandoff } from "./cart-handoff";
import { nextBookingVersionTimestamp } from "./version";
import { isStaff, type UserRole } from "@/modules/auth/permissions";

const logger = createLogger("booking");
type BookingDatabase = Database | DrizzleTx;

export function generateBookingNumber(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `BK-${dateStr}-${rand}`;
}

function isDeadlockError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!current || typeof current !== "object") return false;
    const candidate = current as { code?: unknown; cause?: unknown };
    if (candidate.code === "40P01") return true;
    current = candidate.cause;
  }
  return false;
}

function assertValidBookingWindow(startAt: Date, endAt: Date): void {
  if (
    !Number.isFinite(startAt.getTime()) ||
    !Number.isFinite(endAt.getTime()) ||
    endAt <= startAt
  ) {
    throw new DomainError("booking_conflict", "Selected time slot is no longer available.");
  }
}

export async function getBookingConfigForVariant(
  variantId: string,
  connection: BookingDatabase = db,
) {
  const [config] = await connection
    .select()
    .from(bookingConfigs)
    .where(eq(bookingConfigs.variantId, variantId))
    .limit(1);

  return config || null;
}

export async function getAvailableSlotsForVariant(params: {
  variantId: string;
  startDate: Date;
  endDate: Date;
  collaboratorId?: string;
  /** Reuse a reservation transaction's pinned connection when revalidating. */
  connection?: BookingDatabase;
}) {
  const connection = params.connection ?? db;
  const config = await getBookingConfigForVariant(params.variantId, connection);
  if (!config) {
    throw new DomainError(
      "not_found",
      `Booking configuration not found for variant '${params.variantId}'`,
    );
  }
  if (params.startDate > params.endDate) return [];

  // 1. Fetch active collaborators accepting bookings
  const profiles = await connection
    .select({ userId: collaboratorProfiles.userId })
    .from(collaboratorProfiles)
    .innerJoin(users, eq(users.id, collaboratorProfiles.userId))
    .where(and(eq(collaboratorProfiles.isAcceptingBookings, true), eq(users.isActive, true)));

  const activeUserIds = profiles.map((p) => p.userId);
  if (activeUserIds.length === 0) return [];

  // Filter by requested collaborator if specific
  const targetCollaboratorIds = params.collaboratorId
    ? activeUserIds.filter((id) => id === params.collaboratorId)
    : activeUserIds;

  if (targetCollaboratorIds.length === 0) return [];

  // 2. Fetch only active rules for the eligible collaborators. Filtering in
  // SQL keeps unrelated schedules out of the evaluator and makes `isActive`
  // part of the query rather than an in-memory drop (ISS-301).
  const rulesData = await connection
    .select({
      collaboratorId: collaboratorAvailability.collaboratorId,
      dayOfWeek: collaboratorAvailability.dayOfWeek,
      startMinutes: collaboratorAvailability.startMinutes,
      endMinutes: collaboratorAvailability.endMinutes,
    })
    .from(collaboratorAvailability)
    .where(
      and(
        inArray(collaboratorAvailability.collaboratorId, targetCollaboratorIds),
        eq(collaboratorAvailability.isActive, true),
      ),
    );

  const rules: WeeklyAvailabilityRule[] = rulesData.map((r) => ({
    collaboratorId: r.collaboratorId,
    dayOfWeek: r.dayOfWeek,
    startMinutes: r.startMinutes,
    endMinutes: r.endMinutes,
  }));

  // 3. Fetch exceptions for the same collaborators within the range.
  const exceptionsData = await connection
    .select({
      collaboratorId: availabilityExceptions.collaboratorId,
      startsAt: availabilityExceptions.startsAt,
      endsAt: availabilityExceptions.endsAt,
      type: availabilityExceptions.type,
    })
    .from(availabilityExceptions)
    .where(
      and(
        inArray(availabilityExceptions.collaboratorId, targetCollaboratorIds),
        gte(availabilityExceptions.endsAt, params.startDate),
        lte(availabilityExceptions.startsAt, params.endDate),
      ),
    );

  const exceptions: AvailabilityExceptionRule[] = exceptionsData.map((e) => ({
    collaboratorId: e.collaboratorId,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    type: e.type as "blocked" | "open",
  }));

  // 4. Fetch existing active bookings within the range
  const existingData = await connection
    .select({
      collaboratorId: bookings.collaboratorId,
      scheduledStartAt: bookings.scheduledStartAt,
      scheduledEndAt: bookings.scheduledEndAt,
      status: bookings.status,
    })
    .from(bookings)
    .where(
      and(
        gte(bookings.scheduledEndAt, params.startDate),
        lte(bookings.scheduledStartAt, params.endDate),
        inArray(bookings.collaboratorId, targetCollaboratorIds),
        inArray(bookings.status, ["pending", "confirmed"]),
      ),
    );

  const existingBookings: ExistingBookingSlot[] = existingData
    .filter((b) => targetCollaboratorIds.includes(b.collaboratorId))
    .map((b) => ({
      collaboratorId: b.collaboratorId,
      scheduledStartAt: b.scheduledStartAt,
      scheduledEndAt: b.scheduledEndAt,
      status: b.status as ExistingBookingSlot["status"],
    }));

  // 5. Generate daily slots across the requested date window
  const allSlots = [];
  const currentDate = new Date(params.startDate);
  currentDate.setUTCHours(0, 0, 0, 0);

  while (currentDate <= params.endDate) {
    const dailySlots = generateDailyTimeSlots({
      date: new Date(currentDate),
      durationMinutes: config.durationMinutes,
      bufferMinutes: config.bufferMinutes,
      rules,
      exceptions,
      existingBookings,
    });
    allSlots.push(...dailySlots);
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  const slotsInRange = allSlots.filter(
    (slot) => slot.start >= params.startDate && slot.end <= params.endDate,
  );
  return mergeCollaboratorSlots(slotsInRange);
}

export async function reserveSlotForCheckout(params: {
  variantId: string;
  customerId: string;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  collaboratorId?: string;
  /** Allows tests and isolated workers to reserve with a dedicated pool. */
  connection?: Database;
}) {
  const connection = params.connection ?? db;
  assertValidBookingWindow(params.scheduledStartAt, params.scheduledEndAt);
  const config = await getBookingConfigForVariant(params.variantId, connection);
  if (!config) throw new DomainError("not_found", "Booking config not found");
  if (
    params.scheduledEndAt.getTime() - params.scheduledStartAt.getTime() !==
    config.durationMinutes * 60_000
  ) {
    throw new DomainError("booking_conflict", "Selected time slot is no longer available.");
  }

  let assignedCollaboratorId = params.collaboratorId;

  // An explicit collaboratorId bypasses the availability list, so it must not
  // bypass the per-user preference.
  if (assignedCollaboratorId) {
    const [explicit] = await connection
      .select({
        id: users.id,
        isAcceptingBookings: collaboratorProfiles.isAcceptingBookings,
        isActive: users.isActive,
      })
      .from(collaboratorProfiles)
      .innerJoin(users, eq(users.id, collaboratorProfiles.userId))
      .where(eq(collaboratorProfiles.userId, assignedCollaboratorId))
      .limit(1);
    if (!explicit?.isActive || !explicit.isAcceptingBookings) {
      throw new DomainError("not_found", "Collaborator is not available.");
    }
    assignedCollaboratorId = explicit.id;
  }

  const bookingNumber = generateBookingNumber();

  let newBooking: typeof bookings.$inferSelect | undefined;
  try {
    newBooking = await connection.transaction(async (tx) => {
      // Keep the currency profile lock through the reservation insert. A stale
      // booking page cannot create a hold for a variant the current store may
      // not sell in its configured denomination.
      const currencyProfile = await lockStoreCurrencyForCheckout(tx);
      const [variant] = await tx
        .select({ currency: productVariants.currency })
        .from(productVariants)
        .where(eq(productVariants.id, params.variantId))
        .for("share")
        .limit(1);
      if (!variant) throw new DomainError("not_found", "Booking variant not found.");
      if (variant.currency !== currencyProfile.currency) {
        throw new DomainError(
          "currency_mismatch",
          "Booking variant currency does not match the configured store currency.",
        );
      }

      // Revalidate availability for both auto-assignment and an explicitly
      // chosen collaborator. The explicit path must not bypass schedule or
      // collision checks. The profile lock remains held through the insert.
      const availableSlots = await getAvailableSlotsForVariant({
        variantId: params.variantId,
        startDate: new Date(params.scheduledStartAt.getTime() - 60000),
        endDate: new Date(params.scheduledEndAt.getTime() + 60000),
        ...(assignedCollaboratorId ? { collaboratorId: assignedCollaboratorId } : {}),
        connection: tx,
      });
      const matching = availableSlots.find(
        (slot) =>
          slot.start.getTime() === params.scheduledStartAt.getTime() &&
          slot.end.getTime() === params.scheduledEndAt.getTime() &&
          (!assignedCollaboratorId ||
            slot.availableCollaboratorIds.includes(assignedCollaboratorId)),
      );
      if (!matching || matching.availableCollaboratorIds.length === 0) {
        throw new DomainError("booking_conflict", "Selected time slot is no longer available.");
      }

      const collaboratorId = assignedCollaboratorId ?? matching.availableCollaboratorIds[0]!;
      const [created] = await tx
        .insert(bookings)
        .values({
          bookingNumber,
          variantId: params.variantId,
          userId: params.customerId,
          collaboratorId,
          status: "pending",
          scheduledStartAt: params.scheduledStartAt,
          scheduledEndAt: params.scheduledEndAt,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      return created;
    });
  } catch (error) {
    if (isDeadlockError(error)) {
      let stillAvailable: boolean;
      try {
        const latestSlots = await getAvailableSlotsForVariant({
          variantId: params.variantId,
          startDate: new Date(params.scheduledStartAt.getTime() - 60_000),
          endDate: new Date(params.scheduledEndAt.getTime() + 60_000),
          collaboratorId: assignedCollaboratorId,
          connection,
        });
        stillAvailable = latestSlots.some(
          (slot) =>
            slot.start.getTime() === params.scheduledStartAt.getTime() &&
            slot.end.getTime() === params.scheduledEndAt.getTime() &&
            (!assignedCollaboratorId ||
              slot.availableCollaboratorIds.includes(assignedCollaboratorId)),
        );
      } catch {
        rethrowBookingOverlap(error);
      }
      if (!stillAvailable) {
        throw new DomainError("booking_conflict", "Selected time slot is no longer available.");
      }
    }
    rethrowBookingOverlap(error);
  }

  if (!newBooking) throw new Error("Failed to reserve booking slot");
  return newBooking;
}

/**
 * Internal compensation for a cart transaction that definitely rolled back.
 * This is deliberately not a customer-facing cancellation action: only the
 * verified add-to-cart path can call it, and linked/ordered holds are ineligible.
 */
export async function compensateProvisionalBookingCartAddFailure(params: {
  bookingNumber: string;
  userId: string;
  variantId: string;
}) {
  return db.transaction(async (tx) => {
    const [booking] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.bookingNumber, params.bookingNumber))
      .for("update")
      .limit(1);
    if (!booking || booking.userId !== params.userId) {
      throw new DomainError("not_found", "Booking reservation not found.");
    }
    if (
      booking.status !== "pending" ||
      booking.variantId !== params.variantId ||
      booking.cartItemId !== null ||
      booking.orderId !== null ||
      booking.orderItemId !== null ||
      booking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS
    ) {
      throw new DomainError(
        "booking_conflict",
        "Only an unlinked provisional hold can be compensated.",
      );
    }

    const [released] = await tx
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "cart_add_failed",
        updatedAt: new Date(),
      })
      .where(and(eq(bookings.id, booking.id), eq(bookings.status, "pending")))
      .returning();
    if (!released) {
      throw new DomainError(
        "booking_conflict",
        "The provisional reservation could not be compensated.",
      );
    }
    return released;
  });
}

/**
 * Explicit authenticated abandonment when the browser knows it never sent a
 * cart add. This is not system compensation for a verified rollback: it enforces
 * the authenticated role and ordinary cancellation window, and never touches
 * linked holds. The handoff binds cleanup to the exact reservation version.
 * The booking lock makes a concurrent cart link either win (and this refuses)
 * or lose (the cart add sees a cancelled hold).
 */
export async function abandonProvisionalCartBooking(params: {
  bookingNumber: string;
  userId: string;
  role: UserRole;
  variantId: string;
  handoff: string;
}) {
  return db.transaction(async (tx) => {
    const [booking] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.bookingNumber, params.bookingNumber))
      .for("update")
      .limit(1);
    if (!booking || booking.userId !== params.userId) {
      throw new DomainError("not_found", "Booking reservation not found.");
    }
    if (
      booking.status !== "pending" ||
      booking.variantId !== params.variantId ||
      booking.cartItemId !== null ||
      booking.orderId !== null ||
      booking.orderItemId !== null ||
      booking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS ||
      !matchesBookingCartHandoff(params.handoff, booking, params)
    ) {
      throw new DomainError(
        "booking_conflict",
        "Only the original unlinked provisional hold can be released.",
      );
    }
    const transition = validateBookingStatusTransition("pending", "cancelled", {
      role: params.role,
      scheduledStartAt: booking.scheduledStartAt,
    });
    if (!transition.allowed) {
      throw new DomainError("booking_conflict", transition.reason || "Cancellation not allowed.");
    }

    const [released] = await tx
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy:
          isStaff(params.role) || booking.collaboratorId === params.userId ? "staff" : "customer",
        cancelReason: "cart_add_abandoned",
        updatedAt: new Date(),
      })
      .where(and(eq(bookings.id, booking.id), eq(bookings.status, "pending")))
      .returning();
    if (!released) {
      throw new DomainError(
        "booking_conflict",
        "The provisional reservation could not be released.",
      );
    }
    return released;
  });
}

/**
 * Resolves the customer recipient for booking notifications: prefer the fields
 * on the booking row, then fall back to the linked order (guest email, or the
 * registered user's email) and finally the booking's own user — the same
 * resolution order `emailService.sendOrderConfirmation` uses. Returns null when
 * no address is resolvable; callers skip the send (best-effort).
 */
async function resolveBookingRecipient(
  booking: typeof bookings.$inferSelect,
): Promise<{ email: string; name: string } | null> {
  const name = booking.customerName ?? "Customer";

  if (booking.customerEmail) {
    return { email: booking.customerEmail, name };
  }

  if (booking.orderId) {
    const [order] = await db.select().from(orders).where(eq(orders.id, booking.orderId)).limit(1);
    if (order?.guestEmail) {
      return { email: order.guestEmail, name };
    }
    if (order?.userId) {
      const [orderUser] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
      if (orderUser?.email) return { email: orderUser.email, name };
    }
  }

  if (booking.userId) {
    const [user] = await db.select().from(users).where(eq(users.id, booking.userId)).limit(1);
    if (user?.email) return { email: user.email, name };
  }

  return null;
}

/**
 * Best-effort lifecycle notification (ISS-103). A notification failure must
 * never roll back or fail an already-committed booking state change — the same
 * posture as the reminder job and `PaymentService`'s order-confirmation email.
 */
async function dispatchBookingLifecycleEmail(
  type: "booking_confirmed" | "booking_rescheduled" | "booking_cancelled",
  booking: typeof bookings.$inferSelect,
): Promise<void> {
  const recipient = await resolveBookingRecipient(booking);
  if (!recipient) {
    logger.warn("No customer email resolvable for booking; skipping notification", {
      bookingNumber: booking.bookingNumber,
      type,
    });
    return;
  }

  try {
    await sendBookingEmail({
      type,
      recipientEmail: recipient.email,
      recipientName: recipient.name,
      bookingNumber: booking.bookingNumber,
      scheduledStartAt: booking.scheduledStartAt,
      scheduledEndAt: booking.scheduledEndAt,
      meetingUrl: booking.meetingUrl ?? undefined,
      voiceOnlyUrl: booking.voiceOnlyUrl ?? undefined,
    });
  } catch (error) {
    logger.warn("Failed to send booking email", {
      bookingNumber: booking.bookingNumber,
      type,
      error,
    });
  }
}

/** Confirm every pending hold linked to an order in the settlement transaction. */
export async function confirmPendingBookingsForOrder(orderId: string, tx: DrizzleTx) {
  const pendingBookings = await tx
    .select()
    .from(bookings)
    .where(and(eq(bookings.orderId, orderId), eq(bookings.status, "pending")))
    .for("update");
  const confirmed: (typeof bookings.$inferSelect)[] = [];

  for (const booking of pendingBookings) {
    const meeting = generateJitsiMeetingDetails(booking.bookingNumber);
    const [updated] = await tx
      .update(bookings)
      .set({
        status: "confirmed",
        meetingUrl: meeting.meetingUrl,
        voiceOnlyUrl: meeting.voiceOnlyUrl,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(bookings.id, booking.id),
          eq(bookings.orderId, orderId),
          eq(bookings.status, "pending"),
        ),
      )
      .returning();
    if (updated) confirmed.push(updated);
  }
  return confirmed;
}

/**
 * #292 BOOK-CANCEL AC-03 — true when an order that just settled has linked
 * sessions but none of them could be confirmed (for example a hold cancelled
 * before payment landed, or a slot that was released and may already be
 * resold). Settlement never re-confirms a cancelled hold; the caller records
 * this for operator recovery instead of inventing a booking the customer does
 * not hold.
 */
export async function hasUnfulfilledLinkedBooking(
  orderId: string,
  tx: DrizzleTx,
): Promise<boolean> {
  const linked = await tx
    .select({ status: bookings.status })
    .from(bookings)
    .where(eq(bookings.orderId, orderId));
  if (linked.length === 0) return false;
  // Any linked session that is not confirmed/completed is unfulfilled. Confirming
  // a sibling must not hide a cancelled one: the buyer paid for both.
  return linked.some((booking) => booking.status !== "confirmed" && booking.status !== "completed");
}

/**
 * Cancel every pending hold linked to an order whose payment is terminally
 * negative (a verified full refund, #293 PAY-TERM-AC-01). Runs inside the
 * payment transaction that already holds the order lock, so the order, its
 * payment rows, its stock reservation and its booking holds reach the terminal
 * state together. Confirmed or completed bookings are never touched.
 */
export async function releasePendingBookingHoldsForOrder(
  orderId: string,
  tx: DrizzleTx,
  cancelReason = "payment_not_completed",
): Promise<number> {
  const pendingBookings = await tx
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.orderId, orderId), eq(bookings.status, "pending")))
    .orderBy(asc(bookings.id))
    .for("update");

  let cancelled = 0;
  for (const booking of pendingBookings) {
    const [updated] = await tx
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(bookings.id, booking.id),
          eq(bookings.orderId, orderId),
          eq(bookings.status, "pending"),
        ),
      )
      .returning({ id: bookings.id });
    if (updated) cancelled += 1;
  }
  return cancelled;
}

/** Send post-settlement notices without allowing email/recipient lookup to undo payment. */
export async function dispatchConfirmedBookingNotifications(
  confirmedBookings: readonly (typeof bookings.$inferSelect)[],
): Promise<void> {
  for (const booking of confirmedBookings) {
    try {
      await dispatchBookingLifecycleEmail("booking_confirmed", booking);
    } catch (error) {
      logger.warn("Failed to dispatch booking confirmation notification", {
        bookingNumber: booking.bookingNumber,
        error,
      });
    }
  }
}

export async function confirmBookingForOrder(bookingNumber: string, orderId: string) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, bookingNumber))
    .limit(1);

  if (!booking) throw new DomainError("not_found", `Booking '${bookingNumber}' not found`);

  const meeting = generateJitsiMeetingDetails(booking.bookingNumber);

  let updated: typeof bookings.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(bookings)
      .set({
        orderId,
        status: "confirmed",
        meetingUrl: meeting.meetingUrl,
        // Persist the generated meeting details on the row so later notifications
        // (reschedule, reminders) carry the same links (ISS-103).
        voiceOnlyUrl: meeting.voiceOnlyUrl,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id))
      .returning();
  } catch (error) {
    rethrowBookingOverlap(error);
  }

  if (updated) {
    await dispatchBookingLifecycleEmail("booking_confirmed", updated);
  }

  return updated;
}

/**
 * ISS-181 / ACCOUNT-AUDIT U-C03 — a customer may only act on their own
 * booking.
 *
 * This lives in the service, not in the calling actions, because the API
 * routes call the same functions. Defending in the action would leave the API
 * path protected only by accident, and the next caller would reopen the hole.
 *
 * Staff are exempt: they operate on bookings they are assigned, which is a
 * different, explicit permission that the caller's role already carries.
 * Denials reuse the same "Booking not found" message as a missing row so a
 * caller cannot probe which booking numbers exist.
 */
/**
 * Who may act on a booking: its owner, an admin/owner, or the collaborator the
 * session is assigned to. A plain `collaborator` role is **not** a licence to
 * act on someone else's session — the storefront action forwards whatever role
 * the session has, so role alone cannot decide access.
 */
function assertBookingOwnership(
  booking: { userId: string | null; collaboratorId: string | null },
  params: { userId: string; role: string },
): void {
  if (booking.userId === params.userId) return;
  if (isStaff(params.role)) return;
  if (params.role === "collaborator" && booking.collaboratorId === params.userId) return;
  throw new DomainError("not_found", "Booking not found");
}

export async function rescheduleBooking(params: {
  bookingNumber: string;
  newStartAt: Date;
  newEndAt: Date;
  userId: string;
  role: "customer" | "collaborator" | "admin" | "owner";
  /** Test seam: pause after the ownership/transition read to exercise a concurrent writer. */
  afterRead?: () => Promise<void>;
}) {
  assertValidBookingWindow(params.newStartAt, params.newEndAt);
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, params.bookingNumber))
    .limit(1);

  if (!booking) throw new DomainError("not_found", "Booking not found");
  assertBookingOwnership(booking, params);
  if (booking.status === "cancelled") {
    throw new DomainError("booking_conflict", "A cancelled booking cannot be rescheduled.");
  }

  const transition = validateBookingStatusTransition(booking.status as any, "confirmed", {
    role: params.role,
    scheduledStartAt: booking.scheduledStartAt,
  });

  if (!transition.allowed) {
    throw new DomainError("booking_conflict", transition.reason || "Reschedule not allowed.");
  }
  await params.afterRead?.();

  let updated: typeof bookings.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(bookings)
      .set({
        scheduledStartAt: params.newStartAt,
        scheduledEndAt: params.newEndAt,
        updatedAt: nextBookingVersionTimestamp(),
      })
      .where(and(eq(bookings.id, booking.id), eq(bookings.status, booking.status)))
      .returning();
  } catch (error) {
    rethrowBookingOverlap(error);
  }

  if (!updated) {
    throw new DomainError("booking_conflict", "Booking changed before it could be rescheduled.");
  }
  await dispatchBookingLifecycleEmail("booking_rescheduled", updated);
  return updated;
}

/**
 * #292 BOOK-CANCEL AC-02 — a booking whose order may still be paid cannot be
 * cancelled on its own.
 *
 * While the linked order is `pending_payment`, a signed success event can still
 * arrive for it. Cancelling the hold there would leave a paid order with no
 * valid session and a slot that may already be resold. The refusal names the
 * recovery path instead of silently cancelling: finish or abandon the payment,
 * and let the terminal outcome (webhook or the #296 recovery sweep) release the
 * hold. A `paid` order is *not* blocked here — cancelling a settled session is
 * the documented customer policy and its refund/entitlement handling belongs to
 * #293; AC-03 is satisfied because settlement itself refuses to re-confirm a
 * cancelled hold.
 */
function assertBookingPayableOrderCoordination(
  booking: {
    orderId: string | null;
    role: "customer" | "collaborator" | "admin" | "owner";
  },
  orderStatus: string | null,
): void {
  if (!booking.orderId) return;
  // Staff cancellation stays available for support work; `cancelledBy` records
  // the actor and the settlement path surfaces any divergence for recovery.
  if (booking.role !== "customer") return;
  if (orderStatus === "pending_payment") {
    throw new DomainError(
      "booking_payment_pending",
      "This session is attached to an order that is still awaiting payment.",
    );
  }
}

/**
 * Cancel a booking together with the state that depends on it (#292).
 *
 * Lock order: `order → cart → booking`, matching the order-driven recovery
 * paths (`cancelPendingOrderAndReleaseStock`, the payment recovery sweep). The
 * cart is locked before the booking, exactly like checkout and the expiry sweep,
 * so a booking-led cancellation cannot deadlock with them. When the hold turns
 * out to have been linked to an order that was not visible on the first
 * (unlocked) read, the transaction fails closed instead of taking a late order
 * lock and inverting that order.
 */
export async function cancelBooking(params: {
  bookingNumber: string;
  reason?: string;
  userId: string;
  role: "customer" | "collaborator" | "admin" | "owner";
}) {
  // Unlocked hint read: it only chooses the lock order. Every decision below is
  // re-made against the locked rows.
  const [hint] = await db
    .select({
      id: bookings.id,
      cartItemId: bookings.cartItemId,
      orderId: bookings.orderId,
    })
    .from(bookings)
    .where(eq(bookings.bookingNumber, params.bookingNumber))
    .limit(1);

  if (!hint) throw new DomainError("not_found", "Booking not found");

  // A repeat cancellation is an idempotent no-op, including its notification: the
  // customer must not receive a second `booking_cancelled` email.
  let alreadyCancelled = false;
  const cancelled = await db.transaction(async (tx) => {
    // 1. Order first when the hold is already owned by an order.
    let lockedOrderId: string | null = null;
    let orderStatus: string | null = null;
    if (hint.orderId) {
      const [order] = await tx
        .select({ id: orders.id, status: orders.status })
        .from(orders)
        .where(eq(orders.id, hint.orderId))
        .for("update")
        .limit(1);
      lockedOrderId = order?.id ?? null;
      orderStatus = order?.status ?? null;
    }

    // 2. Cart before booking, so cart-led mutations keep one global order.
    let lockedCartId: string | null = null;
    if (hint.cartItemId) {
      const [line] = await tx
        .select({ cartId: cartItems.cartId })
        .from(cartItems)
        .where(eq(cartItems.id, hint.cartItemId))
        .limit(1);
      if (line) {
        const [cart] = await tx
          .select({ id: carts.id, revision: carts.revision })
          .from(carts)
          .where(eq(carts.id, line.cartId))
          .for("update")
          .limit(1);
        lockedCartId = cart?.id ?? null;
      }
    }

    // 3. Booking.
    const [booking] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.id, hint.id))
      .for("update")
      .limit(1);
    if (!booking) throw new DomainError("not_found", "Booking not found");
    assertBookingOwnership(booking, params);

    if (booking.orderId && booking.orderId !== lockedOrderId) {
      // A checkout linked this hold after the hint read. Taking the order lock
      // now would invert the documented order → cart → booking sequence, so the
      // caller retries instead and observes the link.
      throw new DomainError(
        "booking_conflict",
        "The booking changed while it was being cancelled. Try again.",
      );
    }

    // A terminal booking is already cancelled: return it untouched. This is what
    // makes a repeated cancellation idempotent, and it is also why a non-owner
    // caller can never mutate a cart line by replaying an already-cancelled
    // booking number.
    if (booking.status === "cancelled") {
      alreadyCancelled = true;
      return booking;
    }

    const transition = validateBookingStatusTransition(booking.status as any, "cancelled", {
      role: params.role,
      scheduledStartAt: booking.scheduledStartAt,
    });
    if (!transition.allowed) {
      throw new DomainError("booking_conflict", transition.reason || "Cancellation not allowed.");
    }

    assertBookingPayableOrderCoordination(
      { orderId: booking.orderId, role: params.role },
      orderStatus,
    );

    // 4. An unordered linked hold owns exactly one cart line. Remove that line
    //    and nothing else; siblings, selected options and the cart's currency
    //    state stay untouched. The booking row itself is retained as the audit
    //    record (the FK nulls `cart_item_id` when the line is deleted).
    // Only the hold's owner or an admin/owner may mutate the customer's cart; an
    // assigned collaborator cancelling a support case leaves it alone.
    const mayEditCart = booking.userId === params.userId || isStaff(params.role);
    let removedCartLine = false;
    if (mayEditCart && booking.cartItemId && !booking.orderId && lockedCartId) {
      const [deleted] = await tx
        .delete(cartItems)
        .where(and(eq(cartItems.id, booking.cartItemId), eq(cartItems.cartId, lockedCartId)))
        .returning({ id: cartItems.id });
      if (deleted) {
        removedCartLine = true;
        await tx
          .update(carts)
          .set({ revision: sql`${carts.revision} + 1`, updatedAt: new Date() })
          .where(eq(carts.id, lockedCartId));
      }
    }

    // Audit label only — authority was decided by `assertBookingOwnership` above.
    // A collaborator cancelling their own assigned session is a staff action too.
    const cancelledByStaff = isStaff(params.role) || booking.collaboratorId === params.userId;
    const [updated] = await tx
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy: cancelledByStaff ? "staff" : "customer",
        cancelReason: removedCartLine ? "customer_cancelled_with_cart_line" : "customer_cancelled",
        customerNotes: params.reason
          ? `Cancellation reason: ${params.reason}`
          : booking.customerNotes,
        updatedAt: new Date(),
      })
      .where(and(eq(bookings.id, booking.id), eq(bookings.status, booking.status)))
      .returning();

    return updated ?? null;
  });

  if (cancelled && !alreadyCancelled) {
    await dispatchBookingLifecycleEmail("booking_cancelled", cancelled);
  }

  return cancelled;
}

/**
 * #296 AC-03 / #292 AC-04 — release the *pending* holds of an order that
 * reached a definitive terminal no-payment outcome, and remove their cart
 * lines.
 *
 * Called inside the order-cancellation transaction, so the caller already holds
 * the order lock; this function then takes `cart → booking`, the same sequence
 * the expiry sweep and checkout use. A confirmed hold is never touched: the
 * slot belongs to the customer and the order is not a no-payment outcome.
 * Returns the number of holds released.
 */
export async function cancelPendingBookingHoldsForOrder(
  orderId: string,
  tx: DrizzleTx,
): Promise<number> {
  const holds = await tx
    .select({ id: bookings.id, cartItemId: bookings.cartItemId })
    .from(bookings)
    .where(and(eq(bookings.orderId, orderId), eq(bookings.status, "pending")))
    .orderBy(asc(bookings.id));

  let released = 0;
  const lockedCarts = new Set<string>();
  for (const hold of holds) {
    let cartId: string | null = null;
    if (hold.cartItemId) {
      const [line] = await tx
        .select({ cartId: cartItems.cartId })
        .from(cartItems)
        .where(eq(cartItems.id, hold.cartItemId))
        .limit(1);
      cartId = line?.cartId ?? null;
      if (cartId && !lockedCarts.has(cartId)) {
        await tx.select({ id: carts.id }).from(carts).where(eq(carts.id, cartId)).for("update");
        lockedCarts.add(cartId);
      }
    }

    const [booking] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.id, hold.id))
      .for("update")
      .limit(1);
    if (
      !booking ||
      booking.status !== "pending" ||
      booking.orderId !== orderId ||
      booking.cartItemId !== hold.cartItemId
    ) {
      continue;
    }

    if (booking.cartItemId && cartId) {
      const [deleted] = await tx
        .delete(cartItems)
        .where(and(eq(cartItems.id, booking.cartItemId), eq(cartItems.cartId, cartId)))
        .returning({ id: cartItems.id });
      if (deleted) {
        await tx
          .update(carts)
          .set({ revision: sql`${carts.revision} + 1`, updatedAt: new Date() })
          .where(eq(carts.id, cartId));
      }
    }

    const [updated] = await tx
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy: "system",
        cancelReason: "payment_not_completed",
        updatedAt: new Date(),
      })
      .where(and(eq(bookings.id, booking.id), eq(bookings.status, "pending")))
      .returning({ id: bookings.id });
    if (updated) released += 1;
  }

  return released;
}
