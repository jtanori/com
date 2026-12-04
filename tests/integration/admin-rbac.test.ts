import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq, inArray, desc, and, sql } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  users,
  orders,
  adminAuditLog,
} from "@/infrastructure/db/schema";
import { registerCustomerAccount } from "@/modules/identity/auth-session";
import { registerUser } from "@/modules/identity/service";
import {
  changeUserRole,
  setUserActive,
  OwnerGovernanceError,
  AUDIT_ACTIONS,
} from "@/modules/authorization/owner-governance";
import {
  createSessionToken,
  validateSessionToken,
} from "@/modules/identity/service";
import { getUserForSessionToken } from "@/modules/auth/service";
import { can, isStaff } from "@/modules/auth/permissions";
import { GET as adminOrdersGET } from "@/app/api/v1/admin/orders/route";
import { GET as specGET } from "@/app/spec/route";

/**
 * ISS-124 integration: owner governance + role source-of-truth (OWN-AC-02…05,
 * 08…10). Runs against the real PostgreSQL fixture. Every owner mutation here
 * goes through the transactional governance functions, so the tests also
 * exercise the FOR UPDATE lock row and the audit trail.
 */

const REPO_ROOT = process.cwd();
const BASE = "http://localhost:3000";
const PASSWORD = "OwnerRbacPassword123!";
const SEEDED_OWNER_EMAIL = "owner@commerce.local";

const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const createdUserIds: string[] = [];
const createdOrderIds: string[] = [];

function testEmail(prefix: string): string {
  return `rbac-it-${prefix}-${unique}@test.local`;
}

async function createUser(prefix: string): Promise<{ id: string; email: string }> {
  const user = await registerCustomerAccount(testEmail(prefix), PASSWORD);
  createdUserIds.push(user.id);
  return user;
}

async function setRoleDirect(userId: string, role: string): Promise<void> {
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

async function roleOf(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.role ?? null;
}

async function isActiveOf(userId: string): Promise<boolean | null> {
  const [row] = await db
    .select({ isActive: users.isActive })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.isActive ?? null;
}

async function auditRowsFor(entityId: string, action?: string) {
  const conditions = [
    eq(adminAuditLog.entityType, "user"),
    eq(adminAuditLog.entityId, entityId),
  ];
  if (action) conditions.push(eq(adminAuditLog.action, action));
  return db
    .select()
    .from(adminAuditLog)
    .where(and(...conditions))
    .orderBy(desc(adminAuditLog.createdAt));
}

async function restoreSeededState(): Promise<void> {
  for (const orderId of createdOrderIds) {
    await db.delete(orders).where(eq(orders.id, orderId));
  }
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  await db.update(users).set({ role: "customer" }).where(eq(users.role, "owner"));
  await db.update(users).set({ role: "owner" }).where(eq(users.email, SEEDED_OWNER_EMAIL));
  await db.update(users).set({ isActive: true }).where(eq(users.isActive, false));
}

function request(
  pathname: string,
  options: { token?: string } = {}
): NextRequest {
  const headers: Record<string, string> = {};
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  return new NextRequest(`${BASE}${pathname}`, { method: "GET", headers });
}

const emptyContext = { params: Promise.resolve({}) };

const MONEY_KEYS = new Set([
  "subtotalInCents",
  "taxInCents",
  "shippingInCents",
  "totalInCents",
  "unitPriceInCents",
  "totalPriceInCents",
  "amountInCents",
  "revenue",
]);

function collectMoneyKeys(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectMoneyKeys(item, found);
    return found;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (MONEY_KEYS.has(key)) found.push(key);
      collectMoneyKeys(nested, found);
    }
  }
  return found;
}

async function createTestOrder(orderNumber: string, assignedToUserId?: string): Promise<string> {
  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      guestEmail: `rbac-customer-${unique}@test.local`,
      status: "paid",
      currency: "USD",
      subtotalInCents: 5900,
      taxInCents: 0,
      shippingInCents: 0,
      totalInCents: 5900,
      assignedToUserId,
      metadata: {},
    })
    .returning({ id: orders.id });
  createdOrderIds.push(order!.id);
  return order!.id;
}

