"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { localePath, storefrontLocale } from "@/i18n/paths";
import { db } from "@/infrastructure/db/client";
import { users, bookings, orders, jobs } from "@/infrastructure/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentSessionToken, getCurrentUser } from "@/modules/auth/service";
import { revokeSessions } from "@/modules/auth/session-security";
import { hashPassword } from "@/modules/identity/password";
import { verifyCurrentCredentials } from "@/modules/identity/reauth";
import {
  changePasswordAndRevokeOtherSessions,
  sessionLookupKey,
} from "@/modules/identity/service";
import {
  beginMfaEnrollment,
  clearPendingMfaEnrollment,
  confirmMfaEnrollment,
  disableMfa,
  type MfaEnrollmentContext,
} from "@/modules/identity/mfa-enrollment";
import { storedBase32Secret } from "@/modules/identity/totp";
import { consumeRateLimit } from "@/modules/rate-limit/service";
import { assertCan, isStaff, ASSIGNABLE_ROLES, type UserRole } from "@/modules/auth/permissions";
import {
  changeUserRole,
  OwnerGovernanceError,
  recordAuditEvent,
} from "@/modules/authorization/owner-governance";
import {
  validateBookingStatusTransition,
  type BookingStatus,
} from "@/modules/booking/state-machine";
import { rethrowBookingOverlap } from "@/modules/booking/errors";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { collaboratorService, WeeklyWindowInput } from "@/modules/collaborators/service";
import { parseAvailabilityForm } from "@/modules/collaborators/availability-windows";
import { defaultWorker } from "@/modules/jobs/worker";
import "@/modules/jobs/register-handlers";
import { jobService } from "@/modules/jobs/service";
import { SKIPPED_BUDGET_ERROR } from "@/modules/ai-deliverables/service";

/**
 * Revalidate the admin order surfaces (list + detail, both locales) after an
 * order mutation. The detail route is keyed by orderNumber, so resolve it from
 * the orderId when available. Shared by assign/status actions (ISS-117).
 */
async function revalidateOrderSurfaces(orderId?: string): Promise<void> {
  for (const locale of ["en", "es-MX"]) {
    revalidatePath(`/${locale}/admin/orders`);
    revalidatePath(`/${locale}/admin/my-orders`);
  }
  if (orderId) {
    const [order] = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    if (order) {
      for (const locale of ["en", "es-MX"]) {
        revalidatePath(`/${locale}/admin/orders/${order.orderNumber}`);
      }
    }
  }
}

export async function revokeUserSessionsAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "users:manage");
  const userId = String(formData.get("userId") || "");
  if (!userId) throw new Error("User ID is required");
  const actorToken = await getCurrentSessionToken();
  await revokeSessions({ actor, actorToken, targetUserId: userId });
  revalidatePath("/en/admin/users");
  revalidatePath("/es-MX/admin/users");
}

export async function revokeAllSessionsAction(): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "users:manage");
  const actorToken = await getCurrentSessionToken();
  await revokeSessions({ actor, actorToken });
  revalidatePath("/en/admin/users");
  revalidatePath("/es-MX/admin/users");
}

export async function updateUserRoleAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "users:manage");
  if (!actor) return;

  const targetUserId = String(formData.get("userId") || "");
  const nextRole = String(formData.get("role") || "") as UserRole;

  if (!targetUserId || !ASSIGNABLE_ROLES.includes(nextRole)) {
    return;
  }

  const actorToken = await getCurrentSessionToken();

  try {
    await changeUserRole({
      actorUserId: actor.id,
      actorRole: actor.role,
      actorToken,
      targetUserId,
      nextRole,
    });
  } catch (error) {
    if (
      error instanceof OwnerGovernanceError &&
      (error.code === "forbidden" || error.code === "last_owner")
    ) {
      await recordAuditEvent({
        actorUserId: actor.id,
        action: "user.role_change_denied",
        entityType: "user",
        entityId: targetUserId,
        before: null,
        after: { attemptedRole: nextRole, reason: error.message },
      });
    }
    throw error;
  }

  if (nextRole === "collaborator" || nextRole === "admin") {
    await collaboratorService.ensureCollaboratorProfile(targetUserId);
  }

  revalidatePath("/en/admin/users");
  revalidatePath("/es-MX/admin/users");
}

