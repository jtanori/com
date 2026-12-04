import { createHash, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { adminAuditLog, users } from "@/infrastructure/db/schema";
import {
  AUDIT_ACTIONS,
  countAllOwners,
  lockOwnerGovernanceRow,
} from "./owner-governance";

/**
 * Vercel-safe owner bootstrap (ISS-124 §D).
 *
 * The primary bootstrap path is a one-time in-app claim at `/[locale]/owner-setup`:
 * the operator sets `OWNER_SETUP_TOKEN` (32+ random bytes), signs in (or
 * registers), and claims. Once any owner exists the route 404s and the token
 * is inert; the operator then removes the env var and redeploys.
 *
 * Security rules implemented here:
 * - The token is compared as SHA-256 digests with `timingSafeEqual` — never
 *   with `===`, never logged, never exposed to the client.
 * - Attempts are rate-limited per user id and per IP (in-process window;
 *   Vercel instances are independent, which is acceptable for a one-shot
 *   bootstrap that also fails closed on the zero-owner invariant).
 * - The zero-owner invariant is re-checked *inside* the transaction under the
 *   governance row lock, so two concurrent claims cannot both succeed.
 */

export interface OwnerSetupConfig {
  token: string | null;
  email: string | null;
}

export function getOwnerSetupConfig(): OwnerSetupConfig {
  const token = process.env.OWNER_SETUP_TOKEN?.trim() || null;
  const email = process.env.OWNER_SETUP_EMAIL?.trim().toLowerCase() || null;
  return { token, email };
}

export function isOwnerSetupConfigured(): boolean {
  return getOwnerSetupConfig().token !== null;
}

/** SHA-256 digest of a string (hex-free Buffer; digests are fixed-length so timingSafeEqual is safe). */
export function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time token comparison over SHA-256 digests (ISS-124 security rule). */
export function setupTokensEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256Digest(a), sha256Digest(b));
}

export function verifyOwnerSetupToken(
  submitted: string | null | undefined,
  configured: string | null
): boolean {
  if (!configured || !submitted) return false;
  // Trim only tolerates paste artifacts (trailing newline/space); the
  // configured value is compared as-is after its own trim at config load.
  return setupTokensEqual(submitted.trim(), configured);
}

/** Case-insensitive match of the account email against the optional OWNER_SETUP_EMAIL. */
export function matchesOwnerSetupEmail(
  userEmail: string,
  configuredEmail: string | null
): boolean {
  if (!configuredEmail) return true;
  return userEmail.trim().toLowerCase() === configuredEmail;
}

// ---------------------------------------------------------------------------
// Rate limiting (in-process; keys are `user:<id>` / `ip:<address>`)
// ---------------------------------------------------------------------------

const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES_PER_WINDOW = 5;

const claimFailures = new Map<string, number[]>();

function recentFailureCount(key: string, now: number): number {
  const stamps = claimFailures.get(key);
  if (!stamps) return 0;
  const fresh = stamps.filter((ts) => now - ts < FAILURE_WINDOW_MS);
  if (fresh.length === 0) {
    claimFailures.delete(key);
    return 0;
  }
  claimFailures.set(key, fresh);
  return fresh.length;
}

export function isClaimRateLimited(keys: string[], now = Date.now()): boolean {
  return keys.some((key) => recentFailureCount(key, now) >= MAX_FAILURES_PER_WINDOW);
}

export function recordClaimFailure(keys: string[], now = Date.now()): void {
  for (const key of keys) {
    const stamps = claimFailures.get(key) ?? [];
    stamps.push(now);
    claimFailures.set(key, stamps);
  }
}

/** Test-only: clear all recorded failures. */
export function resetClaimRateLimit(): void {
  claimFailures.clear();
}

// ---------------------------------------------------------------------------
// Claim flow
// ---------------------------------------------------------------------------

export type ClaimErrorCode =
  | "unauthenticated"
  | "not_configured"
  | "owner_exists"
  | "rate_limited"
  | "invalid_token"
  | "email_mismatch";

export type ClaimResult = { ok: true } | { ok: false; error: ClaimErrorCode };

class OwnerExistsConflict extends Error {
  constructor() {
    super("An owner already exists");
    this.name = "OwnerExistsConflict";
  }
}

export async function claimOwnership(params: {
  userId: string;
  userEmail: string;
  submittedToken: string;
  ip?: string | null;
}): Promise<ClaimResult> {
  const config = getOwnerSetupConfig();
  if (!config.token) {
    return { ok: false, error: "not_configured" };
  }

  // 1. Rate-limit by user id and IP before touching credentials.
  const rateLimitKeys = [`user:${params.userId}`];
  if (params.ip) rateLimitKeys.push(`ip:${params.ip}`);
  if (isClaimRateLimited(rateLimitKeys)) {
    return { ok: false, error: "rate_limited" };
  }

  // 2. Cheap pre-checks (the authoritative re-check happens inside the lock).
  const [user] = await db
    .select({ id: users.id, email: users.email, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);
  if (!user || !user.isActive) {
    return { ok: false, error: "unauthenticated" };
  }
  if ((await countAllOwners()) > 0) {
    return { ok: false, error: "owner_exists" };
  }

  // 3. Credential checks; failures count against the rate limit. The token is
  //    never logged or included in any persisted value.
  if (!verifyOwnerSetupToken(params.submittedToken, config.token)) {
    recordClaimFailure(rateLimitKeys);
    return { ok: false, error: "invalid_token" };
  }
  if (!matchesOwnerSetupEmail(user.email, config.email)) {
    recordClaimFailure(rateLimitKeys);
    return { ok: false, error: "email_mismatch" };
  }

  // 4. Transactional claim: lock the governance row, re-check the zero-owner
  //    invariant, promote, audit — atomically.
  try {
    await db.transaction(async (tx) => {
      await lockOwnerGovernanceRow(tx);

      const [locked] = await tx
        .select({
          id: users.id,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!locked || !locked.isActive) {
        throw new OwnerExistsConflict();
      }

      const owners = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, "owner"));
      if (owners.length > 0) {
        throw new OwnerExistsConflict();
      }

      await tx
        .update(users)
        .set({ role: "owner", updatedAt: new Date() })
        .where(eq(users.id, locked.id));

      await tx.insert(adminAuditLog).values({
        // The claiming user is their own actor for the bootstrap event.
        actorUserId: locked.id,
        action: AUDIT_ACTIONS.ownerBootstrap,
        entityType: "user",
        entityId: locked.id,
        before: { email: locked.email, role: locked.role },
        after: { email: locked.email, role: "owner" },
      });
    });
  } catch (err) {
    if (err instanceof OwnerExistsConflict) {
      return { ok: false, error: "owner_exists" };
    }
    throw err;
  }

  return { ok: true };
}