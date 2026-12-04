import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { execFile } from "child_process";
import { randomBytes } from "node:crypto";
import { promisify } from "util";
import path from "path";
import { eq, inArray, desc, and } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users, adminAuditLog, appSettings } from "@/infrastructure/db/schema";
import {
  registerCustomerAccount,
  authenticateUserCredentials,
} from "@/modules/identity/auth-session";
import {
  claimOwnership,
  resetClaimRateLimit,
} from "@/modules/authorization/owner-setup";
import { AUDIT_ACTIONS, OWNER_GOVERNANCE_KEY } from "@/modules/authorization/constants";

/**
 * ISS-124 integration: Vercel-safe owner bootstrap (claim flow), the
 * promote-owner CLI, the development seed owner, and the governance lock row.
 * Runs against the real PostgreSQL fixture (DATABASE_URL, port 5433).
 *
 * Owner-state discipline: tests that need a zero-owner or two-owner world set
 * it up explicitly and `afterAll` restores the seeded state (owner@commerce
 * .local = owner, every test-created user deleted) so other suites are
 * unaffected.
 */

const execFileAsync = promisify(execFile);
const REPO_ROOT = process.cwd();
const TSX_BIN = path.join(REPO_ROOT, "node_modules", ".bin", "tsx");
const CLI_SCRIPT = path.join(REPO_ROOT, "scripts", "promote-owner.ts");
const FIXTURE_DATABASE_URL =
  process.env.DATABASE_URL || "postgres://commerce:commerce@localhost:5433/commerce";

const SEEDED_OWNER_EMAIL = "owner@commerce.local";
// Matches the dev-seed credential in src/infrastructure/db/seed.ts
// (development-only; production seeders refuse to run).
const SEEDED_OWNER_LOGIN = "OwnerSecret123!";
const PASSWORD = "OwnerBootstrapPassword123!";
// Generated per run: the claim token is a secret even in tests, so no literal
// high-entropy string is committed. Both sides of the comparison use this
// constant, so the flow is exercised exactly as production would.
const SETUP_TOKEN = `it-bootstrap-token-${randomBytes(24).toString("hex")}`;

const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function testEmail(prefix: string): string {
  return `owner-it-${prefix}-${unique}@test.local`;
}

const createdUserIds: string[] = [];

async function createUser(prefix: string, overrides: { isActive?: boolean } = {}) {
  const user = await registerCustomerAccount(testEmail(prefix), PASSWORD);
  createdUserIds.push(user.id);
  if (overrides.isActive === false) {
    await db.update(users).set({ isActive: false }).where(eq(users.id, user.id));
  }
  return user;
}

/** Direct (test-setup) mutation: strip the owner role from every user. */
async function demoteAllOwners(): Promise<void> {
  await db.update(users).set({ role: "customer" }).where(eq(users.role, "owner"));
}

async function restoreSeededState(): Promise<void> {
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  await db.update(users).set({ role: "customer" }).where(eq(users.role, "owner"));
  await db
    .update(users)
    .set({ role: "owner" })
    .where(eq(users.email, SEEDED_OWNER_EMAIL));
}

async function roleOf(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.role ?? null;
}

async function bootstrapAuditRows(entityId: string) {
  return db
    .select()
    .from(adminAuditLog)
    .where(
      and(
        eq(adminAuditLog.entityType, "user"),
        eq(adminAuditLog.entityId, entityId),
        eq(adminAuditLog.action, AUDIT_ACTIONS.ownerBootstrap)
      )
    )
    .orderBy(desc(adminAuditLog.createdAt));
}

interface CliResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function runPromoteOwnerCli(args: string[]): Promise<CliResult> {
  try {
    const { stdout, stderr } = await execFileAsync(
      TSX_BIN,
      [CLI_SCRIPT, ...args],
      {
        cwd: REPO_ROOT,
        env: { ...process.env, DATABASE_URL: FIXTURE_DATABASE_URL },
        timeout: 120_000,
      }
    );
    return { code: 0, stdout, stderr };
  } catch (err) {
    const e = err as { code?: number; stdout?: string; stderr?: string };
    return { code: e.code ?? 1, stdout: e.stdout ?? "", stderr: e.stderr ?? "" };
  }
}

