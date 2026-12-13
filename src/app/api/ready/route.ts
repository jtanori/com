import { NextResponse } from "next/server";
import postgres from "postgres";
import { explicitRuntimeDatabaseUrl, postgresJsConnectionString } from "@/infrastructure/db/urls";
import { resolveProbeClientOptions } from "@/infrastructure/db/client-options";
import { resolveEmailTransport } from "@/modules/email/transport";
import {
  describeLlmConfigForDiagnostics,
  getLlmConfig,
} from "@/modules/ai-deliverables/llm-config";

export const dynamic = "force-dynamic";

type CheckState = "ok" | "fail" | "not_configured";

// Readiness: real connectivity to required infrastructure.
// States are explicit per the spec: ok / not_configured / fail.
export async function GET() {
  const checks: Record<string, CheckState> = {};
  let ready = true;

  // Same explicit resolution as the application (`DATABASE_URL` → `POSTGRES_URL`)
  // but with no localhost fallback: a blank configuration is `not_configured`,
  // not a probe against a database the deployment never named (ISS-300).
  const dbUrl = explicitRuntimeDatabaseUrl();
  if (!dbUrl) {
    checks.database = "not_configured";
    ready = false;
  } else {
    let sql: ReturnType<typeof postgres> | undefined;
    try {
      sql = postgres(postgresJsConnectionString(dbUrl), resolveProbeClientOptions(dbUrl));
      await sql`select 1`;
      checks.database = "ok";
    } catch {
      checks.database = "fail";
      ready = false;
    } finally {
      // Close every probe client that was actually constructed, exactly once,
      // including after a failed or timed-out query. `end()` is bounded so a
      // wedged socket cannot hold the response open; a close failure must not
      // change the already-recorded probe result.
      if (sql) {
        try {
          await sql.end({ timeout: 5 });
        } catch {
          // ignored: the probe result is authoritative
        }
      }
    }
  }

  // Optional integrations are reported but never block readiness. A configured
  // service is `ok`; an absent one is `not_configured`; a contradictory
  // production config is `fail` without taking the whole app out of rotation.
  checks.storage = process.env.S3_ENDPOINT || process.env.S3_BUCKET_NAME ? "ok" : "not_configured";
  const mail = resolveEmailTransport();
  checks.mail = mail.blocked ? "fail" : mail.transport ? "ok" : "not_configured";
  try {
    checks.llm =
      describeLlmConfigForDiagnostics(getLlmConfig()).status === "configured"
        ? "ok"
        : "not_configured";
  } catch {
    checks.llm = "fail";
  }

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
