import { NextResponse } from "next/server";
import postgres from "postgres";
import { postgresJsConnectionString } from "@/infrastructure/db/urls";
import { resolveEmailTransport } from "@/modules/email/transport";
import { describeLlmConfigForDiagnostics } from "@/modules/ai-deliverables/llm-config";
import { getEffectiveLlmConfig } from "@/modules/settings/runtime";

export const dynamic = "force-dynamic";

type CheckState = "ok" | "fail" | "not_configured";

/**
 * Deadline for the optional LLM check.
 *
 * `getEffectiveLlmConfig` reads the settings row (60s `unstable_cache`). On a cold or
 * expired cache that is a database round trip, and the shared client sets no statement
 * or pool-acquisition timeout, so a stalled query can outlive the health probe's own
 * deadline. The check is optional: it is reported, never allowed to block readiness -
 * and a readiness endpoint that hangs is not readiness. On timeout it reports `fail`,
 * which is honest (we could not read the configuration) without taking the app out of
 * rotation, because `ready` is driven by the database check alone.
 */
const LLM_CHECK_TIMEOUT_MS = 2_000;

async function readLlmCheckState(): Promise<CheckState> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const config = await Promise.race([
      getEffectiveLlmConfig(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("llm settings read timed out")),
          LLM_CHECK_TIMEOUT_MS,
        );
      }),
    ]);
    return describeLlmConfigForDiagnostics(config).status === "configured"
      ? "ok"
      : "not_configured";
  } catch {
    return "fail";
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Readiness: real connectivity to required infrastructure.
// States are explicit per the spec: ok / not_configured / fail.
export async function GET() {
  const checks: Record<string, CheckState> = {};
  let ready = true;

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    checks.database = "not_configured";
    ready = false;
  } else {
    try {
      const sql = postgres(postgresJsConnectionString(dbUrl), { max: 1, connect_timeout: 3 });
      await sql`select 1`;
      await sql.end();
      checks.database = "ok";
    } catch {
      checks.database = "fail";
      ready = false;
    }
  }

  // Optional integrations are reported but never block readiness. A configured
  // service is `ok`; an absent one is `not_configured`; a contradictory
  // production config is `fail` without taking the whole app out of rotation.
  checks.storage = process.env.S3_ENDPOINT || process.env.S3_BUCKET_NAME ? "ok" : "not_configured";
  const mail = resolveEmailTransport();
  checks.mail = mail.blocked ? "fail" : mail.transport ? "ok" : "not_configured";
  // ISS-229: report the config the runtime and the module policy actually use
  // (admin setting > env > default), not the raw environment. Readiness used to
  // disagree with `/admin/llm-costs` whenever an operator stored a base URL.
  checks.llm = await readLlmCheckState();

  return NextResponse.json(
    {
      status: ready ? "ready" : "not_ready",
      checks,
      components: checks,
      timestamp: new Date().toISOString(),
    },
    { status: ready ? 200 : 503 },
  );
}
