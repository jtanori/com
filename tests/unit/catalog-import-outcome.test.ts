import { describe, expect, it } from "vitest";
import {
  IMPORT_COMMIT_FAILURE_MESSAGES,
  importCommitFailed,
  type ImportCommitOutcome,
} from "../../src/modules/catalog/import/outcome";
import {
  importCommitResponse,
  importPreviewResponse,
} from "../../src/app/api/v1/admin/products/import/_lib/respond";
import type { ImportPreview } from "../../src/modules/catalog/import/contract";

/**
 * GH-308: the status code is what tells an operator "fix the file" apart from
 * "the server failed". These tests pin the one mapper both transports use, so a
 * future refactor cannot quietly flatten a fault back into `200 ok:false`.
 */

const receipt: ImportCommitOutcome = {
  ok: true,
  replayed: false,
  result: {
    ok: true,
    createdProducts: 1,
    updatedProducts: 0,
    skippedProducts: 0,
    createdVariants: 2,
    updatedVariants: 0,
    deactivatedVariants: 0,
    stockChanges: 2,
    issues: [],
  },
};

function previewFixture(): ImportPreview {
  return {
    ok: false,
    format: "csv",
    fileHash: "hash",
    previewToken: "token",
    planHash: "plan",
    mode: "sync",
    requiresInventoryCapability: false,
    summary: { products: 1, variants: 1, errors: 1, create: 1, update: 0, skip: 0, deactivate: 0 },
    products: [],
    deactivations: [],
    issues: [{ row: 2, field: "price", message: "price must be a number", code: "invalid_price" }],
    categorySelection: { requiresDefaultCategory: false, unresolved: [] },
  };
}

describe("import commit outcome mapper (GH-308)", () => {
  it("returns 200 with the receipt for a committed outcome", async () => {
    const response = importCommitResponse(receipt);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: receipt.result });
  });

  it("keeps 200 with row diagnostics and zero counts for an expected conflict", async () => {
    const response = importCommitResponse({
      ok: false,
      status: "invalid",
      issues: [
        {
          row: 3,
          field: "sku",
          message: "SKU belongs to a different product",
          code: "sku_conflict",
        },
        { row: null, message: "Preview again", code: "preview_stale" },
      ],
    });
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      data: { ok: boolean; issues: Array<{ code?: string }>; createdProducts: number };
    };
    expect(body.data.ok).toBe(false);
    expect(body.data.createdProducts).toBe(0);
    expect(body.data.issues.map((issue) => issue.code)).toEqual(["sku_conflict", "preview_stale"]);
  });

  it("uses 409 for a unique-victim conflict and 500 for other failures", async () => {
    const conflict = importCommitResponse(
      importCommitFailed("import_commit_conflict", "unique_violation"),
    );
    expect(conflict.status).toBe(409);

    for (const code of ["import_commit_failed", "import_commit_incomplete"] as const) {
      const response = importCommitResponse(importCommitFailed(code, "unexpected_error"));
      expect(response.status).toBe(500);
      const body = (await response.json()) as {
        data?: unknown;
        error: { code: string; message: string };
      };
      expect(body.data).toBeUndefined();
      expect(body.error.code).toBe(code);
      expect(body.error.message).toBe(IMPORT_COMMIT_FAILURE_MESSAGES[code]);
    }
  });

  it("never echoes internal detail in a failure envelope", async () => {
    // Even a hostile/verbose internal reason cannot leak: the mapper serializes
    // the fixed message only, never the reason.
    const failed = importCommitFailed("import_commit_failed", "unexpected_error");
    const serialized = JSON.stringify(await importCommitResponse(failed).json());
    expect(serialized).not.toMatch(/reason|unique_violation|missing_result|unexpected_error/);
  });

  it("returns 200 for a preview that carries row diagnostics", async () => {
    const preview = previewFixture();
    const response = importPreviewResponse(preview);
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      data: { ok: boolean; issues: Array<{ code?: string }> };
    };
    expect(body.data.ok).toBe(false);
    expect(body.data.issues[0]?.code).toBe("invalid_price");
  });
});
