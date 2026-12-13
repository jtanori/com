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

export interface DatabaseProbeClientOptions extends DatabaseClientOptions {
  connection: { statement_timeout: number };
}

/**
 * Readiness probe budget (ISS-300 / ADR-044).
 *
 * The probe keeps its own throwaway client so it never reports ready off a warm
 * application pool, but it uses the same pooling/`prepare` policy as the app.
 * `connect_timeout` only bounds connection establishment; `statement_timeout`
 * travels in the startup packet and makes PostgreSQL cancel a hung `select 1`,
 * so the request's `finally` cleanup is actually reachable. The near-3s budget
 * is the contract, not a `Promise.race` that leaves the query running.
 */
export const PROBE_CONNECT_TIMEOUT_SECONDS = 3;
export const PROBE_STATEMENT_TIMEOUT_MS = 3_000;

export function resolveProbeClientOptions(url: string): DatabaseProbeClientOptions {
  return {
    max: 1,
    idle_timeout: 20,
    connect_timeout: PROBE_CONNECT_TIMEOUT_SECONDS,
    prepare: !isPooledDatabaseUrl(url),
    connection: { statement_timeout: PROBE_STATEMENT_TIMEOUT_MS },
  };
}
