import { and, eq, sql } from "drizzle-orm";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import { adminAuditLog, users } from "@/infrastructure/db/schema";
import { can, isUserRole, type UserRole } from "@/modules/auth/permissions";
import { AUDIT_ACTIONS, OWNER_GOVERNANCE_KEY } from "./constants";

export { AUDIT_ACTIONS, OWNER_GOVERNANCE_KEY };

/**
 * Owner governance (ISS-124 §B).
 *
 * Invariants enforced here (and nowhere else):
 * 1. Only an actor with `owners:manage` (owner role) may assign or revoke
 *    `owner`, or modify an owner row in any way. An admin with `users:manage`
 *    may manage customers, collaborators, and admins — never owner rows.
 * 2. The last active owner can never be demoted or deactivated.
 * 3. Every owner-affecting mutation runs in a transaction that locks the
 *    `app_settings('owner_governance')` row with `SELECT ... FOR UPDATE` and
 *    re-checks the owner count *inside* the lock, so concurrent demotions
 *    cannot reach zero owners.
 * 4. Every role/active change writes an append-only `admin_audit_log` row.
 *
 * The decision logic lives in the pure functions `validateOwnerTransition` /
 * `validateOwnerDeactivation` so it is unit-testable without a database; the
 * transactional wrappers below are the only production callers.
 */

export type GovernanceErrorCode =
  | "invalid_role"
  | "target_not_found"
  | "forbidden"
  | "last_active_owner";

export class OwnerGovernanceError extends Error {
  constructor(
    public readonly code: GovernanceErrorCode,
    message: string
  ) {
    super(message);
    this.name = "OwnerGovernanceError";
  }
}

export type GovernanceVerdict =
  | { allowed: true }
  | { allowed: false; code: GovernanceErrorCode; message: string };

export interface OwnerTransitionInput {
  actorRole: string;
  targetCurrentRole: string;
  targetIsActive: boolean;
  nextRole: string;
  /** Count of users with role='owner' AND is_active=true, read inside the lock. */
  activeOwnerCount: number;
}

/**
 * Pure decision function for role changes. `touchesOwner` covers both
 * directions: granting owner to anyone, and changing any field/role of an
 * existing owner row.
 */
export function validateOwnerTransition(input: OwnerTransitionInput): GovernanceVerdict {
  const { actorRole, targetCurrentRole, targetIsActive, nextRole, activeOwnerCount } = input;

  if (!isUserRole(nextRole)) {
    return {
      allowed: false,
      code: "invalid_role",
      message: `Invalid target role: ${String(nextRole)}`,
    };
  }

  const touchesOwner = targetCurrentRole === "owner" || nextRole === "owner";
  if (!touchesOwner) {
    // Customer/collaborator/admin shuffling. The calling action has already
    // asserted `users:manage`; owner rows are the only rows an admin must not
    // touch, and those never reach this branch.
    return { allowed: true };
  }

  if (!can(actorRole, "owners:manage")) {
    return {
      allowed: false,
      code: "forbidden",
      message: "Only an owner may assign or revoke the owner role",
    };
  }

  // Demoting the last *active* owner would leave the store without governance.
  // An inactive owner is not an active owner, so demoting one is always safe.
  const demotingActiveOwner =
    targetCurrentRole === "owner" && nextRole !== "owner" && targetIsActive;
  if (demotingActiveOwner && activeOwnerCount <= 1) {
    return {
      allowed: false,
      code: "last_active_owner",
      message: "The last active owner cannot be demoted",
    };
  }

  return { allowed: true };
}

export interface OwnerDeactivationInput {
  actorRole: string;
  targetIsActive: boolean;
  activeOwnerCount: number;
}

/**
 * Pure decision function for (de)activation of an owner row. Any admin acting
 * on an owner row is refused — deactivation included (ISS-124 security
 * considerations: no side-channel modifications of owner rows).
 */
export function validateOwnerDeactivation(input: OwnerDeactivationInput): GovernanceVerdict {
  const { actorRole, targetIsActive, activeOwnerCount } = input;

  if (!can(actorRole, "owners:manage")) {
    return {
      allowed: false,
      code: "forbidden",
      message: "Only an owner may modify an owner account",
    };
  }

  if (targetIsActive && activeOwnerCount <= 1) {
    return {
      allowed: false,
      code: "last_active_owner",
      message: "The last active owner cannot be deactivated",
    };
  }

  return { allowed: true };
}

/**
 * Ensures the governance lock row exists and takes a row-level lock on it.
 * Callers MUST run this first inside their transaction and hold the lock
 * until commit; every owner mutation serializes here.
 */
export async function lockOwnerGovernanceRow(tx: DrizzleTx): Promise<void> {
  await tx.execute(
    sql`INSERT INTO app_settings (key, value)
        VALUES (${OWNER_GOVERNANCE_KEY}, '{}'::jsonb)
        ON CONFLICT (key) DO NOTHING`
  );
  await tx.execute(
    sql`SELECT key FROM app_settings WHERE key = ${OWNER_GOVERNANCE_KEY} FOR UPDATE`
  );
}

/** Active-owner count (role='owner' AND is_active) inside an open transaction. */
export async function countActiveOwnersInTx(tx: DrizzleTx): Promise<number> {
  const [row] = await tx
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(and(eq(users.role, "owner"), eq(users.isActive, true)));
  return row?.count ?? 0;
}

