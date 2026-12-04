#!/usr/bin/env tsx
/**
 * promote-owner.ts — audited owner-promotion CLI (ISS-124 §D, secondary path).
 *
 * Usage:
 *   npx tsx scripts/promote-owner.ts <email> --confirm
 *
 * Safety contract (documented break-glass / escape hatch, ISS-128 §J.5):
 * - Requires an explicit `--confirm` flag; refuses to run without it.
 * - Promotes an EXISTING, ACTIVE user only. Never accepts or creates a
 *   password, never touches credentials — the user keeps their current sign-in.
 * - Idempotent: if the target is already an owner, this is a successful no-op
 *   and writes no audit row.
 * - Every actual promotion writes an `admin_audit_log` row with a system actor
 *   (`actor_user_id` NULL) so the trail survives even headless operations.
 * - Refuses inactive or nonexistent targets.
 * - Runs in one transaction that locks the `app_settings('owner_governance')`
 *   row (`SELECT ... FOR UPDATE`), serializing with app-side owner mutations.
 * - Promotion can never reduce the owner count, so the last-active-owner
 *   invariant is preserved by construction; demotions go through the app
 *   (`changeUserRole`), which enforces the last-owner guard under the same lock.
 * - Uses the direct (unpooled) database URL — see the shim below.
 *
 * The primary bootstrap path is the one-time in-app claim at
 * `/{locale}/owner-setup` (no terminal required, Vercel-safe). This CLI is for
 * local/CI environments and operators with direct DB access. Break-glass SQL
 * for when neither is available: docs/operations/OPERATIONS.md.
 */
import postgres from "postgres";
import {
  AUDIT_ACTIONS,
  OWNER_GOVERNANCE_KEY,
} from "../src/modules/authorization/constants";

/**
 * Local shim for `migrationDatabaseUrl()` (ISS-123 §B establishes the canonical
 * helper at `src/infrastructure/db/urls.ts`; ISS-124 merges strictly after
 * ISS-123, at which point this shim should be replaced by an import — tracked
 * in the ISS-124 PR). Precedence must stay in sync with ISS-123:
 * DATABASE_URL_UNPOOLED → DIRECT_DATABASE_URL → POSTGRES_URL_NON_POOLING →
 * DATABASE_URL.
 */
function migrationDatabaseUrl(): string | null {
  const url =
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.DIRECT_DATABASE_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL;
  return url || null;
}

export interface PromoteOwnerResult {
  status: "promoted" | "already_owner";
  email: string;
  userId: string;
}

export async function promoteOwnerByEmail(email: string): Promise<PromoteOwnerResult> {
  const url = migrationDatabaseUrl();
  if (!url) {
    throw new Error(
      "No database URL configured — set DATABASE_URL (or DATABASE_URL_UNPOOLED / DIRECT_DATABASE_URL / POSTGRES_URL_NON_POOLING)"
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const sql = postgres(url, { max: 1, onnotice: () => {} });

  try {
    return await sql.begin(async (tx) => {
      // 1. Serialize with app-side owner mutations on the governance lock row.
      await tx`INSERT INTO app_settings (key, value)
               VALUES (${OWNER_GOVERNANCE_KEY}, '{}'::jsonb)
               ON CONFLICT (key) DO NOTHING`;
      await tx`SELECT key FROM app_settings WHERE key = ${OWNER_GOVERNANCE_KEY} FOR UPDATE`;

      // 2. The target must exist and be active.
      const [target] = await tx`
        SELECT id, email, role, is_active
        FROM users
        WHERE lower(email) = ${normalizedEmail}
        LIMIT 1`;
      if (!target) {
        throw new Error(`No user found with email '${normalizedEmail}'`);
      }
      if (!target.is_active) {
        throw new Error(`User '${normalizedEmail}' is inactive — refusing to promote`);
      }

      // 3. Idempotent no-op.
      if (target.role === "owner") {
        return { status: "already_owner" as const, email: target.email as string, userId: target.id as string };
      }

      // 4. Promote + audit (system actor) atomically.
      const before = { email: target.email as string, role: target.role as string };
      await tx`UPDATE users SET role = 'owner', updated_at = now() WHERE id = ${target.id}`;
      await tx`INSERT INTO admin_audit_log
                 (actor_user_id, action, entity_type, entity_id, "before", "after")
               VALUES (NULL, ${AUDIT_ACTIONS.ownerPromoteCli}, 'user', ${target.id as string},
                       ${JSON.stringify(before)}::jsonb,
                       ${JSON.stringify({ ...before, role: "owner" })}::jsonb)`;

      return { status: "promoted" as const, email: before.email, userId: target.id as string };
    });
  } finally {
    await sql.end({ timeout: 5 });
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const email = args.find((arg) => !arg.startsWith("--"));
  const confirmed = args.includes("--confirm");

  if (!email || !confirmed) {
    console.error("Usage: npx tsx scripts/promote-owner.ts <email> --confirm");
    console.error("");
    console.error("Promotes an existing ACTIVE user to owner (idempotent, audited).");
    console.error("Never accepts or creates a password. This is the documented audited");
    console.error("escape hatch for owner bootstrap — see docs/operations/OPERATIONS.md.");
    process.exitCode = 1;
    return;
  }

  try {
    const result = await promoteOwnerByEmail(email);
    if (result.status === "already_owner") {
      console.log(`✓ ${result.email} is already an owner — nothing to do (idempotent no-op).`);
    } else {
      console.log(`✓ Promoted ${result.email} to owner. Audit row written (system actor).`);
      console.log("  No password was created or changed; the user signs in with existing credentials.");
    }
  } catch (err) {
    console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}

// Run the CLI only when invoked directly (never when imported by tests).
function isDirectRun(): boolean {
  const argv1 = process.argv[1] ?? "";
  return /promote-owner\.(ts|js|mjs)$/.test(argv1);
}

if (isDirectRun()) {
  void main();
}