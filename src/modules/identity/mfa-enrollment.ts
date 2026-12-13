import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";
import { revokeOtherSessionsInTransaction } from "./service";
import {
  generateBase32Secret,
  secretHex,
  storedBase32Secret,
  verifyTOTPCode,
} from "./totp";

/**
 * Two-step MFA enrollment (ISS-314 / FE-MFA-AC-02).
 *
 * Beginning enrollment only writes a **pending** secret bound to the session
 * that supplied the password proof. Confirmation requires that same session and
 * a valid code, and moves the decoded key into the active column as hex (the
 * format the previous release reads) with a conditional update. Success,
 * cancellation, or a confirmation after expiry clears the pending pair, so a
 * replay or concurrent confirmation cannot revive or double-enable it.
 */
export const MFA_PENDING_TTL_MS = 10 * 60 * 1000;

export type ConfirmMfaResult = "confirmed" | "invalid" | "expired" | "session";

export interface MfaEnrollmentContext {
  /** `sessionLookupKey` of the session that presented the password. */
  sessionKey: string | null;
  /** The presented token, kept only to preserve the current session. */
  currentToken: string | null;
}

export function pendingMfaSecret(
  row: {
    mfaPendingSecret: string | null;
    mfaPendingExpiresAt: Date | null;
    mfaPendingSession?: string | null;
  },
  sessionKey: string | null,
  now: Date = new Date(),
): string | null {
  if (!row.mfaPendingSecret || !row.mfaPendingExpiresAt) return null;
  if ((row.mfaPendingSession ?? null) !== sessionKey) return null;
  return row.mfaPendingExpiresAt.getTime() > now.getTime() ? row.mfaPendingSecret : null;
}

export async function beginMfaEnrollment(
  userId: string,
  context: MfaEnrollmentContext,
  now: Date = new Date(),
): Promise<{ pendingSecret: string; expiresAt: Date }> {
  const pendingSecret = storedBase32Secret(generateBase32Secret());
  const expiresAt = new Date(now.getTime() + MFA_PENDING_TTL_MS);
  await db
    .update(users)
    .set({
      mfaPendingSecret: pendingSecret,
      mfaPendingExpiresAt: expiresAt,
      mfaPendingSession: context.sessionKey,
      updatedAt: now,
    })
    .where(eq(users.id, userId));
  return { pendingSecret, expiresAt };
}

export async function confirmMfaEnrollment(
  userId: string,
  code: string,
  context: MfaEnrollmentContext,
  now: Date = new Date(),
): Promise<ConfirmMfaResult> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        pendingSecret: users.mfaPendingSecret,
        pendingSession: users.mfaPendingSession,
        expiresAt: users.mfaPendingExpiresAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .for("update")
      .limit(1);

    if (!user?.pendingSecret || !user.expiresAt) return "expired";
    if ((user.pendingSession ?? null) !== context.sessionKey) return "session";

    if (user.expiresAt.getTime() <= now.getTime()) {
      // Clear only the expired pair we just read, so a newer enrollment started
      // in the meantime is not erased.
      await tx
        .update(users)
        .set({ mfaPendingSecret: null, mfaPendingExpiresAt: null, mfaPendingSession: null })
        .where(and(eq(users.id, userId), eq(users.mfaPendingSecret, user.pendingSecret)));
      return "expired";
    }

    if (!verifyTOTPCode(user.pendingSecret, code.trim())) return "invalid";

    const updated = await tx
      .update(users)
      .set({
        mfaEnabled: true,
        // Hex for rollback compatibility: the previous login verifier cannot
        // read the base32 storage form but reads these same bytes.
        mfaSecret: secretHex(user.pendingSecret),
        mfaPendingSecret: null,
        mfaPendingExpiresAt: null,
        mfaPendingSession: null,
        updatedAt: now,
      })
      .where(and(eq(users.id, userId), eq(users.mfaPendingSecret, user.pendingSecret)))
      .returning({ id: users.id });

    if (updated.length !== 1) return "expired";

    await revokeOtherSessionsInTransaction(tx, userId, context.currentToken);
    return "confirmed";
  });
}

/** Cancel only this session's pending enrollment; the active factor is untouched. */
export async function clearPendingMfaEnrollment(
  userId: string,
  context: MfaEnrollmentContext,
  now: Date = new Date(),
): Promise<void> {
  await db
    .update(users)
    .set({ mfaPendingSecret: null, mfaPendingExpiresAt: null, mfaPendingSession: null, updatedAt: now })
    .where(
      and(
        eq(users.id, userId),
        context.sessionKey === null
          ? isNull(users.mfaPendingSession)
          : eq(users.mfaPendingSession, context.sessionKey),
      ),
    );
}

/**
 * Disable only if the factor still matches the state the caller proved, so a
 * concurrent confirmation cannot be removed without a code for the new factor.
 * The session cleanup commits in the same transaction.
 */
export async function disableMfa(
  userId: string,
  context: MfaEnrollmentContext,
  expectedSecret: string | null,
  now: Date = new Date(),
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const updated = await tx
      .update(users)
      .set({
        mfaEnabled: false,
        mfaSecret: null,
        mfaPendingSecret: null,
        mfaPendingExpiresAt: null,
        mfaPendingSession: null,
        updatedAt: now,
      })
      .where(
        and(
          eq(users.id, userId),
          eq(users.mfaEnabled, true),
          expectedSecret ? eq(users.mfaSecret, expectedSecret) : isNull(users.mfaSecret),
        ),
      )
      .returning({ id: users.id });

    if (updated.length !== 1) return false;

    await revokeOtherSessionsInTransaction(tx, userId, context.currentToken);
    return true;
  });
}