/** Total owner-role rows (active or not) — the claim route's zero-owner invariant. */
export async function countAllOwners(): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.role, "owner"));
  return row?.count ?? 0;
}

export interface ChangeUserRoleParams {
  actor: { id: string; role: string };
  targetUserId: string;
  nextRole: UserRole;
}

export interface UserRoleChangeResult {
  target: { id: string; email: string; role: UserRole; isActive: boolean };
  before: { email: string; role: UserRole; isActive: boolean };
  after: { email: string; role: UserRole; isActive: boolean };
}

/**
 * Transactional role change with owner governance + audit (ISS-124 §B).
 * Throws `OwnerGovernanceError` on any rejected transition; the audit row is
 * written in the same transaction as the role update, so a changed role always
 * has a trail and a rejected change never does.
 */
export async function changeUserRole(
  params: ChangeUserRoleParams
): Promise<UserRoleChangeResult> {
  if (!can(params.actor.role, "users:manage")) {
    throw new OwnerGovernanceError(
      "forbidden",
      "Actor lacks the users:manage capability"
    );
  }

  return db.transaction(async (tx) => {
    // 1. Serialize against every other owner mutation.
    await lockOwnerGovernanceRow(tx);

    // 2. Read the target row under the lock.
    const [target] = await tx
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, params.targetUserId))
      .limit(1);
    if (!target) {
      throw new OwnerGovernanceError("target_not_found", "Target user not found");
    }

    // 3. Re-check the owner count inside the lock (never outside — race-prone).
    const activeOwnerCount = await countActiveOwnersInTx(tx);

    // 4. Pure policy decision.
    const verdict = validateOwnerTransition({
      actorRole: params.actor.role,
      targetCurrentRole: target.role,
      targetIsActive: target.isActive,
      nextRole: params.nextRole,
      activeOwnerCount,
    });
    if (!verdict.allowed) {
      throw new OwnerGovernanceError(verdict.code, verdict.message);
    }

    // 5. Apply + audit atomically.
    const [updated] = await tx
      .update(users)
      .set({ role: params.nextRole, updatedAt: new Date() })
      .where(eq(users.id, target.id))
      .returning({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      });
    if (!updated) {
      throw new OwnerGovernanceError("target_not_found", "Target user vanished during transaction");
    }

    await tx.insert(adminAuditLog).values({
      actorUserId: params.actor.id,
      action: AUDIT_ACTIONS.roleChange,
      entityType: "user",
      entityId: updated.id,
      before: { email: target.email, role: target.role, isActive: target.isActive },
      after: { email: updated.email, role: updated.role, isActive: updated.isActive },
    });

    return {
      target: {
        id: updated.id,
        email: updated.email,
        role: updated.role as UserRole,
        isActive: updated.isActive,
      },
      before: { email: target.email, role: target.role as UserRole, isActive: target.isActive },
      after: {
        email: updated.email,
        role: updated.role as UserRole,
        isActive: updated.isActive,
      },
    };
  });
}

export interface SetUserActiveResult {
  target: { id: string; email: string; role: UserRole; isActive: boolean };
  before: { isActive: boolean };
  after: { isActive: boolean };
}

/**
 * Transactional (de)activation with the same owner-row guards (ISS-124 §B.3 +
 * security considerations: admins get no side channel around owner protection).
 * No UI action calls this yet; it exists so future user-lifecycle work inherits
 * the guards, and it is covered by integration tests for the owner cases.
 */
export async function setUserActive(params: {
  actor: { id: string; role: string };
  targetUserId: string;
  isActive: boolean;
}): Promise<SetUserActiveResult> {
  if (!can(params.actor.role, "users:manage")) {
    throw new OwnerGovernanceError(
      "forbidden",
      "Actor lacks the users:manage capability"
    );
  }

  return db.transaction(async (tx) => {
    await lockOwnerGovernanceRow(tx);

    const [target] = await tx
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, params.targetUserId))
      .limit(1);
    if (!target) {
      throw new OwnerGovernanceError("target_not_found", "Target user not found");
    }

    if (target.role === "owner") {
      const activeOwnerCount = await countActiveOwnersInTx(tx);
      const verdict = validateOwnerDeactivation({
        actorRole: params.actor.role,
        targetIsActive: target.isActive,
        activeOwnerCount,
      });
      if (!verdict.allowed) {
        throw new OwnerGovernanceError(verdict.code, verdict.message);
      }
    }

    const [updated] = await tx
      .update(users)
      .set({ isActive: params.isActive, updatedAt: new Date() })
      .where(eq(users.id, target.id))
      .returning({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      });
    if (!updated) {
      throw new OwnerGovernanceError("target_not_found", "Target user vanished during transaction");
    }

    await tx.insert(adminAuditLog).values({
      actorUserId: params.actor.id,
      action: AUDIT_ACTIONS.activeChange,
      entityType: "user",
      entityId: updated.id,
      before: { email: target.email, role: target.role, isActive: target.isActive },
      after: { email: updated.email, role: updated.role, isActive: updated.isActive },
    });

    return {
      target: {
        id: updated.id,
        email: updated.email,
        role: updated.role as UserRole,
        isActive: updated.isActive,
      },
      before: { isActive: target.isActive },
      after: { isActive: updated.isActive },
    };
  });
}