export async function assignOrderAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "orders:assign");

  const orderId = String(formData.get("orderId") || "");
  const rawAssignee = String(formData.get("collaboratorId") || "").trim();
  const collaboratorId = rawAssignee === "" ? null : rawAssignee;

  if (!orderId || !actor) return;

  await collaboratorService.assignOrder(actor, orderId, collaboratorId);

  await revalidateOrderSurfaces(orderId);
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "orders:update_assigned");

  const orderId = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "fulfilled") as
    "paid" | "fulfilled" | "cancelled";

  if (!orderId || !actor) return;

  await collaboratorService.updateAssignedOrderStatus(actor, orderId, status);

  await revalidateOrderSurfaces(orderId);
}

export async function saveCollaboratorProfileAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:manage_own_schedule");
  if (!actor) return;

  const displayName = String(formData.get("displayName") || "Collaborator").trim();
  const bio = String(formData.get("bio") || "").trim();
  const timezone = String(formData.get("timezone") || "America/New_York").trim();
  const preferencePresent = formData.get("isAcceptingBookingsPresent") === "1";
  const isAcceptingBookings = preferencePresent
    ? formData.get("isAcceptingBookings") === "on"
    : undefined;

  await collaboratorService.updateCollaboratorProfile(actor.id, {
    displayName,
    bio,
    timezone,
    isAcceptingBookings,
  });

  revalidatePath("/en/admin/my-profile");
  revalidatePath("/es-MX/admin/my-profile");
  revalidatePath("/en/admin/my-calendar");
  revalidatePath("/es-MX/admin/my-calendar");
}

export async function saveCollaboratorAvailabilityAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:manage_own_schedule");
  if (!actor) return;

  // Parse and validate EVERY enabled day before touching storage.
  //
  // `replaceWeeklyAvailability` deletes all of a collaborator's rows and then
  // inserts what it is given, so a single bad value used to erase that day's
  // availability silently (the old code only pushed a window when
  // `end > start`, and dropped the day otherwise). A malformed entry is a
  // correctable input error, not a reason to delete a schedule.
  const { windows, invalidDays } = parseAvailabilityForm(formData);

  if (invalidDays.length > 0) {
    // Nothing has been written. Leave the saved schedule exactly as it was and
    // surface which days need fixing.
    throw new Error(
      `Invalid availability for ${invalidDays.join(", ")}: use HH:MM with the end after the start`,
    );
  }

  await collaboratorService.replaceWeeklyAvailability(actor.id, windows);

  revalidatePath("/en/admin/my-calendar");
  revalidatePath("/es-MX/admin/my-calendar");
}

export async function addAvailabilityExceptionAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:manage_own_schedule");
  if (!actor) return;

  const dateStr = String(formData.get("date") || "").trim();
  const type = String(formData.get("type") || "blocked") as "blocked" | "custom_open";
  const reason = String(formData.get("reason") || "").trim();

  if (!dateStr) return;

  const startsAt = new Date(`${dateStr}T00:00:00.000Z`);
  const endsAt = new Date(`${dateStr}T23:59:59.999Z`);

  await collaboratorService.addException(actor.id, {
    startsAt,
    endsAt,
    type,
    reason,
  });

  revalidatePath("/en/admin/my-calendar");
  revalidatePath("/es-MX/admin/my-calendar");
}

export async function deleteAvailabilityExceptionAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:manage_own_schedule");
  if (!actor) return;

  const exceptionId = String(formData.get("exceptionId") || "");
  if (!exceptionId) return;

  await collaboratorService.removeException(actor.id, exceptionId);

  revalidatePath("/en/admin/my-calendar");
  revalidatePath("/es-MX/admin/my-calendar");
}

