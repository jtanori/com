import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { adminAuditLog } from "@/infrastructure/db/schema";
import { isUniqueViolation } from "../errors";
import { StockBelowReservedError, StockOutOfRangeError } from "@/modules/inventory/types";
import { parseImportFile } from "./parser";
import { classifyCatalog, planHash } from "./validation";
import { PlanDepthError } from "./plan";
import {
  addAppliedCounts,
  applyProductPlan,
  emptyAppliedCounts,
  type AppliedProductCounts,
} from "./apply";
import type { ImportCommitResult, ImportFormat, ImportPreview } from "./types";
import { importCommitFailed, type ImportCommitOutcome } from "./outcome";
import { createLogger } from "@/infrastructure/logging/logger";

const log = createLogger("catalog.import");

type CatalogDb = typeof db;
type CatalogTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export function hashImportFile(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

export async function previewCatalogImport(input: {
  text: string;
  filename: string;
  contentType?: string;
  categoryMap?: Record<string, string>;
  defaultCategoryId?: string;
}): Promise<ImportPreview> {
  const fileHash = hashImportFile(input.text);
  const parsed = parseImportFile(input);
  const classified = await classifyCatalog(parsed, {
    categoryMap: input.categoryMap,
    defaultCategoryId: input.defaultCategoryId,
  });
  let hash = "";
  try {
    hash = planHash(classified.plan);
  } catch (error) {
    if (!(error instanceof PlanDepthError)) throw error;
    classified.issues.push({
      row: null,
      message: "Nested fields exceed the supported depth",
      code: "metadata_too_deep",
    });
  }

  return {
    ok: classified.issues.length === 0,
    format: parsed.format,
    fileHash,
    previewToken: "",
    planHash: hash,
    mode: "sync",
    requiresInventoryCapability: classified.plan.requiresInventoryCapability,
    summary: classified.summary,
    products: classified.plan.products.map((product) => ({
      row: product.row,
      slug: product.slug,
      title: (product.input as { title: string }).title,
      variants: product.input.variants.length,
      action: product.action,
      deactivates: product.deactivateVariantIds.length,
    })),
    deactivations: classified.plan.products.flatMap((product) =>
      product.deactivateVariants.map((variant) => ({
        row: product.row,
        slug: product.slug,
        sku: variant.sku,
        variantId: variant.id,
      })),
    ),
    issues: classified.issues,
    categorySelection: classified.categorySelection,
  };
}

export async function findCommittedImport(
  database: CatalogDb | CatalogTx,
  input: {
    actorId: string;
    fileHash: string;
    format: ImportFormat | null;
    previewId: string;
  },
): Promise<ImportCommitResult | null> {
  const [prior] = await database
    .select({ after: adminAuditLog.after })
    .from(adminAuditLog)
    .where(
      and(
        eq(adminAuditLog.action, "catalog.import.commit"),
        eq(adminAuditLog.actorUserId, input.actorId),
        sql`${adminAuditLog.after}->>'fileHash' = ${input.fileHash}`,
        sql`coalesce(${adminAuditLog.after}->>'format', '') = ${input.format ?? ""}`,
        sql`${adminAuditLog.after}->>'previewId' = ${input.previewId}`,
      ),
    )
    .limit(1);
  if (!prior?.after || typeof prior.after !== "object") return null;

  const after = prior.after as Record<string, unknown>;
  const count = (key: string, fallback = 0): number => Number(after[key] ?? fallback);
  return {
    ok: true,
    createdProducts: count("createdProducts", count("products")),
    updatedProducts: count("updatedProducts"),
    skippedProducts: count("skippedProducts"),
    createdVariants: count("createdVariants", count("variants")),
    updatedVariants: count("updatedVariants"),
    deactivatedVariants: count("deactivatedVariants"),
    stockChanges: count("stockChanges"),
    replayed: true,
    issues: [],
  };
}

export function recoverCommittedImport(input: {
  actorId: string;
  fileHash: string;
  format: ImportFormat | null;
  previewId: string;
}): Promise<ImportCommitResult | null> {
  return findCommittedImport(db, input);
}

/**
 * Commits a classified catalog in one transaction. A same-preview retry
 * recovers the audit counts instead of writing twice; the plan hash rejects a
 * database state that changed after the preview.
 */
export async function commitCatalogImport(input: {
  text: string;
  filename: string;
  contentType?: string;
  actorId: string;
  /** The `jti` of the preview token; a fresh preview starts a new import. */
  previewId: string;
  /** The plan hash signed into the preview token. */
  expectedPlanHash?: string;
  /** Required when the plan deactivates variants. */
  confirmDeactivations?: boolean;
  /** Transport metadata recorded in the audit row. */
  transport?: "presigned" | "multipart";
  /** SHA-256 hash of the presigned object key (never the raw key). */
  objectKeyHash?: string;
  /** Same mapping/default used by the preview; the plan hash binds the result. */
  categoryMap?: Record<string, string>;
  defaultCategoryId?: string;
}): Promise<ImportCommitOutcome> {
  const fileHash = hashImportFile(input.text);
  const parsed = parseImportFile(input);
  const format = parsed.format;

  const alreadyCommitted = await findCommittedImport(db, {
    actorId: input.actorId,
    fileHash,
    format,
    previewId: input.previewId,
  });
  if (alreadyCommitted) return { ok: true, replayed: true, result: alreadyCommitted };

  let result: ImportCommitOutcome | undefined;

  try {
    await db.transaction(async (tx) => {
      const lockKey = `catalog-import:${input.actorId}:${fileHash}:${format ?? "none"}`;
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${lockKey})::bigint)`);

      const committed = await findCommittedImport(tx, {
        actorId: input.actorId,
        fileHash,
        format,
        previewId: input.previewId,
      });
      if (committed) {
        result = { ok: true, replayed: true, result: committed };
        return;
      }

      const classified = await classifyCatalog(parsed, {
        lock: true,
        database: tx,
        categoryMap: input.categoryMap,
        defaultCategoryId: input.defaultCategoryId,
      });
      let currentPlanHash: string;
      try {
        currentPlanHash = planHash(classified.plan);
      } catch (error) {
        if (!(error instanceof PlanDepthError)) throw error;
        result = rejected([
          {
            row: null,
            message: "Nested fields exceed the supported depth",
            code: "metadata_too_deep",
          },
        ]);
        return;
      }
      if (input.expectedPlanHash && currentPlanHash !== input.expectedPlanHash) {
        result = rejected([
          {
            row: null,
            message: "The catalog changed after this preview; preview the file again.",
            code: "preview_stale",
          },
        ]);
        return;
      }

      if (classified.issues.length > 0 || classified.plan.products.length === 0) {
        result = rejected(
          classified.issues.length > 0
            ? classified.issues
            : [{ row: null, message: "No products to import", code: "empty_import" }],
        );
        return;
      }

      if (classified.summary.deactivate > 0 && input.confirmDeactivations !== true) {
        result = rejected([
          {
            row: null,
            message:
              "This import deactivates variants. Confirm the deactivation list before committing.",
            code: "deactivations_unconfirmed",
          },
        ]);
        return;
      }

      let counts: AppliedProductCounts = emptyAppliedCounts();
      const ordered = [...classified.plan.products].sort((left, right) =>
        left.slug.localeCompare(right.slug),
      );
      for (const product of ordered) {
        counts = addAppliedCounts(counts, await applyProductPlan(product, tx));
      }

      await tx.insert(adminAuditLog).values({
        actorUserId: input.actorId,
        action: "catalog.import.commit",
        entityType: "catalog_import",
        entityId: null,
        before: null,
        after: {
          fileHash,
          format,
          previewId: input.previewId,
          planHash: currentPlanHash,
          ...(input.transport ? { transport: input.transport } : {}),
          ...(input.objectKeyHash ? { objectKeyHash: input.objectKeyHash } : {}),
          ...counts,
        },
      });
      result = { ok: true, replayed: false, result: { ok: true, ...counts, issues: [] } };
    });
  } catch (error) {
    // A transaction that throws rolls back, but the outcome is still ambiguous until the
    // committed audit row is checked: the failure can happen after a concurrent same-preview
    // commit wins. Only a stored receipt is evidence that data was written.
    const committed = await findCommittedImport(db, {
      actorId: input.actorId,
      fileHash,
      format,
      previewId: input.previewId,
    });
    if (committed) return { ok: true, replayed: true, result: committed };

    if (error instanceof StockOutOfRangeError) {
      return rejected([
        {
          row: null,
          message: "Stock would exceed the supported inventory range; review the file.",
          code: "stock_out_of_range",
        },
      ]);
    }
    if (error instanceof StockBelowReservedError) {
      return rejected([
        {
          row: null,
          message:
            "Stock changed and would drop below the reserved quantity; preview the file again.",
          code: "stock_below_reserved",
        },
      ]);
    }
    if (isUniqueViolation(error)) {
      log.warn("import commit hit a unique violation", { outcome: "import_commit_conflict" });
      return importCommitFailed("import_commit_conflict", "unique_violation");
    }
    // Never surface the driver message: it can contain SQL, table names or raw row values.
    log.error("import commit failed unexpectedly", { outcome: "import_commit_failed" });
    return importCommitFailed("import_commit_failed", "unexpected_error");
  }

  if (!result) {
    // A missing result means the transaction callback returned without assigning one. The
    // audit row was already checked above, so nothing can be claimed as applied.
    log.error("import commit produced no result", { outcome: "import_commit_incomplete" });
    return importCommitFailed("import_commit_incomplete", "missing_result");
  }
  return result;
}

function rejected(issues: ImportCommitResult["issues"]): ImportCommitOutcome {
  return { ok: false, status: "invalid", issues };
}
