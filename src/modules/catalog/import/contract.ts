/** Public import contract shared by the server route and the admin client. */
import { z } from "zod";

export type ImportFormat = "csv" | "tsv" | "json" | "ndjson";

export interface ImportIssue {
  /** 1-based file row/product index; null for file-level problems. */
  row: number | null;
  /** Source column/key the diagnostic points at, when it has one. */
  field?: string;
  /**
   * Stable machine-readable code (`src/modules/catalog/import/diagnostics.ts`).
   * Branch on this, never on `message`.
   */
  code?: string;
  /**
   * Human text localized to the request locale. Rendered from `code` by
   * `localizeImportIssues`; empty only for diagnostics produced before
   * localization, which the route always fills in.
   */
  message: string;
  /** Allowlisted interpolation values for the localized message. */
  params?: Record<string, string | number>;
}

/**
 * JSON request shapes for the import routes (GH-308 AC-03).
 *
 * Validated with Zod before any storage read, preview or write. The schemas are
 * split by field on purpose: the route keeps its historic `400` codes
 * (`object_key_required`, `confirm_required`, `preview_required`,
 * `invalid_category_map`, `invalid_category`) and its check order, while Zod
 * owns the shape. Upload limits and the storage protocol are unchanged.
 */
export const ImportCategorySelectionSchema = z.object({
  /**
   * Raw import value -> category id. The snapshot rejects more than 500 keys so
   * a caller cannot send an unbounded map into the classifier.
   */
  categoryMap: z
    .record(z.string(), z.string().trim().min(1))
    .refine((value) => Object.keys(value).length <= 500, {
      message: "categoryMap has too many entries",
    })
    .optional(),
  defaultCategoryId: z.string().trim().min(1).optional(),
});

export const ImportObjectKeySchema = z.object({
  /** Actor-namespaced object key; ownership is checked after the shape. */
  objectKey: z.string().refine((value) => value.trim().length > 0, {
    message: "objectKey is required",
  }),
});

export const ImportCommitFlagsSchema = z.object({
  confirm: z.literal(true, { message: "Confirm the preview before committing" }),
  previewToken: z.string().refine((value) => value.trim().length > 0, {
    message: "Preview this exact file before committing the import",
  }),
  confirmDeactivations: z.boolean().optional(),
});

export const ImportJsonPreviewSchema = ImportCategorySelectionSchema.merge(ImportObjectKeySchema);

export const ImportJsonCommitSchema = ImportJsonPreviewSchema.merge(ImportCommitFlagsSchema);

export const ImportUploadIntentSchema = z.object({
  filename: z.string(),
  contentType: z.string().optional(),
  size: z.number().int().min(1).max(10_000_000),
});

export interface ImportPreview {
  ok: boolean;
  format: ImportFormat | null;
  fileHash: string;
  /** Signed by the preview route; required by commit for the same actor/file. */
  previewToken: string;
  /** Binds the confirmed create/update/deactivate plan. */
  planHash: string;
  mode: "sync" | "job";
  requiresInventoryCapability: boolean;
  summary: {
    products: number;
    variants: number;
    errors: number;
    create: number;
    update: number;
    skip: number;
    deactivate: number;
  };
  products: Array<{
    row: number;
    slug: string;
    title: string;
    variants: number;
    action: "create" | "update" | "skip";
    deactivates: number;
  }>;
  deactivations: Array<{ row: number; slug: string; sku: string; variantId: string }>;
  issues: ImportIssue[];
  categorySelection: {
    requiresDefaultCategory: boolean;
    unresolved: Array<{
      value: string;
      status: "unknown" | "ambiguous" | "inactive";
      candidates: Array<{ id: string; slug: string; name: string }>;
      /** Active category slugs the operator can map this value to. */
      available?: string[];
    }>;
  };
}

export interface ImportCommitResult {
  ok: boolean;
  createdProducts: number;
  updatedProducts: number;
  skippedProducts: number;
  createdVariants: number;
  updatedVariants: number;
  deactivatedVariants: number;
  stockChanges: number;
  /** True when an earlier committed run for the same preview was recovered. */
  replayed?: boolean;
  issues: ImportIssue[];
}