async function performUpdateBookingSessionStatusAction(
  formData: FormData,
): Promise<void | "booking_conflict"> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:conduct_session");
  if (!actor) return;

  const bookingId = String(formData.get("bookingId") || "");
  const status = String(formData.get("status") || "completed");
  const collaboratorNotes = String(formData.get("collaboratorNotes") || "").trim();

  if (!bookingId) return;

  const BOOKING_STATUSES: BookingStatus[] = [
    "pending",
    "confirmed",
    "completed",
    "cancelled",
    "no_show",
  ];
  if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
    throw new Error(`Invalid booking status: ${status}`);
  }

  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!booking) return;

  if (!isStaff(actor.role) && booking.collaboratorId !== actor.id) {
    throw new Error("Forbidden: session belongs to another collaborator");
  }

  // The booking state machine owns transition policy (review finding F7):
  // collaborators may only move confirmed sessions to completed/no_show,
  // admins are unrestricted. Previously this action wrote any status string
  // straight to the column.
  const transition = validateBookingStatusTransition(
    booking.status as BookingStatus,
    status as BookingStatus,
    { role: actor.role, scheduledStartAt: booking.scheduledStartAt },
  );
  if (!transition.allowed) {
    throw new Error(transition.reason ?? "Transition not allowed");
  }

  try {
    await db
      .update(bookings)
      .set({
        status,
        collaboratorNotes: collaboratorNotes || booking.collaboratorNotes,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, bookingId));
  } catch (error) {
    try {
      rethrowBookingOverlap(error);
    } catch (mappedError) {
      if (mappedError instanceof DomainError && mappedError.code === "booking_conflict") {
        return "booking_conflict";
      }
      throw mappedError;
    }
  }

  revalidatePath("/en/admin/my-sessions");
  revalidatePath("/es-MX/admin/my-sessions");
  revalidatePath("/en/admin/bookings");
  revalidatePath("/es-MX/admin/bookings");
  revalidatePath("/en/admin/sessions");
  revalidatePath("/es-MX/admin/sessions");
}

/** Admin sessions form variant returns a stable conflict code for inline feedback. */
export async function updateBookingSessionStatusAction(
  formData: FormData,
): Promise<void | "booking_conflict"> {
  return performUpdateBookingSessionStatusAction(formData);
}

/** Collaborator portal keeps its existing void form-action contract. */
export async function updateCollaboratorBookingSessionStatusAction(
  formData: FormData,
): Promise<void> {
  const result = await performUpdateBookingSessionStatusAction(formData);
  if (result === "booking_conflict") {
    throw new DomainError("booking_conflict", "Selected time slot is no longer available.");
  }
}

/**
 * Assign or reassign a booking session to a collaborator
 * (ISS-117 DASH-P2-AC-01). Admin-only (`bookings:manage_all`); the assignee
 * must be an active collaborator. Sessions carry no monetary fields — the
 * surface is operational by construction (DASH-P23-AC-04).
 */
export async function assignBookingAction(formData: FormData): Promise<void | "booking_conflict"> {
  const actor = await getCurrentUser();
  assertCan(actor, "bookings:manage_all");

  const bookingId = String(formData.get("bookingId") || "");
  const collaboratorId = String(formData.get("collaboratorId") || "");
  if (!bookingId || !collaboratorId) {
    throw new Error("bookingId and collaboratorId are required");
  }

  const [target] = await db
    .select({ id: users.id, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.id, collaboratorId))
    .limit(1);
  if (!target || target.role !== "collaborator" || !target.isActive) {
    throw new Error("Forbidden: assignee must be an active collaborator");
  }

  try {
    await db
      .update(bookings)
      .set({ collaboratorId, updatedAt: new Date() })
      .where(eq(bookings.id, bookingId));
  } catch (error) {
    try {
      rethrowBookingOverlap(error);
    } catch (mappedError) {
      if (mappedError instanceof DomainError && mappedError.code === "booking_conflict") {
        return "booking_conflict";
      }
      throw mappedError;
    }
  }

  revalidatePath("/en/admin/sessions");
  revalidatePath("/es-MX/admin/sessions");
  revalidatePath("/en/admin/my-sessions");
  revalidatePath("/es-MX/admin/my-sessions");
}

