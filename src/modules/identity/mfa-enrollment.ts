import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";
import { generateBase32Secret, storedBase32Secret, verifyTOTPCode } from "./totp";

/**
 * Two-step MFA enrollment (ISS-314 / FE-MFA-AC-02).
 *
 * Beginning enrollment only writes a **pending** secret; it never enables the
 * factor. Confirmation requires a valid code and moves the pending value into
 * the active column conditionally, so a replay, a cancellation or a concurrent
 * confirmation cannot revive or double-enable an enrollment.
 */
export const MFA_PENDING_TTL_MS = 10 * 60 * 1000;

export type ConfirmMfaResult = "confirmed" | "invalid" | "expired";

export function pendingMfaSecret(
  row: { mfaPendingSecret: string | null; mfaPendingExpiresAt: Date | null },
  now: Date = new Date(),
): string | null {
  if (!row.mfaPendingSecret || !row.mfaPendingExpiresAt) return null;
  return row.mfaPendingExpiresAt.getTime() > now.getTime() ? row.mfaPendingSecret : null;
}

export async function beginMfaEnrollment(
  userId: string,
  now: Date = new Date(),
): Promise<{ pendingSecret: string; expiresAt: Date }> {
  const pendingSecret = storedBase32Secret(generateBase32Secret());
  const expiresAt = new Date(now.getTime() + MFA_PENDING_TTL_MS);
  await db
    .update(users)
    .set({ mfaPendingSecret: pendingSecret, mfaPendingExpiresAt: expiresAt, updatedAt: now })
    .where(eq(users.id, userId));
  return { pendingSecret, expiresAt };
}

export async function confirmMfaEnrollment(
  userId: string,
  code: string,
  now: Date = new Date(),
): Promise<ConfirmMfaResult> {
  const [user] = await db
    .select({
      pendingSecret: users.mfaPendingSecret,
      expiresAt: users.mfaPendingExpiresAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const pending = user
    ? pendingMfaSecret(
        { mfaPendingSecret: user.pendingSecret, mfaPendingExpiresAt: user.expiresAt },
        now,
      )
    : null;
  if (!pending) return "expired";
  if (!verifyTOTPCode(pending, code.trim())) return "invalid";

  const updated = await db
    .update(users)
    .set({
      mfaEnabled: true,
      mfaSecret: pending,
      mfaPendingSecret: null,
      mfaPendingExpiresAt: null,
      updatedAt: now,
    })
    .where(and(eq(users.id, userId), eq(users.mfaPendingSecret, pending)))
    .returning({ id: users.id });

  return updated.length === 1 ? "confirmed" : "expired";
}

/** Cancel or replace clears the pending pair; the active factor is untouched. */
export async function clearPendingMfaEnrollment(
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  await db
    .update(users)
    .set({ mfaPendingSecret: null, mfaPendingExpiresAt: null, updatedAt: now })
    .where(eq(users.id, userId));
}

/** Disabling clears both the active and any pending factor in one statement. */
export async function disableMfa(userId: string, now: Date = new Date()): Promise<void> {
  await db
    .update(users)
    .set({
      mfaEnabled: false,
      mfaSecret: null,
      mfaPendingSecret: null,
      mfaPendingExpiresAt: null,
      updatedAt: now,
    })
    .where(eq(users.id, userId));
}
