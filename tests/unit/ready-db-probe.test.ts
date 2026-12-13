import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PROBE_DEADLINE_MS } from "@/infrastructure/db/client-options";

/**
 * `/api/ready` probe lifecycle (ISS-300 API-DB-AC-01/02).
 *
 * These cases exist because the previous probe closed its client only after a
 * successful query. A failed or hung `select 1` skipped `end()`, and a missing
 * `DATABASE_URL` skipped the probe entirely even when `POSTGRES_URL` was the
 * endpoint the application actually used.
 *
 * The driver is mocked: these assertions are about the route's control flow
 * (construct → query → close exactly once) and the options it passes, not about
 * postgres.js or PostgreSQL itself. Real connectivity evidence belongs to the
 * integration suite and to an operator's deployed-endpoint check.
 */

const probe = vi.hoisted(() => ({
  query: vi.fn(async (): Promise<unknown[]> => []),
  end: vi.fn(async (_options?: { timeout?: number }) => undefined),
  construct: vi.fn((_url: string, _options: unknown) => undefined),
  constructorError: null as Error | null,
}));

vi.mock("postgres", () => {
  const sql = Object.assign(() => probe.query(), { end: probe.end });
  return {
    default: (url: string, options: unknown) => {
      probe.construct(url, options);
      if (probe.constructorError) throw probe.constructorError;
      return sql;
    },
  };
});

// Deliberately no mocks for the email/LLM diagnostics: vitest runs this suite
// with `isolate: false`, so a module mock here would leak into the happy-path
// readiness test that asserts those checks. The route's database state is the
// only thing these cases depend on.

const POOLED =
  "postgres://app:pass@ep-cool-darkness-123456-pooler.us-east-1.aws.neon.tech/commerce?sslmode=verify-full&sslrootcert=system";
const DIRECT =
  "postgres://app:pass@ep-cool-darkness-123456.us-east-1.aws.neon.tech/commerce?sslmode=verify-full&sslrootcert=system";

const original = {
  DATABASE_URL: process.env.DATABASE_URL,
  POSTGRES_URL: process.env.POSTGRES_URL,
};

beforeEach(() => {
  probe.query.mockResolvedValue([]);
  probe.query.mockClear();
  probe.end.mockClear();
  probe.construct.mockClear();
  probe.constructorError = null;
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
});

afterEach(() => {
  for (const key of ["DATABASE_URL", "POSTGRES_URL"] as const) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

async function readiness() {
  // This suite runs with `isolate: false`; the sibling ready-llm-config suite
  // may have cached the route with its own driver mock. Reset so the route binds
  // to this suite's mock regardless of file order.
  vi.resetModules();
  const { GET } = await import("@/app/api/ready/route");
  const response = await GET();
  return {
    status: response.status,
    body: (await response.json()) as {
      status: string;
      checks: Record<string, string>;
    },
  };
}

describe("Unit: /api/ready closes its probe client exactly once (ISS-300)", () => {
  it("probes DATABASE_URL with one connection and a client-side deadline", async () => {
    process.env.DATABASE_URL = POOLED;

    const { status, body } = await readiness();

    expect(status).toBe(200);
    expect(body.checks.database).toBe("ok");
    expect(probe.end).toHaveBeenCalledTimes(1);
    expect(probe.end).toHaveBeenCalledWith({ timeout: 1 });
    expect(probe.construct).toHaveBeenCalledTimes(1);
    expect(probe.construct.mock.calls[0]?.[1]).toMatchObject({
      max: 1,
      prepare: false,
      connect_timeout: 3,
    });
    // Startup parameters are rejected by the pooled Neon endpoint.
    expect(probe.construct.mock.calls[0]?.[1]).not.toHaveProperty("connection");
  });

  it("closes the client once after a failed query and reports fail", async () => {
    process.env.DATABASE_URL = POOLED;
    probe.query.mockRejectedValue(new Error("connection terminated"));

    const { status, body } = await readiness();

    expect(status).toBe(503);
    expect(body.checks.database).toBe("fail");
    expect(probe.end).toHaveBeenCalledTimes(1);
    expect(probe.end).toHaveBeenCalledWith({ timeout: 1 });
  });

  it("fails and force-closes when the query never settles", async () => {
    process.env.DATABASE_URL = POOLED;
    vi.resetModules();
    vi.useFakeTimers();
    probe.query.mockReturnValue(new Promise(() => {}));
    try {
      const { GET } = await import("@/app/api/ready/route");
      const pending = GET();
      await vi.advanceTimersByTimeAsync(PROBE_DEADLINE_MS + 1);
      const response = await pending;

      expect(response.status).toBe(503);
      const body = (await response.json()) as { checks: Record<string, string> };
      expect(body.checks.database).toBe("fail");
      expect(probe.end).toHaveBeenCalledTimes(1);
      expect(probe.end).toHaveBeenCalledWith({ timeout: 1 });
    } finally {
      probe.query.mockResolvedValue([]);
      vi.useRealTimers();
    }
  });

  it("reports fail without closing a client that was never constructed", async () => {
    process.env.DATABASE_URL = POOLED;
    probe.constructorError = new Error("unparseable connection string");

    const { status, body } = await readiness();

    expect(status).toBe(503);
    expect(body.checks.database).toBe("fail");
    expect(probe.construct).toHaveBeenCalledTimes(1);
    expect(probe.end).not.toHaveBeenCalled();
  });

  it("stays not_configured when neither runtime URL is set", async () => {
    const { status, body } = await readiness();

    expect(status).toBe(503);
    expect(body.checks.database).toBe("not_configured");
    expect(probe.construct).not.toHaveBeenCalled();
    expect(probe.end).not.toHaveBeenCalled();
  });

  it("falls back to POSTGRES_URL, the same name the application resolves", async () => {
    process.env.POSTGRES_URL = DIRECT;

    const { status, body } = await readiness();

    expect(status).toBe(200);
    expect(body.checks.database).toBe("ok");
    // The route feeds the driver through `postgresJsConnectionString`, which
    // strips libpq-only `sslrootcert` (postgres.js would forward it as a startup
    // parameter PostgreSQL rejects). Assert the endpoint, not the literal string.
    expect(probe.construct.mock.calls[0]?.[0]).toContain("ep-cool-darkness-123456");
    expect(probe.construct.mock.calls[0]?.[0]).not.toContain("sslrootcert");
    expect(probe.end).toHaveBeenCalledTimes(1);
  });

  it("does not expose the connection string in the response", async () => {
    process.env.DATABASE_URL = POOLED;

    const { body } = await readiness();

    expect(JSON.stringify(body)).not.toContain("pass");
    expect(JSON.stringify(body)).not.toContain("neon.tech");
  });
});
