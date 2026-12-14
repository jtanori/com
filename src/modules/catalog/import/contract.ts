/** Public import contract shared by the server route and the admin client. */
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
