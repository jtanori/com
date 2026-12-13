import type { NextResponse } from "next/server";
import { json } from "@/app/api/v1/_lib/http";
import { createLogger } from "@/infrastructure/logging/logger";
import type { ImportPreview } from "@/modules/catalog/import/contract";
import type { ImportCommitOutcome } from "@/modules/catalog/import/outcome";

/**
 * The one place an import outcome becomes an HTTP response (GH-308).
 *
 * Both transports (multipart `file` and presigned `{ objectKey }`) call these
 * helpers, so a caller cannot receive different status semantics for the same
 * outcome.
 *
 * | Kind      | Status  | Body                                  |
 * | --------- | ------- | ------------------------------------- |
 * | committed | 200     | `{ data: <receipt> }`                 |
 * | invalid   | 200     | `{ data: { ok: false, issues } }`     |
 * | failed    | 409/500 | `{ error: { code, message } }`        |
 *
 * Row diagnostics keep 200 because they are the product of a successful read of
 * the file; a fault keeps a 5xx because nothing is reported as written. The
 * error envelope only carries a fixed code and message — never SQL, raw rows,
 * provider output, object keys or tokens.
 */

const log = createLogger("catalog.import.http");

export function importCommitResponse(outcome: ImportCommitOutcome): NextResponse {
  if (outcome.ok) {
    return json({ data: outcome.result });
  }
  if (outcome.status === "invalid") {
    // A rejected commit writes nothing; the receipt is all zeroes so a caller that
    // only reads counts still sees one consistent shape.
    return json({
      data: {
        ok: false,
        createdProducts: 0,
        updatedProducts: 0,
        skippedProducts: 0,
        createdVariants: 0,
        updatedVariants: 0,
        deactivatedVariants: 0,
        stockChanges: 0,
        issues: outcome.issues,
      },
    });
  }

  const status = outcome.code === "import_commit_conflict" ? 409 : 500;
  log.error("import commit returned a failure envelope", {
    outcome: outcome.code,
    reason: outcome.reason,
  });
  return json({ error: { code: outcome.code, message: outcome.message } }, { status });
}

/** Preview never fails on validation: 200 with `ok: false` and row diagnostics. */
export function importPreviewResponse(preview: ImportPreview): NextResponse {
  return json({ data: preview });
}
