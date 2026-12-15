import { DomainError } from "@/infrastructure/errors/domain-error";
import crypto from "node:crypto";
import { db, type Database, type DrizzleTx } from "@/infrastructure/db/client";
import {
  collaboratorProfiles,
  collaboratorAvailability,
  availabilityExceptions,
  bookingConfigs,
  bookings,
  orders,
  productVariants,
  users,
} from "@/infrastructure/db/schema";
import { eq, and, gte, lte, asc, inArray } from "drizzle-orm";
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
    .select({ config: bookingConfigs })
    .from(bookingConfigs)
    .innerJoin(productVariants, eq(bookingConfigs.variantId, productVariants.id))
    .where(and(eq(bookingConfigs.variantId, variantId), eq(productVariants.isActive, true)))
    .limit(1);

  return config?.config ?? null;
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
        .select({ currency: productVariants.currency, active: productVariants.isActive })
        .from(productVariants)
        .where(eq(productVariants.id, params.variantId))
        .for("share")
        .limit(1);
      // Availability/configuration reads are not authorization. Retirement
      // conflicts with this share lock, held until the new hold commits.
      if (!variant?.active) throw new DomainError("not_found", "Booking variant not found.");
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
  bookingId: string;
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
    if (!booking || booking.id !== params.bookingId || booking.userId !== params.userId) {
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
function assertBookingOwnership(
  booking: { userId: string | null },
  params: { userId: string; role: string },
): void {
  if (params.role !== "customer") return;
  if (booking.userId !== params.userId) {
    throw new DomainError("not_found", "Booking not found");
  }
}

export async function rescheduleBooking(params: {
  bookingNumber: string;
  newStartAt: Date;
  newEndAt: Date;
  userId: string;
  role: "customer" | "collaborator" | "admin" | "owner";
}) {
  assertValidBookingWindow(params.newStartAt, params.newEndAt);
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, params.bookingNumber))
    .limit(1);

  if (!booking) throw new DomainError("not_found", "Booking not found");
  assertBookingOwnership(booking, params);

  const transition = validateBookingStatusTransition(booking.status as any, "confirmed", {
    role: params.role,
    scheduledStartAt: booking.scheduledStartAt,
  });

  if (!transition.allowed) {
    throw new DomainError("booking_conflict", transition.reason || "Reschedule not allowed.");
  }

  let updated: typeof bookings.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(bookings)
      .set({
        scheduledStartAt: params.newStartAt,
        scheduledEndAt: params.newEndAt,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id))
      .returning();
  } catch (error) {
    rethrowBookingOverlap(error);
  }

  if (updated) {
    await dispatchBookingLifecycleEmail("booking_rescheduled", updated);
  }

  return updated;
}

export async function cancelBooking(params: {
  bookingNumber: string;
  reason?: string;
  userId: string;
  role: "customer" | "collaborator" | "admin" | "owner";
}) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, params.bookingNumber))
    .limit(1);

  if (!booking) throw new DomainError("not_found", "Booking not found");
  assertBookingOwnership(booking, params);

  const transition = validateBookingStatusTransition(booking.status as any, "cancelled", {
    role: params.role,
    scheduledStartAt: booking.scheduledStartAt,
  });

  if (!transition.allowed) {
    throw new DomainError("booking_conflict", transition.reason || "Cancellation not allowed.");
  }

  const [updated] = await db
    .update(bookings)
    .set({
      status: "cancelled",
      customerNotes: params.reason
        ? `Cancellation reason: ${params.reason}`
        : booking.customerNotes,
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, booking.id))
    .returning();

  if (updated) {
    await dispatchBookingLifecycleEmail("booking_cancelled", updated);
  }

  return updated;
}
