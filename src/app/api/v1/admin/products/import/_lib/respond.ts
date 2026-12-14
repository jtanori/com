import type { NextResponse } from "next/server";
import { json } from "@/app/api/v1/_lib/http";
import { createLogger } from "@/infrastructure/logging/logger";
import { loadMessageNamespace } from "@/i18n/catalog";
import type { MessageLocale } from "@/i18n/locales";
import type { ImportPreview } from "@/modules/catalog/import/contract";
import {
  IMPORT_DIAGNOSTIC_NAMESPACE,
  localizeImportIssues,
} from "@/modules/catalog/import/localize";
import type { ImportCommitOutcome } from "@/modules/catalog/import/outcome";
import type { ImportIssue } from "@/modules/catalog/import/contract";

/**
 * The one place an import outcome becomes an HTTP response (GH-308), and the one
 * place import text is rendered (ISS-309).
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
 * the file; a fault keeps a 5xx because nothing is reported as written.
 *
 * Localization happens here, after the service has finished: the parser, the
 * classifier and the commit path only ever produce codes. Nothing is re-read to
 * find out which language to use.
 */

const log = createLogger("catalog.import.http");

/**
 * The codes this module's failure envelope may carry (GH-308's outcome type).
 * Mirrored from `ImportCommitFailureCode`; kept as a value so the catalog test
 * can assert each one has text in both languages.
 */
export const IMPORT_COMMIT_FAILURE_CODES = [
  "import_commit_conflict",
  "import_commit_incomplete",
  "import_commit_failed",
] as const;

/** Loads the request locale plus the store-default fallback for one namespace. */
async function diagnosticCatalogs(
  locale: MessageLocale,
): Promise<[Record<string, string>, Record<string, string>]> {
  const [catalog, fallback] = await Promise.all([
    loadMessageNamespace(locale, IMPORT_DIAGNOSTIC_NAMESPACE),
    loadMessageNamespace("en", IMPORT_DIAGNOSTIC_NAMESPACE),
  ]);
  return [catalog ?? {}, fallback ?? {}];
}

/** Renders import diagnostics in `locale`; codes, rows and params are untouched. */
export async function localizeIssues(
  issues: ImportIssue[],
  locale: MessageLocale,
): Promise<ImportIssue[]> {
  const [catalog, fallback] = await diagnosticCatalogs(locale);
  return localizeImportIssues(issues, catalog, fallback);
}

/**
 * Status per outcome. A concurrent-write conflict is `409` (the caller can
 * retry); everything else is a server fault and must not read as a usable
 * preview.
 */
function failureStatus(outcome: Extract<ImportCommitOutcome, { status: "failed" }>): number {
  return outcome.code === "import_commit_conflict" ? 409 : 500;
}

export async function importCommitResponse(
  outcome: ImportCommitOutcome,
  locale: MessageLocale,
): Promise<NextResponse> {
  if (outcome.ok) {
    return json({
      data: { ...outcome.result, issues: await localizeIssues(outcome.result.issues, locale) },
    });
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
        issues: await localizeIssues(outcome.issues, locale),
      },
    });
  }

  log.error("import commit returned a failure envelope", {
    outcome: outcome.code,
    reason: outcome.reason,
  });
  // The code is the contract; `outcome.message` is the English source of truth
  // and is never serialized directly.
  const [message] = await localizeIssues(
    [{ row: null, code: outcome.code, message: "", params: undefined }],
    locale,
  );
  return json(
    { error: { code: outcome.code, message: message?.message ?? outcome.message } },
    { status: failureStatus(outcome) },
  );
}

/** Preview never fails on validation: 200 with `ok: false` and row diagnostics. */
export async function importPreviewResponse(
  preview: ImportPreview,
  locale: MessageLocale,
): Promise<NextResponse> {
  return json({ data: { ...preview, issues: await localizeIssues(preview.issues, locale) } });
}