describe("Integration: Admin RBAC + owner governance (ISS-124)", () => {
  async function demoteAllOwners(): Promise<void> {
    // Owner-count-dependent tests need a deterministic world: strip the owner
    // role from every user (including the seeded dev owner) at suite start.
    // afterAll restores the seeded state for other suites.
    await db.update(users).set({ role: "customer" }).where(eq(users.role, "owner"));
  }

  beforeAll(async () => {
    await demoteAllOwners();
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await restoreSeededState();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // -------------------------------------------------------------------------
  // OWN-AC-04: an admin cannot touch owner rows — promotion, demotion,
  // deactivation, or any other field change.
  // -------------------------------------------------------------------------

  describe("admin escalation attempts are blocked (OWN-AC-04)", () => {
    it("blocks an admin from promoting a customer to owner", async () => {
      const admin = await createUser("admin1");
      await setRoleDirect(admin.id, "admin");
      const target = await createUser("target1");

      await expect(
        changeUserRole({
          actor: { id: admin.id, role: "admin" },
          targetUserId: target.id,
          nextRole: "owner",
        })
      ).rejects.toThrow(OwnerGovernanceError);

      expect(await roleOf(target.id)).toBe("customer");
      expect(await auditRowsFor(target.id, AUDIT_ACTIONS.roleChange)).toHaveLength(0);
    });

    it("blocks an admin from demoting an owner row (even to admin)", async () => {
      const admin = await createUser("admin2");
      await setRoleDirect(admin.id, "admin");
      const owner = await createUser("owner2");
      await setRoleDirect(owner.id, "owner");

      await expect(
        changeUserRole({
          actor: { id: admin.id, role: "admin" },
          targetUserId: owner.id,
          nextRole: "admin",
        })
      ).rejects.toThrow(OwnerGovernanceError);

      expect(await roleOf(owner.id)).toBe("owner");
      expect(await auditRowsFor(owner.id, AUDIT_ACTIONS.roleChange)).toHaveLength(0);
    });

    it("blocks an admin from deactivating an owner (no side channel)", async () => {
      const admin = await createUser("admin3");
      await setRoleDirect(admin.id, "admin");
      const owner = await createUser("owner3");
      await setRoleDirect(owner.id, "owner");
      // A second owner exists so the last-owner rule is not the blocker here —
      // the blocker must be the owners:manage capability check.
      const otherOwner = await createUser("owner3b");
      await setRoleDirect(otherOwner.id, "owner");

      await expect(
        setUserActive({
          actor: { id: admin.id, role: "admin" },
          targetUserId: owner.id,
          isActive: false,
        })
      ).rejects.toThrow(OwnerGovernanceError);

      expect(await isActiveOf(owner.id)).toBe(true);
      expect(await auditRowsFor(owner.id, AUDIT_ACTIONS.activeChange)).toHaveLength(0);
    });

    it("blocks actors without users:manage entirely", async () => {
      const customer = await createUser("customer4");
      const target = await createUser("target4");

      await expect(
        changeUserRole({
          actor: { id: customer.id, role: "customer" },
          targetUserId: target.id,
          nextRole: "admin",
        })
      ).rejects.toThrow(/users:manage/);

      expect(await roleOf(target.id)).toBe("customer");
    });

    it("still lets an admin manage non-owner rows (customers, collaborators, admins)", async () => {
      const admin = await createUser("admin5");
      await setRoleDirect(admin.id, "admin");
      const target = await createUser("target5");

      const result = await changeUserRole({
        actor: { id: admin.id, role: "admin" },
        targetUserId: target.id,
        nextRole: "collaborator",
      });

      expect(result.after.role).toBe("collaborator");
      expect(await roleOf(target.id)).toBe("collaborator");
      const audit = await auditRowsFor(target.id, AUDIT_ACTIONS.roleChange);
      expect(audit).toHaveLength(1);
      expect(audit[0]?.actorUserId).toBe(admin.id);
    });
  });

  // -------------------------------------------------------------------------
  // OWN-AC-05: owner assign/revoke + last-active-owner protection, including
  // the concurrent-demotion race.
  // -------------------------------------------------------------------------

  describe("owner governance (OWN-AC-05, OWN-AC-08)", () => {
    it("lets an owner grant and revoke owner, auditing every change", async () => {
      await demoteAllOwners();
      const owner = await createUser("owner-grant");
      await setRoleDirect(owner.id, "owner");
      const target = await createUser("grant-target");

      const granted = await changeUserRole({
        actor: { id: owner.id, role: "owner" },
        targetUserId: target.id,
        nextRole: "owner",
      });
      expect(granted.after.role).toBe("owner");
      expect(await roleOf(target.id)).toBe("owner");

      const revoked = await changeUserRole({
        actor: { id: owner.id, role: "owner" },
        targetUserId: target.id,
        nextRole: "admin",
      });
      expect(revoked.before.role).toBe("owner");
      expect(revoked.after.role).toBe("admin");
      expect(await roleOf(target.id)).toBe("admin");

      const audit = await auditRowsFor(target.id, AUDIT_ACTIONS.roleChange);
      expect(audit).toHaveLength(2);
      // Newest first: revoke then grant.
      expect(audit[0]?.before).toMatchObject({ role: "owner" });
      expect(audit[0]?.after).toMatchObject({ role: "admin" });
      expect(audit[1]?.before).toMatchObject({ role: "customer" });
      expect(audit[1]?.after).toMatchObject({ role: "owner" });
      for (const row of audit) {
        expect(row.actorUserId).toBe(owner.id);
        expect(row.entityType).toBe("user");
        expect(row.entityId).toBe(target.id);
        expect(row.createdAt).toBeInstanceOf(Date);
      }
    });

    it("blocks demoting or deactivating the last active owner", async () => {
      await demoteAllOwners();
      const owner = await createUser("owner-last");
      await setRoleDirect(owner.id, "owner");

      // Self-demotion of the only active owner.
      await expect(
        changeUserRole({
          actor: { id: owner.id, role: "owner" },
          targetUserId: owner.id,
          nextRole: "admin",
        })
      ).rejects.toMatchObject({ code: "last_active_owner" });
      expect(await roleOf(owner.id)).toBe("owner");

      // Self-deactivation of the only active owner.
      await expect(
        setUserActive({
          actor: { id: owner.id, role: "owner" },
          targetUserId: owner.id,
          isActive: false,
        })
      ).rejects.toMatchObject({ code: "last_active_owner" });
      expect(await isActiveOf(owner.id)).toBe(true);
    });

    it("concurrent last-owner demotions: exactly one succeeds, one is rejected, one active owner remains", async () => {
      // Two active owners attempt to demote each other simultaneously. The
      // governance-row FOR UPDATE lock serializes them; the second re-checks
      // the owner count inside the lock and is rejected with last_active_owner.
      await demoteAllOwners();
      const ownerA = await createUser("race-owner-a");
      const ownerB = await createUser("race-owner-b");
      await setRoleDirect(ownerA.id, "owner");
      await setRoleDirect(ownerB.id, "owner");

      const results = await Promise.allSettled([
        changeUserRole({
          actor: { id: ownerA.id, role: "owner" },
          targetUserId: ownerB.id,
          nextRole: "admin",
        }),
        changeUserRole({
          actor: { id: ownerB.id, role: "owner" },
          targetUserId: ownerA.id,
          nextRole: "admin",
        }),
      ]);

      const fulfilled = results.filter((r) => r.status === "fulfilled");
      const rejected = results.filter((r) => r.status === "rejected");
      expect(fulfilled, JSON.stringify(results)).toHaveLength(1);
      expect(rejected).toHaveLength(1);
      const rejection = (rejected[0] as PromiseRejectedResult).reason;
      expect(rejection).toBeInstanceOf(OwnerGovernanceError);
      expect(rejection.code).toBe("last_active_owner");

      // Final world: exactly one active owner; the other is admin.
      const rolesA = await roleOf(ownerA.id);
      const rolesB = await roleOf(ownerB.id);
      expect([rolesA, rolesB].sort()).toEqual(["admin", "owner"]);
      const [activeOwners] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(users)
        .where(and(eq(users.role, "owner"), eq(users.isActive, true)));
      expect(activeOwners?.count).toBe(1);
    }, 60_000);

    it("lets an owner deactivate a non-last owner and re-activate, audited", async () => {
      await demoteAllOwners();
      const owner = await createUser("owner-deact");
      await setRoleDirect(owner.id, "owner");
      const other = await createUser("deact-target");
      await setRoleDirect(other.id, "owner");

      const deactivated = await setUserActive({
        actor: { id: owner.id, role: "owner" },
        targetUserId: other.id,
        isActive: false,
      });
      expect(deactivated.after.isActive).toBe(false);
      expect(await isActiveOf(other.id)).toBe(false);

      const reactivated = await setUserActive({
        actor: { id: owner.id, role: "owner" },
        targetUserId: other.id,
        isActive: true,
      });
      expect(reactivated.after.isActive).toBe(true);

      const audit = await auditRowsFor(other.id, AUDIT_ACTIONS.activeChange);
      expect(audit).toHaveLength(2);
    });
  });

  // -------------------------------------------------------------------------
  // OWN-AC-02 / OWN-AC-03: forged roles are inert; the role comes from the DB.
  // -------------------------------------------------------------------------

  describe("role source-of-truth (OWN-AC-02, OWN-AC-03)", () => {
    it("registration never grants owner: public helper and registerUser refuse it", async () => {
      // Public registration path: no role parameter exists at all.
      const customer = await createUser("forged-customer");
      expect(await roleOf(customer.id)).toBe("customer");

      // registerUser with a forged runtime role (bypassing the type via a
      // cast) throws and creates nothing.
      const forgedInput = {
        email: testEmail("forged-owner"),
        password: PASSWORD,
        role: "owner",
      } as unknown as Parameters<typeof registerUser>[0];
      await expect(registerUser(forgedInput)).rejects.toThrow(/does not accept role/);

      const forgedRows = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, testEmail("forged-owner")));
      expect(forgedRows).toHaveLength(0);

      // The legitimate trusted-path role still works.
      const adminUser = await registerUser({
        email: testEmail("forged-admin"),
        password: PASSWORD,
        role: "admin",
      });
      createdUserIds.push(adminUser.id);
      expect(adminUser.role).toBe("admin");
    });

    it("a session token is opaque; the role is resolved from the DB on every resolution", async () => {
      const user = await createUser("session-role");
      const token = await createSessionToken(user.id);
      // Opaque 64-hex token — no role/identity claim embedded.
      expect(token).toMatch(/^[0-9a-f]{64}$/);

      const asCustomer = await getUserForSessionToken(token);
      expect(asCustomer?.role).toBe("customer");

      // Promote directly in the DB (simulating governance): the SAME token now
      // resolves as owner — proof the role comes from the users join.
      await setRoleDirect(user.id, "owner");
      const asOwner = await getUserForSessionToken(token);
      expect(asOwner?.role).toBe("owner");
      const validated = await validateSessionToken(token);
      expect(validated?.role).toBe("owner");

      // Deactivating kills the session resolution (fail closed).
      await db.update(users).set({ isActive: false }).where(eq(users.id, user.id));
      expect(await getUserForSessionToken(token)).toBeNull();
      await db.update(users).set({ isActive: true }).where(eq(users.id, user.id));

      // A forged cookie/token value resolves to nothing.
      expect(await getUserForSessionToken("forged-token-claiming-owner")).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // OWN-AC-09: owner reaches admin/financial surfaces; collaborator stays opaque.
  // -------------------------------------------------------------------------

  describe("financial visibility (OWN-AC-09)", () => {
    it("owner sees monetary fields on admin order APIs; collaborator sees none", async () => {
      const owner = await createUser("fin-owner");
      await setRoleDirect(owner.id, "owner");
      const collaborator = await createUser("fin-collab");
      await setRoleDirect(collaborator.id, "collaborator");

      const orderNumber = `RBAC-FIN-${unique}`;
      await createTestOrder(orderNumber, collaborator.id);

      const ownerToken = await createSessionToken(owner.id);
      const collabToken = await createSessionToken(collaborator.id);

      // Owner: staff branch — revenueVisible true, money fields present.
      const ownerResponse = await adminOrdersGET(
        request("/api/v1/admin/orders", { token: ownerToken }),
        emptyContext
      );
      expect(ownerResponse.status, await ownerResponse.clone().text()).toBe(200);
      const ownerBody = (await ownerResponse.json()) as {
        data: Array<Record<string, unknown>>;
        meta: { revenueVisible: boolean };
      };
      expect(ownerBody.meta.revenueVisible).toBe(true);
      const ownerOrder = ownerBody.data.find((o) => o.orderNumber === orderNumber);
      expect(ownerOrder).toBeDefined();
      expect(ownerOrder?.totalInCents).toBe(5900);
      expect(collectMoneyKeys(ownerOrder)).toContain("totalInCents");

      // Collaborator: operational-only branch — revenueVisible false and no
      // monetary keys anywhere in the payload (revenue opacity preserved).
      const collabResponse = await adminOrdersGET(
        request("/api/v1/admin/orders", { token: collabToken }),
        emptyContext
      );
      expect(collabResponse.status, await collabResponse.clone().text()).toBe(200);
      const collabBody = (await collabResponse.json()) as {
        data: Array<Record<string, unknown>>;
        meta: { revenueVisible: boolean };
      };
      expect(collabBody.meta.revenueVisible).toBe(false);
      expect(collabBody.data.some((o) => (o as { orderNumber?: string }).orderNumber === orderNumber)).toBe(true);
      expect(collectMoneyKeys(collabBody.data)).toEqual([]);

      // Capability gates behind the branches.
      expect(can("owner", "orders:view_all")).toBe(true);
      expect(can("collaborator", "orders:view_all")).toBe(false);
      expect(isStaff("owner")).toBe(true);
      expect(isStaff("collaborator")).toBe(false);
    });

    it("spec routes accept the owner (staff) and refuse collaborator/anonymous when gated", async () => {
      vi.stubEnv("SPEC_PUBLIC_ENABLED", "false");

      const owner = await createUser("spec-owner");
      await setRoleDirect(owner.id, "owner");
      const collaborator = await createUser("spec-collab");
      await setRoleDirect(collaborator.id, "collaborator");

      const ownerToken = await createSessionToken(owner.id);
      const collabToken = await createSessionToken(collaborator.id);

      const ownerResponse = await specGET(request("/spec", { token: ownerToken }));
      expect(ownerResponse.status, await ownerResponse.clone().text()).toBe(200);

      const collabResponse = await specGET(request("/spec", { token: collabToken }));
      expect(collabResponse.status).toBe(403);

      const anonymousResponse = await specGET(request("/spec"));
      expect(anonymousResponse.status).toBe(401);
    });
  });

  // -------------------------------------------------------------------------
  // OWN-AC-10: the database itself rejects unknown roles.
  // -------------------------------------------------------------------------

  describe("users.role check constraint (OWN-AC-10)", () => {
    it("rejects a role outside the four allowed values", async () => {
      await expect(
        db
          .insert(users)
          .values({ email: testEmail("check-superuser"), role: "superuser" })
      ).rejects.toThrow(/users_role_check|check constraint/i);
    });

    it("accepts each of the four allowed roles", async () => {
      for (const role of ["customer", "collaborator", "admin", "owner"] as const) {
        const email = testEmail(`check-${role}`);
        const [row] = await db
          .insert(users)
          .values({ email, role })
          .returning({ id: users.id, role: users.role });
        createdUserIds.push(row!.id);
        expect(row?.role).toBe(role);
      }
    });
  });
});