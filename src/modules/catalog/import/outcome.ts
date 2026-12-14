import type { ImportCommitResult, ImportIssue } from "./contract";

/**
 * Typed commit outcomes (GH-308).
 *
 * Before this module every commit ended as one `ImportCommitResult`, so the
 * HTTP layer could not tell a file the operator can fix (`preview_stale`,
 * `sku_conflict`, a stock conflict) from an unexpected persistence failure or a
 * missing transaction result. Both transports returned `200 { data }` with
 * `ok: false`, which made a server fault look like a usable preview.
 *
 * The service now returns one of three kinds:
 *
 * - `committed` — the row is real; the receipt reflects `admin_audit_log`.
 * - `invalid`   — expected, row-level diagnostics; `200` with stable codes.
 * - `failed`    — unexpected write failure or a missing result. The response is
 *                 a generic 5xx, never a successful result, and never claims a
 *                 rollback because the commit outcome is ambiguous.
 */

/** Stable codes for an unexpected commit failure (never row diagnostics). */
export type ImportCommitFailureCode =
  "import_commit_conflict" | "import_commit_incomplete" | "import_commit_failed";

export interface ImportCommitValidated {
  ok: true;
  /** True when an earlier committed run for the same preview was recovered. */
  replayed: boolean;
  result: ImportCommitResult;
}

export interface ImportCommitRejected {
  ok: false;
  status: "invalid";
  /** Row/file diagnostics with stable codes; safe to show to the operator. */
  issues: ImportIssue[];
}

export interface ImportCommitFailed {
  ok: false;
  status: "failed";
  /** Generic code only: no SQL, raw rows, provider output, keys or tokens. */
  code: ImportCommitFailureCode;
  /** Operator-safe copy; never contains driver or storage details. */
  message: string;
  /** Server-side reason for logs; never serialized to the client. */
  reason: "unique_violation" | "missing_result" | "unexpected_error";
}

export type ImportCommitOutcome = ImportCommitValidated | ImportCommitRejected | ImportCommitFailed;

export const IMPORT_COMMIT_FAILURE_MESSAGES: Record<ImportCommitFailureCode, string> = {
  import_commit_conflict:
    "The import could not be completed because it conflicted with a concurrent change. Nothing is reported as applied; check the catalog before retrying.",
  import_commit_incomplete:
    "The import did not produce a result. Nothing is reported as applied; check the catalog before retrying.",
  import_commit_failed:
    "The import could not be completed. Nothing is reported as applied; check the catalog before retrying.",
};

export function importCommitFailed(
  code: ImportCommitFailureCode,
  reason: ImportCommitFailed["reason"],
): ImportCommitFailed {
  return {
    ok: false,
    status: "failed",
    code,
    message: IMPORT_COMMIT_FAILURE_MESSAGES[code],
    reason,
  };
}

/** True when an outcome carries a receipt the caller may treat as applied. */
export function isCommittedImport(outcome: ImportCommitOutcome): outcome is ImportCommitValidated {
  return outcome.ok;
}
