import { describe, expect, it } from "vitest";
import {
  describeDatabaseUrl,
  explicitDirectDatabaseUrl,
  explicitRuntimeDatabaseUrl,
  hasExplicitMigrationDatabaseUrl,
  hasExplicitRuntimeDatabaseUrl,
  isNeonDatabaseUrl,
  isPooledDatabaseUrl,
  LOCAL_DATABASE_URL,
  migrationDatabaseUrl,
  runtimeDatabaseUrl,
} from "@/infrastructure/db/urls";

const POOLED =
  "postgresql://user:pass@ep-cool-darkness-123456-pooler.us-east-1.aws.neon.tech/commerce?sslmode=require";
const DIRECT =
  "postgresql://user:pass@ep-cool-darkness-123456.us-east-1.aws.neon.tech/commerce?sslmode=require";
const LOCAL = LOCAL_DATABASE_URL;

describe("Unit: database URL resolution (DBM-AC-01/02)", () => {
  it("prefers DATABASE_URL for runtime, then POSTGRES_URL, then local", () => {
    expect(runtimeDatabaseUrl({ DATABASE_URL: POOLED, POSTGRES_URL: DIRECT })).toBe(POOLED);
    expect(runtimeDatabaseUrl({ POSTGRES_URL: DIRECT })).toBe(DIRECT);
    expect(runtimeDatabaseUrl({})).toBe(LOCAL);
  });

  it("prefers the direct migration URL in the documented order", () => {
    expect(
      migrationDatabaseUrl({
        DATABASE_URL_UNPOOLED: DIRECT,
        DIRECT_DATABASE_URL: "postgres://direct-alias/db",
        POSTGRES_URL_NON_POOLING: "postgres://non-pooling/db",
        DATABASE_URL: POOLED,
      }),
    ).toBe(DIRECT);

    expect(
      migrationDatabaseUrl({
        DIRECT_DATABASE_URL: "postgres://direct-alias/db",
        POSTGRES_URL_NON_POOLING: "postgres://non-pooling/db",
        DATABASE_URL: POOLED,
      }),
    ).toBe("postgres://direct-alias/db");

    expect(
      migrationDatabaseUrl({
        POSTGRES_URL_NON_POOLING: "postgres://non-pooling/db",
        DATABASE_URL: POOLED,
      }),
    ).toBe("postgres://non-pooling/db");

    expect(migrationDatabaseUrl({ DATABASE_URL: POOLED })).toBe(POOLED);
    expect(migrationDatabaseUrl({})).toBe(LOCAL);
  });

  it("ignores blank and whitespace-only values", () => {
    expect(
      migrationDatabaseUrl({
        DATABASE_URL_UNPOOLED: "   ",
        DATABASE_URL: POOLED,
      }),
    ).toBe(POOLED);
    expect(runtimeDatabaseUrl({ DATABASE_URL: "  ", POSTGRES_URL: DIRECT })).toBe(DIRECT);
  });

  it("reports whether a migration URL is explicitly configured", () => {
    expect(hasExplicitMigrationDatabaseUrl({})).toBe(false);
    expect(hasExplicitMigrationDatabaseUrl({ DATABASE_URL: "  " })).toBe(false);
    expect(hasExplicitMigrationDatabaseUrl({ DATABASE_URL: POOLED })).toBe(true);
    expect(hasExplicitMigrationDatabaseUrl({ DATABASE_URL_UNPOOLED: DIRECT })).toBe(true);
  });
});

describe("Unit: explicit endpoint resolution for guards and readiness (ISS-300)", () => {
  it("resolves runtime from DATABASE_URL then POSTGRES_URL, with no local fallback", () => {
    expect(explicitRuntimeDatabaseUrl({ DATABASE_URL: POOLED, POSTGRES_URL: DIRECT })).toBe(POOLED);
    expect(explicitRuntimeDatabaseUrl({ POSTGRES_URL: DIRECT })).toBe(DIRECT);
    expect(explicitRuntimeDatabaseUrl({})).toBeUndefined();
    expect(explicitRuntimeDatabaseUrl({ DATABASE_URL: "  ", POSTGRES_URL: "   " })).toBeUndefined();
  });

  it("reports whether the runtime endpoint is explicitly configured", () => {
    expect(hasExplicitRuntimeDatabaseUrl({})).toBe(false);
    expect(hasExplicitRuntimeDatabaseUrl({ POSTGRES_URL: DIRECT })).toBe(true);
    expect(hasExplicitRuntimeDatabaseUrl({ DATABASE_URL: POOLED })).toBe(true);
  });

  it("resolves the direct endpoint from the documented aliases only", () => {
    expect(explicitDirectDatabaseUrl({ DATABASE_URL_UNPOOLED: DIRECT })).toBe(DIRECT);
    expect(
      explicitDirectDatabaseUrl({
        DATABASE_URL_UNPOOLED: "   ",
        DIRECT_DATABASE_URL: "postgres://direct-alias/db",
      }),
    ).toBe("postgres://direct-alias/db");
    expect(
      explicitDirectDatabaseUrl({ POSTGRES_URL_NON_POOLING: "postgres://non-pooling/db" }),
    ).toBe("postgres://non-pooling/db");
    // The runtime URL is not a direct endpoint: falling back to it would make
    // the role-separation check compare the runtime role with itself.
    expect(explicitDirectDatabaseUrl({ DATABASE_URL: POOLED })).toBeUndefined();
    expect(explicitDirectDatabaseUrl({})).toBeUndefined();
  });
});

describe("Unit: pooled/direct classification (DBM-AC-01)", () => {
  it("detects -pooler hostnames, port 6432, and pgbouncer=true", () => {
    expect(isPooledDatabaseUrl(POOLED)).toBe(true);
    expect(isPooledDatabaseUrl("postgres://user:pass@db.example.com:6432/commerce")).toBe(true);
    expect(isPooledDatabaseUrl("postgres://user:pass@db.example.com/commerce?pgbouncer=true")).toBe(
      true,
    );
    expect(isPooledDatabaseUrl("postgres://user:pass@db.example.com/commerce?pgbouncer=TRUE")).toBe(
      true,
    );
  });

  it("does not flag direct or local URLs", () => {
    expect(isPooledDatabaseUrl(DIRECT)).toBe(false);
    expect(isPooledDatabaseUrl(LOCAL)).toBe(false);
    expect(isPooledDatabaseUrl("")).toBe(false);
  });

  it("classifies Neon hosts without making behavior provider-dependent", () => {
    expect(isNeonDatabaseUrl(POOLED)).toBe(true);
    expect(isNeonDatabaseUrl(DIRECT)).toBe(true);
    expect(isNeonDatabaseUrl("postgres://localhost:5433/commerce")).toBe(false);
    expect(isNeonDatabaseUrl("")).toBe(false);
  });

  it("describes a URL without the password", () => {
    const description = describeDatabaseUrl(DIRECT);
    expect(description).toContain("ep-cool-darkness-123456");
    expect(description).toContain("/commerce");
    expect(description).not.toContain("pass");
    expect(describeDatabaseUrl("")).toBe("unset");
  });
});
