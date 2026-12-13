import { isNeonDatabaseUrl, isPooledDatabaseUrl } from "./urls";

/**
 * One endpoint-class policy for the runtime and migration endpoints (ISS-300
 * API-DB-AC-03).
 *
 * The application, the environment promotion check (`scripts/deploy/push-env.ts`)
 * and the release audit (`scripts/check-env-contract.ts`) previously each knew
 * part of this rule. They now share it here so a URL cannot pass one gate and
 * fail another for a different reason.
 *
 * This is deliberately only the *endpoint class* rule: protocol, and pooled vs
 * direct. TLS parameters, distinct roles, and live connectivity are separate
 * checks with their own evidence. Pure module: no database, no env access.
 */
export type DatabaseEndpointRole = "runtime" | "direct";

export interface DatabaseEndpointProblem {
  code: "protocol" | "pooled-required" | "direct-required";
  message: string;
}

/**
 * Problems that make a URL the wrong class for its role.
 *
 * - Direct endpoints must never be pooled (PgBouncer transaction mode cannot
 *   run session-level work such as migrations or `pg_dump`).
 * - Neon runtime endpoints should be the pooled endpoint; a direct Neon
 *   hostname works, but bypasses the connection pooling the deployment needs.
 *   Non-Neon deployments are not asked to pool.
 */
export function databaseEndpointProblems(
  role: DatabaseEndpointRole,
  value: string,
): DatabaseEndpointProblem[] {
  if (!/^postgres(ql)?:\/\//i.test(value)) {
    return [{ code: "protocol", message: "must be a postgres:// or postgresql:// URL" }];
  }
  if (role === "direct" && isPooledDatabaseUrl(value)) {
    return [{ code: "direct-required", message: "must be the direct (non-pooled) Neon endpoint" }];
  }
  if (role === "runtime" && isNeonDatabaseUrl(value) && !isPooledDatabaseUrl(value)) {
    return [{ code: "pooled-required", message: "must be the pooled Neon runtime endpoint" }];
  }
  return [];
}
