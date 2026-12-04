import { describe, it, expect, beforeEach } from "vitest";
import {
  validateOwnerTransition,
  validateOwnerDeactivation,
} from "@/modules/authorization/owner-governance";
import {
  verifyOwnerSetupToken,
  setupTokensEqual,
  matchesOwnerSetupEmail,
  isClaimRateLimited,
  recordClaimFailure,
  resetClaimRateLimit,
} from "@/modules/authorization/owner-setup";
import {
  isProductionRuntime,
  assertDevelopmentSeedAllowed,
} from "@/infrastructure/db/seed-policy";

// ---------------------------------------------------------------------------
// ISS-124 §B: pure owner-transition policy (no DB — the transactional wrappers
// in owner-governance.ts call these under the governance row lock).
// ---------------------------------------------------------------------------

describe("validateOwnerTransition (ISS-124 §B)", () => {
  const base = {
    targetIsActive: true,
    activeOwnerCount: 2,
  };

  it("blocks an admin actor from promoting anyone to owner", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "admin",
      targetCurrentRole: "customer",
      nextRole: "owner",
      activeOwnerCount: 1,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("forbidden");
  });

  it("blocks an admin actor from demoting an owner row even when another owner remains", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "admin",
      targetCurrentRole: "owner",
      nextRole: "admin",
      activeOwnerCount: 3,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("forbidden");
  });

  it("blocks customer/collaborator actors from any owner mutation", () => {
    for (const actorRole of ["customer", "collaborator"]) {
      const grant = validateOwnerTransition({
        ...base,
        actorRole,
        targetCurrentRole: "customer",
        nextRole: "owner",
      });
      expect(grant.allowed).toBe(false);
      const revoke = validateOwnerTransition({
        ...base,
        actorRole,
        targetCurrentRole: "owner",
        nextRole: "admin",
      });
      expect(revoke.allowed).toBe(false);
    }
  });

  it("allows an owner actor to grant owner", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "owner",
      targetCurrentRole: "customer",
      nextRole: "owner",
      activeOwnerCount: 1,
    });
    expect(verdict).toEqual({ allowed: true });
  });

  it("allows an owner actor to revoke owner while another active owner remains", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "owner",
      targetCurrentRole: "owner",
      nextRole: "admin",
      activeOwnerCount: 2,
    });
    expect(verdict).toEqual({ allowed: true });
  });

  it("blocks demoting the last active owner", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "owner",
      targetCurrentRole: "owner",
      nextRole: "admin",
      activeOwnerCount: 1,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("last_active_owner");
  });

  it("blocks an owner from self-demoting when they are the only active owner", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "owner",
      targetCurrentRole: "owner",
      nextRole: "customer",
      targetIsActive: true,
      activeOwnerCount: 1,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("last_active_owner");
  });

  it("allows demoting an INACTIVE owner even when it is the only owner row", () => {
    const verdict = validateOwnerTransition({
      targetIsActive: false,
      activeOwnerCount: 0,
      actorRole: "owner",
      targetCurrentRole: "owner",
      nextRole: "admin",
    });
    expect(verdict).toEqual({ allowed: true });
  });

  it("allows non-owner shuffling without any owner-count constraint", () => {
    const verdict = validateOwnerTransition({
      targetIsActive: true,
      activeOwnerCount: 0,
      actorRole: "admin",
      targetCurrentRole: "customer",
      nextRole: "collaborator",
    });
    expect(verdict).toEqual({ allowed: true });
  });

  it("rejects target roles outside the four allowed values", () => {
    const verdict = validateOwnerTransition({
      ...base,
      actorRole: "owner",
      targetCurrentRole: "customer",
      nextRole: "superuser",
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("invalid_role");
  });
});

