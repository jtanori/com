import { createHash } from "node:crypto";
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
 * that supplied the password proof and to the active factor it started from.
 * Confirmation requires the same session, an unchanged factor, and a valid
 * code, then moves the decoded key into the active column as hex (the format
 * the previous release reads) with a conditional update. Success, cancellation,
 * or a confirmation after expiry clears the pending pair. Writes require an
 * active account, so a setup that raced account deletion cannot repopulate the
 * anonymized row.
 */
export const MFA_PENDING_TTL_MS = 10 * 60 * 1000;

export type ConfirmMfaResult = "confirmed" | "invalid" | "expired" | "session";

/**
 * Fingerprint of the active factor, not a copy of it. Confirmation compares the
 * fingerprint, so a pending row never holds a second usable seed (relevant to
 * retention and to an older release that cannot clear these columns).
 */
function factorFingerprint(secret: string | null): string | null {
  return secret ? createHash("sha256").update(secret).digest("hex") : null;
}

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
): Promise<{ pendingSecret: string; expiresAt: Date } | null> {
  const pendingSecret = storedBase32Secret(generateBase32Secret());
  const expiresAt = new Date(now.getTime() + MFA_PENDING_TTL_MS);

  return db.transaction(async (tx) => {
    const [current] = await tx
      .select({ isActive: users.isActive, mfaSecret: users.mfaSecret })
      .from(users)
      .where(eq(users.id, userId))
      .for("update")
      .limit(1);
    if (!current?.isActive) return null;

    await tx
      .update(users)
      .set({
        mfaPendingSecret: pendingSecret,
        mfaPendingExpiresAt: expiresAt,
        mfaPendingSession: context.sessionKey,
        mfaPendingBaseHash: factorFingerprint(current.mfaSecret),
        updatedAt: now,
      })
      .where(and(eq(users.id, userId), eq(users.isActive, true)));
    return { pendingSecret, expiresAt };
  });
}

export async function confirmMfaEnrollment(
  userId: string,
  code: string,
  context: MfaEnrollmentContext,
): Promise<ConfirmMfaResult> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        isActive: users.isActive,
        activeSecret: users.mfaSecret,
        pendingSecret: users.mfaPendingSecret,
        pendingSession: users.mfaPendingSession,
        pendingBaseHash: users.mfaPendingBaseHash,
        expiresAt: users.mfaPendingExpiresAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .for("update")
      .limit(1);

    // Read the deadline after the row lock is held. A request admitted just
    // before expiry can otherwise wait on the lock and activate past the bound.
    const checkedAt = new Date();

    if (!user?.pendingSecret || !user.expiresAt) return "expired";
    if (!user.isActive) return "expired";
    if ((user.pendingSession ?? null) !== context.sessionKey) return "session";
    // A factor change after the setup began (the previous release's toggle does
    // not clear pending rows) invalidates this enrollment.
    if ((user.pendingBaseHash ?? null) !== factorFingerprint(user.activeSecret)) return "expired";

    if (user.expiresAt.getTime() <= checkedAt.getTime()) {
      // Clear only the expired pair we just read, so a newer enrollment started
      // in the meantime is not erased.
      await tx
        .update(users)
        .set({
          mfaPendingSecret: null,
          mfaPendingExpiresAt: null,
          mfaPendingSession: null,
          mfaPendingBaseHash: null,
        })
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
        mfaPendingBaseHash: null,
        updatedAt: checkedAt,
      })
      .where(and(eq(users.id, userId), eq(users.mfaPendingSecret, user.pendingSecret)))
      .returning({ id: users.id });

    if (updated.length === 0) return "expired";

    await revokeOtherSessionsInTransaction(tx, userId, context.currentToken);
    return "confirmed";
  });
}

/**
 * Cancel only the enrollment the form was rendered for, in this session. A late
 * cancel from an older tab cannot clear a newer setup.
 */
export async function clearPendingMfaEnrollment(
  userId: string,
  context: MfaEnrollmentContext,
  expectedStoredSecret: string | null,
  now: Date = new Date(),
): Promise<boolean> {
  if (!expectedStoredSecret) return false;
  const cleared = await db
    .update(users)
    .set({
      mfaPendingSecret: null,
      mfaPendingExpiresAt: null,
      mfaPendingSession: null,
      mfaPendingBaseHash: null,
      updatedAt: now,
    })
    .where(
      and(
        eq(users.id, userId),
        eq(users.isActive, true),
        eq(users.mfaPendingSecret, expectedStoredSecret),
        context.sessionKey === null
          ? isNull(users.mfaPendingSession)
          : eq(users.mfaPendingSession, context.sessionKey),
      ),
    )
    .returning({ id: users.id });
  return cleared.length > 0;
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
        mfaPendingBaseHash: null,
        updatedAt: now,
      })
      .where(
        and(
          eq(users.id, userId),
          eq(users.isActive, true),
          eq(users.mfaEnabled, true),
          expectedSecret ? eq(users.mfaSecret, expectedSecret) : isNull(users.mfaSecret),
        ),
      )
      .returning({ id: users.id });

    if (updated.length === 0) return false;

    await revokeOtherSessionsInTransaction(tx, userId, context.currentToken);
    return true;
  });
}
