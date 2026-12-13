import { NextResponse } from "next/server";
import postgres from "postgres";
import { explicitRuntimeDatabaseUrl, postgresJsConnectionString } from "@/infrastructure/db/urls";
import {
  PROBE_CLOSE_TIMEOUT_SECONDS,
  PROBE_DEADLINE_MS,
  resolveProbeClientOptions,
} from "@/infrastructure/db/client-options";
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
    let deadline: ReturnType<typeof setTimeout> | undefined;
    try {
      sql = postgres(postgresJsConnectionString(dbUrl), resolveProbeClientOptions(dbUrl));
      // Client-side deadline, not a server startup parameter: the pooled Neon
      // endpoint rejects `statement_timeout` in the startup packet. Racing the
      // query lets an unresponsive server produce a controlled 503, and the
      // `finally` path force-closes the throwaway client.
      const timeout = new Promise<never>((_resolve, reject) => {
        deadline = setTimeout(
          () => reject(new Error("readiness probe deadline exceeded")),
          PROBE_DEADLINE_MS,
        );
      });
      await Promise.race([sql`select 1`, timeout]);
      checks.database = "ok";
    } catch {
      checks.database = "fail";
      ready = false;
    } finally {
      if (deadline) clearTimeout(deadline);
      // Close every probe client that was actually constructed, exactly once,
      // including after a failed or timed-out query. The short close timeout
      // force-closes a wedged socket; a close failure must not change the
      // already-recorded probe result.
      if (sql) {
        try {
          await sql.end({ timeout: PROBE_CLOSE_TIMEOUT_SECONDS });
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
