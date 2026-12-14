import type { ImportIssue } from "./contract";

/**
 * Catalog-import diagnostics as stable codes (ISS-309 / ADR-046).
 *
 * Before this module every diagnostic was a sentence assembled inside the parser
 * or the planner, so the same problem had different wording per format, and no
 * caller could branch on it. A diagnostic is now `{ row, field, code, params }`;
 * the human text lives in `messages/<locale>.json` under `ApiImport` and is
 * rendered once, at the boundary that knows the request locale.
 *
 * `row` is the 1-based file row (or product index for JSON), `field` is the
 * source column/key, so automation keeps the location no matter the language.
 */
export const IMPORT_DIAGNOSTIC_CODES = [
  // File-level
  "file_empty",
  "file_invalid_json",
  "format_unsupported",
  "delimited_row_too_wide",
  "delimited_too_many_rows",
  "delimited_unclosed_quote",
  "too_many_diagnostics",
  "products_limit",
  "records_limit",
  "variants_limit",
  "lines_limit",
  // Delimited headers
  "column_required",
  "field_not_importable",
  // Product / variant shape
  "product_not_object",
  "variant_not_object",
  "field_required",
  "variants_required",
  "field_invalid",
  "field_invalid",
  "field_json_invalid",
  "field_boolean_invalid",
  "field_non_negative_integer",
  "field_string_or_null",
  "field_non_empty_string",
  "field_json_object",
  "field_json_array",
  "field_number",
  "duplicate_row_value",
  "category_required",
  "category_clear_forbidden",
  "inventory_missing",
  "stock_mode_new_variant",
  "nested_too_deep",
  // Money and stock
  "price_required",
  "price_invalid",
  "price_cents_invalid",
  "compare_at_price_invalid",
  "weight_invalid",
  "stock_integer_required",
  "stock_negative",
  "stock_mode_invalid",
  "stock_mode_requires_stock",
  // Currency and catalog state
  "currency_unconfigured",
  "currency_invalid",
  "currency_blank",
  "currency_mismatch",
  "slug_conflict",
  "sku_conflict",
  "stock_out_of_range",
  "stock_below_reserved",
  "option_conflict",
  "option_type_conflict",
  // Categories
  "invalid_category",
  "invalid_category_map",
  "unknown_category",
  "ambiguous_category",
  "inactive_category",
  // Commit failure codes (GH-308 outcome envelope; localized by the route)
  "import_commit_conflict",
  "import_commit_incomplete",
  "import_commit_failed",
  // Commit lifecycle
  "preview_stale",
  "deactivations_unconfirmed",
  "no_products",
  "metadata_too_deep",
  "concurrent_conflict",
  "import_failed",
  "import_no_result",
  "import_failed",
  "records_limit",
  "images_limit",
  "options_limit",
  "option_values_limit",
  "images_per_product_limit",
  "options_per_product_limit",
] as const;

export type ImportDiagnosticCode = (typeof IMPORT_DIAGNOSTIC_CODES)[number];

const IMPORT_DIAGNOSTIC_CODE_SET: ReadonlySet<string> = new Set(IMPORT_DIAGNOSTIC_CODES);

export function isImportDiagnosticCode(value: string): value is ImportDiagnosticCode {
  return IMPORT_DIAGNOSTIC_CODE_SET.has(value);
}

export type ImportDiagnosticParams = Record<string, string | number>;

/**
 * Builds one diagnostic. The message is filled by `localizeImportIssues`, which
 * is the only place that reads a catalog.
 */
export function importIssue(input: {
  row: number | null;
  field?: string;
  code: ImportDiagnosticCode;
  params?: ImportDiagnosticParams;
}): ImportIssue {
  return {
    row: input.row,
    ...(input.field === undefined ? {} : { field: input.field }),
    code: input.code,
    message: "",
    ...(input.params === undefined ? {} : { params: input.params }),
  };
}