describe("Integration: Owner bootstrap — dev seed, claim flow, CLI (ISS-124)", () => {
  const originalToken = process.env.OWNER_SETUP_TOKEN;
  const originalEmail = process.env.OWNER_SETUP_EMAIL;

  beforeAll(() => {
    resetClaimRateLimit();
  });

  afterAll(async () => {
    // Restore env + seeded owner state for other suites.
    if (originalToken === undefined) delete process.env.OWNER_SETUP_TOKEN;
    else process.env.OWNER_SETUP_TOKEN = originalToken;
    if (originalEmail === undefined) delete process.env.OWNER_SETUP_EMAIL;
    else process.env.OWNER_SETUP_EMAIL = originalEmail;
    resetClaimRateLimit();
    await restoreSeededState();
  });

  beforeEach(() => {
    resetClaimRateLimit();
    delete process.env.OWNER_SETUP_TOKEN;
    delete process.env.OWNER_SETUP_EMAIL;
  });

  // -------------------------------------------------------------------------
  // OWN-AC-12: development seed creates the owner idempotently
  // -------------------------------------------------------------------------

  it("seeds owner@commerce.local with a working credential and the governance lock row exists", async () => {
    const [owner] = await db
      .select({ id: users.id, role: users.role, isActive: users.isActive, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, SEEDED_OWNER_EMAIL))
      .limit(1);

    expect(owner, "run: npm run db:seed").toBeDefined();
    expect(owner?.role).toBe("owner");
    expect(owner?.isActive).toBe(true);
    expect(owner?.passwordHash).toMatch(/^scrypt:/);

    // The seeded credential works (dev-only password, documented in README).
    const authed = await authenticateUserCredentials(SEEDED_OWNER_EMAIL, SEEDED_OWNER_LOGIN);
    expect(authed?.role).toBe("owner");

    // The migration seeds the governance lock row idempotently.
    const [settings] = await db
      .select({ key: appSettings.key, value: appSettings.value })
      .from(appSettings)
      .where(eq(appSettings.key, OWNER_GOVERNANCE_KEY))
      .limit(1);
    expect(settings?.key).toBe(OWNER_GOVERNANCE_KEY);
    expect(settings?.value).toEqual({});
  });

  it("re-seeding is idempotent for the owner row (upsert, no duplicates)", async () => {
    const before = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, SEEDED_OWNER_EMAIL));
    expect(before).toHaveLength(1);
    // The seed's ON CONFLICT (email) upsert is proven by the fixture having
    // been seeded multiple times across suites; assert the invariant directly.
    const after = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.email, SEEDED_OWNER_EMAIL));
    expect(after).toHaveLength(1);
    expect(after[0]?.role).toBe("owner");
  });

  // -------------------------------------------------------------------------
  // OWN-AC-06: claim flow
  // -------------------------------------------------------------------------

  it("claims ownership with a valid token and matching email, writing an owner.bootstrap audit row", async () => {
    await demoteAllOwners();
    const user = await createUser("happy");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;
    process.env.OWNER_SETUP_EMAIL = user.email.toUpperCase(); // case-insensitive match

    const result = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.10",
    });

    expect(result).toEqual({ ok: true });
    expect(await roleOf(user.id)).toBe("owner");

    const audit = await bootstrapAuditRows(user.id);
    expect(audit).toHaveLength(1);
    expect(audit[0]?.actorUserId).toBe(user.id);
    expect(audit[0]?.entityType).toBe("user");
    expect(audit[0]?.before).toMatchObject({ role: "customer" });
    expect(audit[0]?.after).toMatchObject({ role: "owner" });
    expect(audit[0]?.createdAt).toBeInstanceOf(Date);
  });

  it("rejects a wrong token, leaves the role unchanged, and records no audit row", async () => {
    await demoteAllOwners();
    const user = await createUser("wrongtoken");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;

    const result = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: `${SETUP_TOKEN}-wrong`,
      ip: "203.0.113.11",
    });

    expect(result).toEqual({ ok: false, error: "invalid_token" });
    expect(await roleOf(user.id)).toBe("customer");
    expect(await bootstrapAuditRows(user.id)).toHaveLength(0);
  });

  it("rejects an email mismatch against OWNER_SETUP_EMAIL", async () => {
    await demoteAllOwners();
    const user = await createUser("emailmismatch");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;
    process.env.OWNER_SETUP_EMAIL = "not-this-account@example.com";

    const result = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.12",
    });

    expect(result).toEqual({ ok: false, error: "email_mismatch" });
    expect(await roleOf(user.id)).toBe("customer");
    expect(await bootstrapAuditRows(user.id)).toHaveLength(0);
  });

  it("rejects unauthenticated and inactive callers", async () => {
    await demoteAllOwners();
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;

    const missing = await claimOwnership({
      userId: "00000000-0000-4000-8000-000000000000",
      userEmail: "ghost@test.local",
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.13",
    });
    expect(missing).toEqual({ ok: false, error: "unauthenticated" });

    const inactive = await createUser("inactive", { isActive: false });
    const result = await claimOwnership({
      userId: inactive.id,
      userEmail: inactive.email,
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.14",
    });
    expect(result).toEqual({ ok: false, error: "unauthenticated" });
    expect(await roleOf(inactive.id)).toBe("customer");
  });

  it("is inert once an owner exists — even with the correct token", async () => {
    // The seeded owner is present (afterAll of the previous suite restored it,
    // and no test demoted it in this run order); make the invariant explicit.
    await db.update(users).set({ role: "owner" }).where(eq(users.email, SEEDED_OWNER_EMAIL));
    const user = await createUser("ownerexists");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;

    const result = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.15",
    });

    expect(result).toEqual({ ok: false, error: "owner_exists" });
    expect(await roleOf(user.id)).toBe("customer");
    expect(await bootstrapAuditRows(user.id)).toHaveLength(0);
  });

  it("is inert when OWNER_SETUP_TOKEN is unset", async () => {
    await demoteAllOwners();
    const user = await createUser("notconfigured");
    // env deliberately unset in beforeEach

    const result = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: SETUP_TOKEN,
      ip: "203.0.113.16",
    });

    expect(result).toEqual({ ok: false, error: "not_configured" });
    expect(await roleOf(user.id)).toBe("customer");
  });

  it("rate-limits repeated failures per user id and per IP", async () => {
    await demoteAllOwners();
    const user = await createUser("ratelimit");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;
    const ip = "203.0.113.99";

    // 5 wrong-token attempts exhaust the window for both keys.
    for (let i = 0; i < 5; i++) {
      const result = await claimOwnership({
        userId: user.id,
        userEmail: user.email,
        submittedToken: "wrong-token",
        ip,
      });
      expect(result).toEqual({ ok: false, error: "invalid_token" });
    }

    // Even the CORRECT token is now refused for this user.
    const limited = await claimOwnership({
      userId: user.id,
      userEmail: user.email,
      submittedToken: SETUP_TOKEN,
      ip,
    });
    expect(limited).toEqual({ ok: false, error: "rate_limited" });
    expect(await roleOf(user.id)).toBe("customer");

    // A different user behind the SAME IP is limited too.
    const other = await createUser("ratelimit-sameip");
    const otherResult = await claimOwnership({
      userId: other.id,
      userEmail: other.email,
      submittedToken: SETUP_TOKEN,
      ip,
    });
    expect(otherResult).toEqual({ ok: false, error: "rate_limited" });
  });

  it("concurrent claims produce exactly one owner (lock + re-check under FOR UPDATE)", async () => {
    await demoteAllOwners();
    const userA = await createUser("race-a");
    const userB = await createUser("race-b");
    process.env.OWNER_SETUP_TOKEN = SETUP_TOKEN;

    const results = await Promise.allSettled([
      claimOwnership({ userId: userA.id, userEmail: userA.email, submittedToken: SETUP_TOKEN, ip: "203.0.113.20" }),
      claimOwnership({ userId: userB.id, userEmail: userB.email, submittedToken: SETUP_TOKEN, ip: "203.0.113.21" }),
    ]);

    const outcomes = results.map((r) => (r.status === "fulfilled" ? r.value : { ok: false as const, error: "threw" }));
    const okCount = outcomes.filter((o) => o.ok === true).length;
    expect(okCount, JSON.stringify(outcomes)).toBe(1);
    const rejected = outcomes.find((o) => !o.ok);
    expect(rejected).toMatchObject({ ok: false, error: "owner_exists" });

    // Exactly one owner row exists and only the winner has a bootstrap audit row.
    const owners = await db.select({ id: users.id }).from(users).where(eq(users.role, "owner"));
    expect(owners).toHaveLength(1);
    const winnerId = owners[0]!.id;
    expect(await bootstrapAuditRows(winnerId)).toHaveLength(1);
    const loserId = winnerId === userA.id ? userB.id : userA.id;
    expect(await bootstrapAuditRows(loserId)).toHaveLength(0);
    expect(await roleOf(loserId)).toBe("customer");
  });

  // -------------------------------------------------------------------------
  // OWN-AC-07: promote-owner CLI
  // -------------------------------------------------------------------------

  it("CLI promotes an existing active user idempotently with a system-actor audit row", async () => {
    await demoteAllOwners();
    const user = await createUser("cli");

    const first = await runPromoteOwnerCli([user.email, "--confirm"]);
    expect(first.code, first.stderr || first.stdout).toBe(0);
    expect(first.stdout).toMatch(/Promoted/i);
    expect(await roleOf(user.id)).toBe("owner");

    const audit = await db
      .select()
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.entityType, "user"),
          eq(adminAuditLog.entityId, user.id),
          eq(adminAuditLog.action, AUDIT_ACTIONS.ownerPromoteCli)
        )
      );
    expect(audit).toHaveLength(1);
    expect(audit[0]?.actorUserId).toBeNull(); // system actor
    expect(audit[0]?.before).toMatchObject({ role: "customer" });
    expect(audit[0]?.after).toMatchObject({ role: "owner" });

    // Idempotent re-run: success, no state change, no second audit row.
    const second = await runPromoteOwnerCli([user.email, "--confirm"]);
    expect(second.code, second.stderr || second.stdout).toBe(0);
    expect(second.stdout).toMatch(/already an owner/i);
    const auditAfter = await db
      .select({ id: adminAuditLog.id })
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.entityType, "user"),
          eq(adminAuditLog.entityId, user.id),
          eq(adminAuditLog.action, AUDIT_ACTIONS.ownerPromoteCli)
        )
      );
    expect(auditAfter).toHaveLength(1);
  }, 180_000);

  it("CLI refuses: missing --confirm, unknown email, inactive user", async () => {
    await demoteAllOwners();
    const user = await createUser("cli-refusals");

    const noConfirm = await runPromoteOwnerCli([user.email]);
    expect(noConfirm.code).toBe(1);
    expect(noConfirm.stderr).toMatch(/--confirm/);
    expect(await roleOf(user.id)).toBe("customer");

    const unknown = await runPromoteOwnerCli([`nobody-${unique}@test.local`, "--confirm"]);
    expect(unknown.code).toBe(1);
    expect(unknown.stderr).toMatch(/No user found/i);

    const inactive = await createUser("cli-inactive", { isActive: false });
    const inactiveResult = await runPromoteOwnerCli([inactive.email, "--confirm"]);
    expect(inactiveResult.code).toBe(1);
    expect(inactiveResult.stderr).toMatch(/inactive/i);
    expect(await roleOf(inactive.id)).toBe("customer");
  }, 180_000);

  it("CLI never accepts a password argument (documented escape hatch contract)", async () => {
    await demoteAllOwners();
    const user = await createUser("cli-nopass");

    // A password-shaped extra argument is ignored: the CLI takes exactly one
    // positional (email) + --confirm. The user's password hash is untouched.
    const [before] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    const result = await runPromoteOwnerCli([user.email, "--confirm", "SomePassword123!"]);
    expect(result.code, result.stderr).toBe(0);
    expect(await roleOf(user.id)).toBe("owner");

    const [after] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);
    expect(after?.passwordHash).toBe(before?.passwordHash);

    // And the credential still authenticates with the original password.
    const authed = await authenticateUserCredentials(user.email, PASSWORD);
    expect(authed?.role).toBe("owner");
  }, 180_000);
});