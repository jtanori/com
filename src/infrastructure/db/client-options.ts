import { isPooledDatabaseUrl } from "./urls";

export interface DatabaseClientOptions {
  max: number;
  idle_timeout: number;
  connect_timeout: number;
  prepare: boolean;
}

/**
 * postgres.js options for the runtime client (ISS-123 §A.2).
 *
 * Neon's pooled endpoint is PgBouncer in transaction mode, which does not
 * support named prepared statements: `prepare` must be false there. On Vercel,
 * keep the per-instance pool small so many serverless instances do not exhaust
 * the database connection limit.
 */
export function resolveDatabaseClientOptions(
  url: string,
  env: Record<string, string | undefined> = process.env,
): DatabaseClientOptions {
  return {
    max: env.VERCEL ? 1 : 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: !isPooledDatabaseUrl(url),
  };
}

/**
 * Readiness probe budget (ISS-300 / ADR-044).
 *
 * The probe keeps its own throwaway client so it never reports ready off a warm
 * application pool, but it uses the same pooling/`prepare` policy as the app.
 *
 * The query is bounded **client-side**. A `statement_timeout` startup parameter
 * is deliberately not sent: the documented runtime URL is the Neon pooled
 * endpoint, and PgBouncer rejects unsupported startup parameters, so that
 * parameter would turn a healthy database into a 503. `connect_timeout` bounds
 * connection establishment; the deadline below bounds the whole attempt,
 * including a server that stops responding after the connection opens. The
 * `finally` path then force-closes the throwaway client with a short timeout, so
 * the abandoned socket cannot outlive the response by more than that bound.
 */
export const PROBE_CONNECT_TIMEOUT_SECONDS = 3;
export const PROBE_DEADLINE_MS = 3_000;
export const PROBE_CLOSE_TIMEOUT_SECONDS = 1;

export function resolveProbeClientOptions(url: string): DatabaseClientOptions {
  return {
    max: 1,
    idle_timeout: 20,
    connect_timeout: PROBE_CONNECT_TIMEOUT_SECONDS,
    prepare: !isPooledDatabaseUrl(url),
  };
}