/**
 * Retry a failed job by re-enqueueing it through the existing jobs service
 * (ISS-117 DASH-P3-AC-01): a fresh pending job row is created with the
 * failed job's queue/name/payload and a full attempt budget. The failed
 * record is retained for audit — no new queue semantics. Admin-only
 * (`jobs:manage`).
 */
export async function retryJobAction(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "jobs:manage");

  const jobId = String(formData.get("jobId") || "");
  if (!jobId) {
    throw new Error("jobId is required");
  }

  const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (!job) {
    throw new Error("Job not found");
  }
  if (job.status !== "failed") {
    throw new Error("Only failed jobs can be retried");
  }

  // ISS-157: a budget refusal is terminal by design. Re-enqueueing it here would
  // bypass the spend cap; the operator must raise the budget instead.
  if (job.lastError?.startsWith(SKIPPED_BUDGET_ERROR)) {
    throw new Error(
      `Job ${job.id} was skipped for LLM budget reasons and must not be retried; raise LLM_DAILY_TOKEN_BUDGET or LLM_MAX_TOKENS_PER_ORDER instead.`,
    );
  }

  await jobService.enqueue(job.queue, job.name, job.payload);

  revalidatePath("/en/admin/jobs");
  revalidatePath("/es-MX/admin/jobs");
  revalidatePath("/en/admin");
  revalidatePath("/es-MX/admin");
}

export async function drainJobsAction(): Promise<void> {
  const actor = await getCurrentUser();
  assertCan(actor, "jobs:manage");

  await defaultWorker.drainAllQueues();

  revalidatePath("/en/admin/jobs");
  revalidatePath("/es-MX/admin/jobs");
}

function revalidateAccountSecurity(): void {
  for (const locale of ["en", "es-MX"]) {
    revalidatePath(`/${locale}/account`);
  }
}

/** Security actions report through bounded query flags, never through state. */
function accountSecurityRedirect(locale: string, params: Record<string, string>): never {
  redirect(localePath(locale, `/account?tab=security&${new URLSearchParams(params)}`));
}

function securityFields(formData: FormData) {
  return {
    locale: storefrontLocale(formData.get("locale")),
    currentPassword: String(formData.get("currentPassword") || ""),
    totpCode: String(formData.get("totpCode") || ""),
  };
}

/** Binds a pending enrollment to the session that just proved the password. */
async function enrollmentContext(): Promise<MfaEnrollmentContext> {
  const currentToken = await getCurrentSessionToken();
  return { currentToken, sessionKey: currentToken ? sessionLookupKey(currentToken) : null };
}

/**
 * The limiter is a security control here, not a spam filter: a missing decision
 * (its store is unavailable) denies rather than permitting unbounded guesses.
 */
async function securityAllowed(scope: "password_change" | "mfa_setup" | "mfa_verify", userId: string) {
  const decision = await consumeRateLimit(scope, `user:${userId}`);
  return Boolean(decision?.allowed);
}

/**
 * Password change requires the current password and, when a factor is enabled,
 * a current code (ISS-314). Other sessions are revoked after the change.
 */
export async function changeCustomerPasswordAction(formData: FormData): Promise<void> {
  const { locale, currentPassword, totpCode } = securityFields(formData);
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  const newPassword = String(formData.get("newPassword") || "");
  if (newPassword.length < 8) {
    accountSecurityRedirect(locale, { securityError: "password" });
  }

  if (!(await securityAllowed("password_change", actor.id))) {
    accountSecurityRedirect(locale, { securityError: "rate_limited" });
  }

  const proof = await verifyCurrentCredentials({
    userId: actor.id,
    password: currentPassword,
    totpCode,
  });
  if (!proof.ok) {
    accountSecurityRedirect(locale, { securityError: "reauth" });
  }

  const passwordHash = await hashPassword(newPassword);
  await changePasswordAndRevokeOtherSessions({
    userId: actor.id,
    passwordHash,
    currentToken: (await enrollmentContext()).currentToken,
  });
  revalidateAccountSecurity();
  accountSecurityRedirect(locale, { securityNotice: "password" });
}