describe("validateOwnerDeactivation (ISS-124 §B.3 + side-channel rule)", () => {
  it("blocks admins from deactivating any owner row", () => {
    const verdict = validateOwnerDeactivation({
      actorRole: "admin",
      targetIsActive: true,
      activeOwnerCount: 3,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("forbidden");
  });

  it("blocks deactivating the last active owner, even for an owner actor", () => {
    const verdict = validateOwnerDeactivation({
      actorRole: "owner",
      targetIsActive: true,
      activeOwnerCount: 1,
    });
    expect(verdict.allowed).toBe(false);
    if (!verdict.allowed) expect(verdict.code).toBe("last_active_owner");
  });

  it("allows an owner to deactivate a non-last active owner", () => {
    const verdict = validateOwnerDeactivation({
      actorRole: "owner",
      targetIsActive: true,
      activeOwnerCount: 2,
    });
    expect(verdict).toEqual({ allowed: true });
  });

  it("allows acting on an inactive owner row when no active owner exists", () => {
    const verdict = validateOwnerDeactivation({
      actorRole: "owner",
      targetIsActive: false,
      activeOwnerCount: 0,
    });
    expect(verdict).toEqual({ allowed: true });
  });
});

// ---------------------------------------------------------------------------
// ISS-124 §D: claim token comparison + email match (pure helpers)
// ---------------------------------------------------------------------------

describe("owner setup token comparison (ISS-124 §D)", () => {
  it("accepts an exact match", () => {
    expect(verifyOwnerSetupToken("bootstrap-token-abc123", "bootstrap-token-abc123")).toBe(true);
  });

  it("tolerates paste artifacts (surrounding whitespace) on the submitted value", () => {
    expect(verifyOwnerSetupToken("  bootstrap-token-abc123\n", "bootstrap-token-abc123")).toBe(
      true
    );
  });

  it("rejects a wrong token", () => {
    expect(verifyOwnerSetupToken("bootstrap-token-abc124", "bootstrap-token-abc123")).toBe(false);
  });

  it("rejects empty or missing submissions", () => {
    expect(verifyOwnerSetupToken("", "bootstrap-token-abc123")).toBe(false);
    expect(verifyOwnerSetupToken(null, "bootstrap-token-abc123")).toBe(false);
    expect(verifyOwnerSetupToken(undefined, "bootstrap-token-abc123")).toBe(false);
  });

  it("rejects everything when no token is configured", () => {
    expect(verifyOwnerSetupToken("bootstrap-token-abc123", null)).toBe(false);
    expect(verifyOwnerSetupToken("", null)).toBe(false);
  });

  it("compares SHA-256 digests (fixed-length, timing-safe inputs)", () => {
    expect(setupTokensEqual("a", "a")).toBe(true);
    expect(setupTokensEqual("a", "b")).toBe(false);
    // Equal raw length is not equality; digests differ for any input change.
    expect(setupTokensEqual("token", "token ")).toBe(false);
    expect(setupTokensEqual("x".repeat(64), "x".repeat(64))).toBe(true);
    expect(setupTokensEqual("x".repeat(64), `${"x".repeat(63)}y`)).toBe(false);
  });
});

describe("owner setup email match (ISS-124 §D)", () => {
  it("allows any email when OWNER_SETUP_EMAIL is unset", () => {
    expect(matchesOwnerSetupEmail("anyone@example.com", null)).toBe(true);
  });

  it("matches case-insensitively and tolerates whitespace when configured", () => {
    expect(matchesOwnerSetupEmail("Owner@Example.com", "owner@example.com")).toBe(true);
    expect(matchesOwnerSetupEmail(" owner@example.com ", "owner@example.com")).toBe(true);
  });

  it("rejects a mismatched email", () => {
    expect(matchesOwnerSetupEmail("someone-else@example.com", "owner@example.com")).toBe(false);
  });
});

describe("claim rate limiting (ISS-124 §D)", () => {
  beforeEach(() => {
    resetClaimRateLimit();
  });

  it("limits a key after 5 failures in the window", () => {
    const keys = ["user:1", "ip:203.0.113.7"];
    for (let i = 0; i < 5; i++) recordClaimFailure(keys);
    expect(isClaimRateLimited(keys)).toBe(true);
  });

  it("does not limit before the threshold", () => {
    const keys = ["user:2"];
    for (let i = 0; i < 4; i++) recordClaimFailure(keys);
    expect(isClaimRateLimited(keys)).toBe(false);
  });

  it("keeps keys independent", () => {
    recordClaimFailure(["user:3"], Date.now() - 1000);
    recordClaimFailure(["user:3"]);
    recordClaimFailure(["user:3"]);
    recordClaimFailure(["user:3"]);
    recordClaimFailure(["user:3"]);
    expect(isClaimRateLimited(["user:3"])).toBe(true);
    expect(isClaimRateLimited(["user:4"])).toBe(false);
    expect(isClaimRateLimited(["ip:198.51.100.9"])).toBe(false);
  });

  it("expires failures older than the 15-minute window", () => {
    const now = Date.now();
    const stale = now - 16 * 60 * 1000;
    for (let i = 0; i < 5; i++) recordClaimFailure(["user:5"], stale);
    expect(isClaimRateLimited(["user:5"], now)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// ISS-124 §F / OWN-AC-12: production seed refusal
// ---------------------------------------------------------------------------

describe("seed policy guard (ISS-124 §F)", () => {
  it("allows seeding outside production", () => {
    expect(isProductionRuntime({ NODE_ENV: "test" })).toBe(false);
    expect(isProductionRuntime({})).toBe(false);
    expect(() => assertDevelopmentSeedAllowed({ NODE_ENV: "development" })).not.toThrow();
    expect(() => assertDevelopmentSeedAllowed({})).not.toThrow();
  });

  it("refuses to seed when NODE_ENV=production", () => {
    expect(isProductionRuntime({ NODE_ENV: "production" })).toBe(true);
    expect(() => assertDevelopmentSeedAllowed({ NODE_ENV: "production" })).toThrow(
      /production/i
    );
  });

  it("refuses to seed on Vercel even outside an explicit production NODE_ENV", () => {
    expect(isProductionRuntime({ VERCEL: "1" })).toBe(true);
    expect(() => assertDevelopmentSeedAllowed({ VERCEL: "1" })).toThrow(/production/i);
  });
});