import { describe, expect, it } from "vitest";
import {
  PROBE_CLOSE_TIMEOUT_SECONDS,
  PROBE_DEADLINE_MS,
  resolveDatabaseClientOptions,
  resolveProbeClientOptions,
} from "@/infrastructure/db/client-options";
import { LOCAL_DATABASE_URL } from "@/infrastructure/db/urls";

const POOLED =
  "postgresql://user:pass@ep-cool-darkness-123456-pooler.us-east-1.aws.neon.tech/commerce?sslmode=require";
const DIRECT =
  "postgresql://user:pass@ep-cool-darkness-123456.us-east-1.aws.neon.tech/commerce?sslmode=require";

describe("Unit: postgres client options (DBM-AC-03/04)", () => {
  it("uses a single connection on Vercel and five locally", () => {
    expect(resolveDatabaseClientOptions(POOLED, { VERCEL: "1" }).max).toBe(1);
    expect(resolveDatabaseClientOptions(POOLED, {}).max).toBe(5);
  });

  it("disables prepared statements for pooled URLs only", () => {
    expect(resolveDatabaseClientOptions(POOLED, {}).prepare).toBe(false);
    expect(resolveDatabaseClientOptions(DIRECT, {}).prepare).toBe(true);
    expect(resolveDatabaseClientOptions(LOCAL_DATABASE_URL, {}).prepare).toBe(true);
  });

  it("keeps bounded idle and connect timeouts", () => {
    const options = resolveDatabaseClientOptions(POOLED, {});
    expect(options.idle_timeout).toBe(20);
    expect(options.connect_timeout).toBe(10);
  });
});

describe("Unit: readiness probe client options (ISS-300 API-DB-AC-01/04)", () => {
  it("pins one connection and disables prepared statements for pooled URLs", () => {
    const options = resolveProbeClientOptions(POOLED);
    expect(options.max).toBe(1);
    expect(options.prepare).toBe(false);
    expect(options.prepare).toBe(resolveDatabaseClientOptions(POOLED, { VERCEL: "1" }).prepare);
  });

  it("keeps one connection on non-Vercel hosts too", () => {
    expect(resolveProbeClientOptions(DIRECT).max).toBe(1);
    expect(resolveProbeClientOptions(LOCAL_DATABASE_URL).max).toBe(1);
    expect(resolveProbeClientOptions(DIRECT).prepare).toBe(true);
  });

  it("bounds connect and the client-side deadline without startup parameters", () => {
    const options = resolveProbeClientOptions(DIRECT);
    expect(options.connect_timeout).toBe(3);
    // Neon's pooled endpoint rejects unsupported startup parameters, so the
    // probe must not carry `statement_timeout` (or any `connection` override).
    expect(options).not.toHaveProperty("connection");
    expect(PROBE_DEADLINE_MS).toBe(3_000);
    expect(PROBE_CLOSE_TIMEOUT_SECONDS).toBe(1);
  });
});
