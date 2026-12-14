import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/infrastructure/db/client";
import { bookings, collaboratorProfiles, users } from "@/infrastructure/db/schema";
import { sessionWindowConditions } from "@/modules/booking/session-query";
import {
  validateBookingStatusTransition,
  type BookingStatus,
  type BookingTransitionReasonCode,
} from "@/modules/booking/state-machine";
import { rethrowBookingOverlap } from "@/modules/booking/errors";

export const SessionStatusSchema = z.enum([
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "no_show",
]);

/**
 * A bound that normalizes outside years 0001–9999 is rejected before it reaches
 * SQL. An offset-bearing value near the minimum can convert to year 0000, which
 * PostgreSQL rejects; without this the API returned 500 instead of 400.
 */
const SessionBoundSchema = z
  .string()
  .datetime({ offset: true })
  .refine((value) => {
    const milliseconds = Date.parse(value);
    if (!Number.isFinite(milliseconds)) return false;
    const year = new Date(milliseconds).getUTCFullYear();
    return year >= 1 && year <= 9999;
  }, "session bound must normalize to a year PostgreSQL accepts (0001-9999)");

export const AdminSessionListQuerySchema = z.object({
  status: SessionStatusSchema.optional(),
  collaboratorId: z.string().uuid().optional(),
  from: SessionBoundSchema.optional(),
  to: SessionBoundSchema.optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export type AdminSessionListQuery = z.infer<typeof AdminSessionListQuerySchema>;

/**
 * Admin session list envelope. `total` counts every row matching the filters,
 * matching the collaborator branch's `meta.count` (ISS-302).
 */
export async function listSessionsForAdmin(options: AdminSessionListQuery) {
  const conditions = sessionWindowConditions({
    collaboratorId: options.collaboratorId,
    status: options.status,
    from: options.from ? new Date(options.from) : undefined,
    to: options.to ? new Date(options.to) : undefined,
  });
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db.transaction(
    async (tx) => {
      const rows = await tx
        .select()
        .from(bookings)
        .where(where)
        .orderBy(desc(bookings.scheduledStartAt))
        .limit(Math.min(Math.max(options.limit ?? 50, 1), 200))
        .offset(Math.max(options.offset ?? 0, 0));
      const totals = await tx.select({ value: count() }).from(bookings).where(where);
      return { rows, total: Number(totals[0]?.value ?? 0) };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

export async function getSessionForAdmin(bookingNumber: string) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, bookingNumber))
    .limit(1);
  return booking ?? null;
}

export type UpdateSessionResult =
  | { booking: typeof bookings.$inferSelect }
  | { error: "not_found" }
  | { error: "transition_denied"; reason: string; code?: BookingTransitionReasonCode };

/**
 * Applies a status transition through the booking state machine (review
 * finding F7): collaborators may only move confirmed sessions to
 * completed/no_show, admins are unrestricted. The actor role is required so
 * the policy is enforced server-side, not by UI option lists.
 */
export async function updateSessionStatus(
  bookingNumber: string,
  status: z.infer<typeof SessionStatusSchema>,
  collaboratorNotes: string | undefined,
  actor: { role: "customer" | "collaborator" | "admin" | "owner" },
): Promise<UpdateSessionResult> {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, bookingNumber))
    .limit(1);
  if (!booking) {
    return { error: "not_found" };
  }

  const transition = validateBookingStatusTransition(booking.status as BookingStatus, status, {
    role: actor.role,
    scheduledStartAt: booking.scheduledStartAt,
  });
  if (!transition.allowed) {
    return {
      error: "transition_denied",
      reason: transition.reason ?? "Transition not allowed",
      ...(transition.code ? { code: transition.code } : {}),
    };
  }

  let updated: typeof bookings.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(bookings)
      .set({
        status,
        ...(collaboratorNotes === undefined ? {} : { collaboratorNotes }),
        updatedAt: new Date(),
      })
      .where(eq(bookings.bookingNumber, bookingNumber))
      .returning();
  } catch (error) {
    rethrowBookingOverlap(error);
  }
  return updated ? { booking: updated } : { error: "not_found" };
}

export async function reassignSession(bookingNumber: string, collaboratorId: string) {
  // Parity with the web `assignBookingAction`: the assignee must be an EXISTING,
  // ACTIVE user whose role is collaborator. A profile row alone is not enough —
  // deactivated or demoted users must not receive sessions through the API.
  const [target] = await db
    .select({ role: users.role, isActive: users.isActive })
    .from(collaboratorProfiles)
    .innerJoin(users, eq(users.id, collaboratorProfiles.userId))
    .where(eq(collaboratorProfiles.userId, collaboratorId))
    .limit(1);

  if (!target) {
    return { error: "collaborator_not_found" as const };
  }
  if (target.role !== "collaborator" || !target.isActive) {
    return { error: "invalid_collaborator" as const };
  }

  let updated: typeof bookings.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(bookings)
      .set({ collaboratorId, updatedAt: new Date() })
      .where(eq(bookings.bookingNumber, bookingNumber))
      .returning();
  } catch (error) {
    rethrowBookingOverlap(error);
  }

  return updated ? { booking: updated } : { error: "session_not_found" as const };
}
