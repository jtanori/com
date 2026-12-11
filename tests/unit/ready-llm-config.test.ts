import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * ISS-229: readiness must report the config the runtime actually uses.
 *
 * `/api/ready` called `getLlmConfig()` — a pure read of the ambient environment —
 * while the module policy and the adapter go through `getEffectiveLlmConfig()`,
 * which layers the admin configuration over it (ADR-035). An operator who stored a
 * base URL in admin therefore saw `llm: not_configured` on a deployment that was
 * generating fine, and the release smoke then contradicted `/admin/llm-costs`.
 *
 * The postgres client is stubbed so this stays a unit test; the LLM branch is the
 * subject and it runs before any query would.
 */

const mocks = vi.hoisted(() => ({
  getEffectiveLlmConfig: vi.fn(),
}));

vi.mock("@/modules/settings/runtime", () => ({
  getEffectiveLlmConfig: mocks.getEffectiveLlmConfig,
  getEffectiveLlmBudgetConfig: vi.fn(),
  buildLlmEnv: vi.fn(),
}));

vi.mock("@/infrastructure/db/urls", () => ({
  postgresJsConnectionString: (value: string) => value,
}));

vi.mock("@/modules/email/transport", () => ({
  resolveEmailTransport: () => ({ transport: "resend", blocked: false }),
}));

vi.mock("postgres", () => {
  const sql = Object.assign(async () => [], {
    end: async () => undefined,
  });
  return { default: () => sql };
});

/**
 * Unit files share one process (`isolate: false`), so the variable this file sets
 * is snapshotted and restored — deleting it would silently un-set a value another
 * suite depends on.
 */
const originalDatabaseUrl = process.env.DATABASE_URL;

afterEach(() => {
  vi.clearAllMocks();
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
});

async function readiness() {
  const { GET } = await import("@/app/api/ready/route");
  const response = await GET();
  return (await response.json()) as {
    status: string;
    checks: Record<string, string>;
  };
}

describe("Unit: readiness reports the admin-resolved LLM config (ISS-229)", () => {
  it("reports a stored local endpoint as ok", async () => {
    process.env.DATABASE_URL = "postgres://commerce:commerce@localhost:5433/commerce";
    mocks.getEffectiveLlmConfig.mockResolvedValue({
      provider: "ollama",
      model: "local-model",
      baseUrl: "http://host.docker.internal:11434/v1",
      isConfigured: true,
    });

    const body = await readiness();
    expect(body.checks.llm).toBe("ok");
    expect(mocks.getEffectiveLlmConfig).toHaveBeenCalled();
  });

  it("reports an unconfigured provider as not_configured without failing readiness", async () => {
    process.env.DATABASE_URL = "postgres://commerce:commerce@localhost:5433/commerce";
    mocks.getEffectiveLlmConfig.mockResolvedValue({
      provider: "openai",
      model: "gpt-4o-mini",
      baseUrl: "https://api.openai.com/v1",
      isConfigured: false,
    });

    const body = await readiness();
    expect(body.checks.llm).toBe("not_configured");
  });

  it("does not hang readiness when the settings read never settles", async () => {
    process.env.DATABASE_URL = "postgres://commerce:commerce@localhost:5433/commerce";
    // A stalled settings query: no statement timeout, no pool deadline. Readiness is
    // probed with its own deadline, so an unanswered promise here is an unhealthy
    // instance even though the database check on its own would pass.
    mocks.getEffectiveLlmConfig.mockReturnValue(new Promise(() => {}));

    const started = Date.now();
    const body = await readiness();
    const elapsed = Date.now() - started;

    expect(body.checks.llm).toBe("fail");
    expect(body.checks.database).toBe("ok");
    expect(elapsed).toBeLessThan(5_000);
  });

  it("reports fail — not a 500 — when the settings read throws", async () => {
    process.env.DATABASE_URL = "postgres://commerce:commerce@localhost:5433/commerce";
    mocks.getEffectiveLlmConfig.mockRejectedValue(new Error("database unreachable"));

    const body = await readiness();
    expect(body.checks.llm).toBe("fail");
    expect(body.checks.database).toBe("ok");
  });
});