/**
 * Step 1 of enrollment/replacement: prove the current credentials, then store a
 * pending secret. Nothing is enabled until `confirmMfaSetupAction` sees a valid
 * code; an existing factor stays active while a replacement is pending.
 */
export async function beginMfaSetupAction(formData: FormData): Promise<void> {
  const { locale, currentPassword, totpCode } = securityFields(formData);
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  if (!(await securityAllowed("mfa_setup", actor.id))) {
    accountSecurityRedirect(locale, { securityError: "rate_limited" });
  }

  const proof = await verifyCurrentCredentials({
    userId: actor.id,
    password: currentPassword,
    totpCode,
  });
  if (!proof.ok) {
    accountSecurityRedirect(locale, { securityError: "reauth" });
  }

  const started = await beginMfaEnrollment(actor.id, await enrollmentContext());
  if (!started) {
    accountSecurityRedirect(locale, { securityError: "reauth" });
  }
  revalidateAccountSecurity();
  accountSecurityRedirect(locale, { mfaSetup: "1" });
}

/** Step 2: a valid code enables the pending factor exactly once. */
export async function confirmMfaSetupAction(formData: FormData): Promise<void> {
  const locale = storefrontLocale(formData.get("locale"));
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  const context = await enrollmentContext();
  if (!(await securityAllowed("mfa_verify", actor.id))) {
    accountSecurityRedirect(locale, { securityError: "rate_limited" });
  }

  const result = await confirmMfaEnrollment(
    actor.id,
    String(formData.get("totpCode") || ""),
    context,
  );
  if (result === "invalid") {
    accountSecurityRedirect(locale, { mfaSetup: "1", securityError: "code" });
  }
  if (result === "session") {
    accountSecurityRedirect(locale, { securityError: "session" });
  }
  if (result === "expired") {
    accountSecurityRedirect(locale, { securityError: "expired" });
  }

  // Confirmation revoked the other sessions in its own transaction.
  revalidateAccountSecurity();
  accountSecurityRedirect(locale, { securityNotice: "mfa_enabled" });
}

export async function cancelMfaSetupAction(formData: FormData): Promise<void> {
  const locale = storefrontLocale(formData.get("locale"));
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  const submitted = String(formData.get("pendingSecret") || "").trim();
  const expected = submitted
    ? submitted.startsWith("base32:")
      ? submitted
      : storedBase32Secret(submitted)
    : null;
  const cleared = await clearPendingMfaEnrollment(
    actor.id,
    await enrollmentContext(),
    expected,
  );
  if (!cleared) {
    accountSecurityRedirect(locale, { securityError: "expired" });
  }
  revalidateAccountSecurity();
  accountSecurityRedirect(locale, { securityNotice: "mfa_cancelled" });
}

/** Disabling requires the password and the current factor (ISS-314 AC-03). */
export async function disableMfaAction(formData: FormData): Promise<void> {
  const { locale, currentPassword, totpCode } = securityFields(formData);
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  const context = await enrollmentContext();
  if (!(await securityAllowed("mfa_verify", actor.id))) {
    accountSecurityRedirect(locale, { securityError: "rate_limited" });
  }

  const proof = await verifyCurrentCredentials({
    userId: actor.id,
    password: currentPassword,
    totpCode,
  });
  if (!proof.ok) {
    accountSecurityRedirect(locale, { securityError: "reauth" });
  }

  const disabled = await disableMfa(
    actor.id,
    context,
    proof.mfaEnabled ? proof.mfaSecret : null,
  );
  if (!disabled) {
    // The factor changed between proof and write; the proof no longer names it.
    accountSecurityRedirect(locale, { securityError: "reauth" });
  }
  revalidateAccountSecurity();
  accountSecurityRedirect(locale, { securityNotice: "mfa_disabled" });
}
