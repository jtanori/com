import type { ImportFormat, ImportIssue, ParsedCatalog, RawProduct, RawVariant } from "./types";
import { importIssue } from "./diagnostics";

/**
 * Dependency-free catalog parser (ISS-213).
 *
 * CSV/TSV use one row per variant with the product columns repeated and JSON
 * columns for nested fields. JSON is an array of product objects; NDJSON is one
 * product object per line. The parser only shapes data; `validation.ts` resolves
 * categories, checks duplicates, and hands the result to `CreateProductSchema`.
 */

export function detectFormat(filename: string, contentType: string): ImportFormat | null {
  const name = filename.toLowerCase();
  if (name.endsWith(".csv")) return "csv";
  if (name.endsWith(".tsv")) return "tsv";
  if (name.endsWith(".json")) return "json";
  if (name.endsWith(".ndjson") || name.endsWith(".jsonl")) return "ndjson";
  if (contentType.includes("tab-separated")) return "tsv";
  if (contentType.includes("csv")) return "csv";
  if (contentType.includes("ndjson")) return "ndjson";
  if (contentType.includes("json")) return "json";
  return null;
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

const MAX_DELIMITED_COLUMNS = 200;
// Scan/memory budget; the public 5,000-record cap is applied after blank rows
// are discarded, so a file may contain blank separators without being refused.
const MAX_DELIMITED_ROWS = 10_000;
const MAX_JSON_PRODUCTS = 5_000;
const MAX_JSON_VARIANTS = 5_000;
const MAX_NDJSON_LINES = 10_000;
const MAX_DIAGNOSTICS = 200;

/**
 * `parseDelimited` raises plain errors for its three structural limits; the code
 * below maps them so a caller gets a stable diagnostic instead of prose. The
 * mapping is by exhaustive `if`, not by matching an English message.
 */
class DelimitedLimitError extends Error {
  constructor(
    readonly diagnostic:
      "delimited_row_too_wide" | "delimited_too_many_rows" | "delimited_unclosed_quote",
  ) {
    super(diagnostic);
    this.name = "DelimitedLimitError";
  }
}

function delimitedErrorCode(
  error: unknown,
): "delimited_row_too_wide" | "delimited_too_many_rows" | "delimited_unclosed_quote" {
  return error instanceof DelimitedLimitError ? error.diagnostic : "delimited_too_many_rows";
}

/** RFC 4180-style delimited parser; handles quotes, escaped quotes, and CRLF. */
export function parseDelimited(
  text: string,
  delimiter: string,
  limits: { maxRows?: number; maxColumns?: number } = {},
): string[][] {
  const input = stripBom(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index]!;
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
      if (limits.maxColumns && row.length > limits.maxColumns) {
        throw new DelimitedLimitError("delimited_row_too_wide");
      }
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      row.push(field);
      field = "";
      if (limits.maxColumns && row.length > limits.maxColumns) {
        throw new DelimitedLimitError("delimited_row_too_wide");
      }
      rows.push(row);
      if (limits.maxRows && rows.length > limits.maxRows) {
        throw new DelimitedLimitError("delimited_too_many_rows");
      }
      row = [];
    } else {
      field += char;
    }
  }

  if (quoted) {
    throw new DelimitedLimitError("delimited_unclosed_quote");
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (limits.maxColumns && row.length > limits.maxColumns) {
      throw new DelimitedLimitError("delimited_row_too_wide");
    }
    rows.push(row);
    if (limits.maxRows && rows.length > limits.maxRows) {
      throw new DelimitedLimitError("delimited_too_many_rows");
    }
  }
  return rows;
}

function normalizeHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

const normalizedHeaderCache = new WeakMap<readonly string[], string[]>();

function headerIndex(headers: string[], aliases: readonly string[]): number {
  let normalized = normalizedHeaderCache.get(headers);
  if (!normalized) {
    normalized = headers.map(normalizeHeader);
    normalizedHeaderCache.set(headers, normalized);
  }
  for (const alias of aliases) {
    const index = normalized.indexOf(normalizeHeader(alias));
    if (index >= 0) return index;
  }
  return -1;
}

function valueAt(row: string[], index: number): string {
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function parseJson<T>(
  value: string,
  fallback: T,
  issues: ImportIssue[],
  row: number,
  field: string,
): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    issues.push(importIssue({ row, field, code: "field_json_invalid", params: { field } }));
    return fallback;
  }
}

function parseInteger(value: string): number | null {
  if (!value) return null;
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isInteger(parsed) ? parsed : null;
}

function parseBoolean(
  value: string,
  field: string,
  row: number,
  issues: ImportIssue[],
): boolean | undefined {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  if (normalized === "true" || normalized === "1" || normalized === "yes") return true;
  if (normalized === "false" || normalized === "0" || normalized === "no") return false;
  issues.push(importIssue({ row, field, code: "field_boolean_invalid", params: { field } }));
  return undefined;
}

function parseStockMode(
  value: string,
  row: number,
  issues: ImportIssue[],
): "set" | "delta" | undefined {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  if (normalized === "set" || normalized === "delta") return normalized;
  issues.push(importIssue({ row, field: "stockMode", code: "stock_mode_invalid" }));
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

class ImportDepthError extends Error {}

function stableStringify(value: unknown, depth = 0): string {
  if (depth > 20) throw new ImportDepthError("product fields are nested too deeply");
  if (Array.isArray(value))
    return `[${value.map((item) => stableStringify(item, depth + 1)).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key], depth + 1)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

function optionalInteger(
  value: unknown,
  field: string,
  row: number,
  issues: ImportIssue[],
  allowNull = false,
): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) {
    if (allowNull) return null;
    issues.push(importIssue({ row, field, code: "field_non_negative_integer", params: { field } }));
    return undefined;
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    issues.push(importIssue({ row, field, code: "field_non_negative_integer", params: { field } }));
    return undefined;
  }
  return value;
}

function parsePriceCents(
  row: string[],
  header: string[],
  issues: ImportIssue[],
  rowNumber: number,
) {
  const centsIndex = headerIndex(header, ["priceInCents", "priceincents"]);
  const priceIndex = headerIndex(header, ["price"]);
  const cents = valueAt(row, centsIndex);
  if (cents) {
    const normalized = cents.replace(/,/g, "");
    if (!/^\d+$/.test(normalized)) {
      issues.push(
        importIssue({ row: rowNumber, field: "priceInCents", code: "price_cents_invalid" }),
      );
      return undefined;
    }
    return Number(normalized);
  }
  const price = valueAt(row, priceIndex);
  if (!price) {
    issues.push(importIssue({ row: rowNumber, field: "price", code: "price_required" }));
    return undefined;
  }
  const normalized = price.replace(/[$,\s]/g, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    issues.push(importIssue({ row: rowNumber, field: "price", code: "price_invalid" }));
    return undefined;
  }
  return Math.round(Number(normalized) * 100);
}

function required(
  row: string[],
  header: string[],
  aliases: readonly string[],
  field: string,
  rowNumber: number,
  issues: ImportIssue[],
): string {
  const value = valueAt(row, headerIndex(header, aliases));
  if (!value) {
    issues.push(importIssue({ row: rowNumber, field, code: "field_required", params: { field } }));
  }
  return value;
}

function parseDelimitedCatalog(
  text: string,
  delimiter: string,
  format: ImportFormat,
): ParsedCatalog {
  const issues: ImportIssue[] = [];
  let rows: string[][];
  try {
    rows = parseDelimited(text, delimiter, {
      maxRows: MAX_DELIMITED_ROWS + 1,
      maxColumns: MAX_DELIMITED_COLUMNS,
    });
  } catch (error) {
    return {
      format,
      products: [],
      issues: [importIssue({ row: null, code: delimitedErrorCode(error) })],
      records: 0,
    };
  }
  if (rows.length === 0) {
    return {
      format,
      products: [],
      issues: [importIssue({ row: null, code: "file_empty" })],
      records: 0,
    };
  }

  const header = rows[0]!.map((value) => value.trim());
  const requiredHeaders = {
    slug: headerIndex(header, ["slug"]),
    title: headerIndex(header, ["title"]),
    sku: headerIndex(header, ["sku"]),
    variantName: headerIndex(header, ["variantName", "variant", "name"]),
  };
  for (const [field, index] of Object.entries(requiredHeaders)) {
    if (index < 0) {
      issues.push(importIssue({ row: 1, field, code: "column_required", params: { field } }));
    }
  }
  if (issues.length > 0) return { format, products: [], issues, records: 0 };
  if (headerIndex(header, ["isArchived", "isarchived"]) >= 0) {
    issues.push(importIssue({ row: 1, field: "isArchived", code: "field_not_importable" }));
    return { format, products: [], issues, records: 0 };
  }

  const productPresence = {
    description: headerIndex(header, ["description"]) >= 0,
    categorySlug:
      headerIndex(header, [
        "categorySlug",
        "categoryslug",
        "category",
        "categoryName",
        "categoryname",
        "category_name",
      ]) >= 0,
    productType: headerIndex(header, ["productType", "producttype", "type"]) >= 0,
    attributes: headerIndex(header, ["attributes"]) >= 0,
    metadata: headerIndex(header, ["metadata"]) >= 0,
    images: headerIndex(header, ["images"]) >= 0,
    options: headerIndex(header, ["optionDefinitions", "optiondefinitions"]) >= 0,
  };
  const variantPresence = {
    currency: headerIndex(header, ["currency"]) >= 0,
    options: headerIndex(header, ["variantOptions", "variantoptions", "options"]) >= 0,
    stock: headerIndex(header, ["stock", "initialStock", "quantity"]) >= 0,
    stockMode: headerIndex(header, ["stockMode", "stockmode"]) >= 0,
    isActive: headerIndex(header, ["isActive", "isactive"]) >= 0,
    compareAtPriceInCents:
      headerIndex(header, ["compareAtPriceInCents", "compareatpriceincents", "compareAtPrice"]) >=
      0,
    weightGrams: headerIndex(header, ["weightGrams", "weightgrams"]) >= 0,
    dimensionsJson: headerIndex(header, ["dimensions", "dimensionsJson", "dimensionsjson"]) >= 0,
  };

  const bySlug = new Map<string, RawProduct>();
  const comparisonBySlug = new Map<string, Record<string, string>>();
  let records = 0;

  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index]!;
    if (row.every((value) => value.trim() === "")) continue;
    const rowNumber = index + 1;
    records += 1;

    const slug = required(row, header, ["slug"], "slug", rowNumber, issues);
    const title = required(row, header, ["title"], "title", rowNumber, issues);
    const sku = required(row, header, ["sku"], "sku", rowNumber, issues);
    const variantName = required(
      row,
      header,
      ["variantName", "variant", "name"],
      "variantName",
      rowNumber,
      issues,
    );
    const priceInCents = parsePriceCents(row, header, issues, rowNumber);
    if (!slug || !title || !sku || !variantName || priceInCents === undefined) continue;

    const rowIssuesBefore = issues.length;
    let initialStock = 0;
    let stockProvided = false;
    if (variantPresence.stock) {
      const stockText = valueAt(row, headerIndex(header, ["stock", "initialStock", "quantity"]));
      if (stockText) {
        const parsedStock = parseInteger(stockText);
        if (parsedStock === null) {
          issues.push(
            importIssue({ row: rowNumber, field: "stock", code: "stock_integer_required" }),
          );
        } else {
          initialStock = parsedStock;
          stockProvided = true;
        }
      }
    }
    let stockMode: "set" | "delta" | undefined;
    if (variantPresence.stockMode) {
      stockMode = parseStockMode(
        valueAt(row, headerIndex(header, ["stockMode", "stockmode"])),
        rowNumber,
        issues,
      );
    }
    if (stockMode && !stockProvided) {
      issues.push(
        importIssue({ row: rowNumber, field: "stockMode", code: "stock_mode_requires_stock" }),
      );
    }
    if (stockProvided && !stockMode) stockMode = "set";
    if (stockProvided && initialStock < 0 && stockMode !== "delta") {
      issues.push(importIssue({ row: rowNumber, field: "stock", code: "stock_negative" }));
    }

    let currency: string | undefined;
    if (variantPresence.currency) {
      const currencyValue = valueAt(row, headerIndex(header, ["currency"]));
      if (!currencyValue) {
        issues.push(importIssue({ row: rowNumber, field: "currency", code: "currency_blank" }));
      } else {
        currency = currencyValue;
      }
    }

    let variantOptions: Record<string, string> = {};
    if (variantPresence.options) {
      const optionsValue = valueAt(
        row,
        headerIndex(header, ["variantOptions", "variantoptions", "options"]),
      );
      variantOptions = optionsValue
        ? parseJson<Record<string, string>>(optionsValue, {}, issues, rowNumber, "variantOptions")
        : {};
    }

    let isActive: boolean | undefined;
    if (variantPresence.isActive) {
      isActive = parseBoolean(
        valueAt(row, headerIndex(header, ["isActive", "isactive"])),
        "isActive",
        rowNumber,
        issues,
      );
    }

    const variant: RawVariant = {
      row: rowNumber,
      sku,
      name: variantName,
      priceInCents,
      currency,
      options: variantOptions,
      initialStock,
      stockProvided,
      stockMode,
      isActive,
      presence: variantPresence,
    };

    if (variantPresence.compareAtPriceInCents) {
      const compareAt = valueAt(
        row,
        headerIndex(header, ["compareAtPriceInCents", "compareatpriceincents", "compareAtPrice"]),
      );
      if (!compareAt) {
        variant.compareAtPriceInCents = null;
      } else {
        const parsed = parseInteger(compareAt);
        if (parsed === null || parsed < 0) {
          issues.push(
            importIssue({
              row: rowNumber,
              field: "compareAtPriceInCents",
              code: "compare_at_price_invalid",
            }),
          );
        } else {
          variant.compareAtPriceInCents = parsed;
        }
      }
    }
    if (variantPresence.weightGrams) {
      const weight = valueAt(row, headerIndex(header, ["weightGrams", "weightgrams"]));
      if (!weight) {
        variant.weightGrams = null;
      } else {
        const parsed = parseInteger(weight);
        if (parsed === null || parsed < 0) {
          issues.push(
            importIssue({ row: rowNumber, field: "weightGrams", code: "weight_invalid" }),
          );
        } else {
          variant.weightGrams = parsed;
        }
      }
    }
    if (variantPresence.dimensionsJson) {
      const dimensions = valueAt(
        row,
        headerIndex(header, ["dimensions", "dimensionsJson", "dimensionsjson"]),
      );
      variant.dimensionsJson = dimensions
        ? parseJson<Record<string, number> | null>(
            dimensions,
            null,
            issues,
            rowNumber,
            "dimensions",
          )
        : null;
    }

    const description = productPresence.description
      ? valueAt(row, headerIndex(header, ["description"])) || null
      : undefined;
    const categorySlug = productPresence.categorySlug
      ? valueAt(
          row,
          headerIndex(header, [
            "categorySlug",
            "categoryslug",
            "category",
            "categoryName",
            "categoryname",
            "category_name",
          ]),
        ) || null
      : undefined;
    const productType = productPresence.productType
      ? valueAt(row, headerIndex(header, ["productType", "producttype", "type"]))
      : undefined;
    if (productPresence.productType && !productType) {
      issues.push(
        importIssue({ row: rowNumber, field: "productType", code: "field_non_empty_string" }),
      );
    }
    const attributes = productPresence.attributes
      ? parseJson<Record<string, string>>(
          valueAt(row, headerIndex(header, ["attributes"])),
          {},
          issues,
          rowNumber,
          "attributes",
        )
      : {};
    const metadata = productPresence.metadata
      ? parseJson<Record<string, unknown>>(
          valueAt(row, headerIndex(header, ["metadata"])),
          {},
          issues,
          rowNumber,
          "metadata",
        )
      : {};
    const images = productPresence.images
      ? parseJson<unknown[]>(
          valueAt(row, headerIndex(header, ["images"])),
          [],
          issues,
          rowNumber,
          "images",
        )
      : [];
    const optionDefinitions = productPresence.options
      ? parseJson<unknown[]>(
          valueAt(row, headerIndex(header, ["optionDefinitions", "optiondefinitions"])),
          [],
          issues,
          rowNumber,
          "optionDefinitions",
        )
      : [];

    if (issues.length > rowIssuesBefore) continue;

    const existing = bySlug.get(slug);
    if (existing) {
      const existingComparison = comparisonBySlug.get(slug);
      if (!existingComparison) throw new Error("missing import comparison state");

      let rowComparison: Record<string, string>;
      try {
        rowComparison = {
          title,
          description: description ?? "",
          categorySlug: categorySlug ?? "",
          productType: productType ?? "",
          attributes: stableStringify(attributes),
          metadata: stableStringify(metadata),
          images: stableStringify(images),
          options: stableStringify(optionDefinitions),
        };
      } catch (error) {
        if (error instanceof ImportDepthError) {
          issues.push(
            importIssue({ row: rowNumber, field: "attributes", code: "nested_too_deep" }),
          );
          continue;
        }
        throw error;
      }

      let conflict = false;
      for (const [field, left] of Object.entries(existingComparison)) {
        if (String(left) !== String(rowComparison[field])) {
          issues.push(
            importIssue({
              row: rowNumber,
              field,
              code: "duplicate_row_value",
              params: { field, otherRow: existing.row },
            }),
          );
          conflict = true;
        }
      }
      if (!conflict) existing.variants.push(variant);
      continue;
    }

    let comparison: Record<string, string>;
    try {
      comparison = {
        title,
        description: description ?? "",
        categorySlug: categorySlug ?? "",
        productType: productType ?? "",
        attributes: stableStringify(attributes),
        metadata: stableStringify(metadata),
        images: stableStringify(images),
        options: stableStringify(optionDefinitions),
      };
    } catch (error) {
      if (error instanceof ImportDepthError) {
        issues.push(importIssue({ row: rowNumber, field: "attributes", code: "nested_too_deep" }));
        continue;
      }
      throw error;
    }

    const product: RawProduct = {
      row: rowNumber,
      slug,
      title,
      description,
      categorySlug,
      productType,
      attributes,
      metadata,
      images,
      options: optionDefinitions,
      presence: productPresence,
      variants: [variant],
    };
    comparisonBySlug.set(slug, comparison);
    bySlug.set(slug, product);
  }

  return { format, products: [...bySlug.values()], issues, records };
}

function parseJsonProduct(value: unknown, row: number, issues: ImportIssue[]): RawProduct | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    issues.push(importIssue({ row, code: "product_not_object" }));
    return null;
  }
  const data = value as Record<string, unknown>;
  if ("isArchived" in data) {
    issues.push(importIssue({ row, field: "isArchived", code: "field_not_importable" }));
    return null;
  }
  const slug = typeof data.slug === "string" ? data.slug.trim() : "";
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!slug) {
    issues.push(
      importIssue({ row, field: "slug", code: "field_required", params: { field: "slug" } }),
    );
  }
  if (!title) {
    issues.push(
      importIssue({ row, field: "title", code: "field_required", params: { field: "title" } }),
    );
  }
  if (!Array.isArray(data.variants) || data.variants.length === 0) {
    issues.push(importIssue({ row, field: "variants", code: "variants_required" }));
    return null;
  }

  if (data.variants.length > MAX_JSON_VARIANTS) {
    issues.push(
      importIssue({
        row,
        field: "variants",
        code: "variants_limit",
        params: { limit: MAX_JSON_VARIANTS },
      }),
    );
    return null;
  }

  const variants: RawVariant[] = [];
  for (let index = 0; index < data.variants.length; index += 1) {
    if (issues.length >= MAX_DIAGNOSTICS) break;
    const variant = data.variants[index];
    const variantRow = row + index;
    if (!variant || typeof variant !== "object") {
      issues.push(importIssue({ row: variantRow, code: "variant_not_object" }));
      continue;
    }
    const item = variant as Record<string, unknown>;
    const sku = typeof item.sku === "string" ? item.sku.trim() : "";
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const price =
      typeof item.priceInCents === "number"
        ? item.priceInCents
        : typeof item.price === "number"
          ? Math.round(item.price * 100)
          : undefined;
    if (!sku) {
      issues.push(
        importIssue({
          row: variantRow,
          field: "sku",
          code: "field_required",
          params: { field: "sku" },
        }),
      );
    }
    if (!name) {
      issues.push(
        importIssue({
          row: variantRow,
          field: "name",
          code: "field_required",
          params: { field: "name" },
        }),
      );
    }
    if (price === undefined || !Number.isInteger(price) || price < 0) {
      issues.push(importIssue({ row: variantRow, field: "price", code: "price_cents_invalid" }));
      continue;
    }
    const variantIssuesBefore = issues.length;
    const stockKey = "initialStock" in item ? "initialStock" : "stock" in item ? "stock" : null;
    const presence = {
      currency: "currency" in item,
      options: "options" in item,
      stock: stockKey !== null,
      stockMode: "stockMode" in item,
      isActive: "isActive" in item,
      compareAtPriceInCents: "compareAtPriceInCents" in item,
      weightGrams: "weightGrams" in item,
      dimensionsJson: "dimensionsJson" in item,
    };

    let initialStock = 0;
    let stockProvided = false;
    if (stockKey) {
      const stockValue = item[stockKey];
      if (stockValue === null) {
        issues.push(
          importIssue({
            row: variantRow,
            field: stockKey,
            code: "stock_integer_required",
            params: { field: stockKey },
          }),
        );
      } else if (stockValue !== undefined) {
        if (typeof stockValue !== "number" || !Number.isInteger(stockValue)) {
          issues.push(
            importIssue({
              row: variantRow,
              field: stockKey,
              code: "stock_integer_required",
              params: { field: stockKey },
            }),
          );
        } else {
          initialStock = stockValue;
          stockProvided = true;
        }
      }
    }
    let stockMode: "set" | "delta" | undefined;
    if (presence.stockMode) {
      if (item.stockMode === "set" || item.stockMode === "delta") {
        stockMode = item.stockMode;
      } else {
        issues.push(
          importIssue({ row: variantRow, field: "stockMode", code: "stock_mode_invalid" }),
        );
      }
    }
    if (stockMode && !stockProvided) {
      issues.push(
        importIssue({ row: variantRow, field: "stockMode", code: "stock_mode_requires_stock" }),
      );
    }
    if (stockProvided && !stockMode) stockMode = "set";
    if (stockProvided && initialStock < 0 && stockMode !== "delta") {
      issues.push(importIssue({ row: variantRow, field: "stock", code: "stock_negative" }));
    }

    let currency: string | undefined;
    if (presence.currency) {
      if (typeof item.currency !== "string" || !item.currency.trim()) {
        issues.push(importIssue({ row: variantRow, field: "currency", code: "currency_invalid" }));
      } else {
        currency = item.currency.trim();
      }
    }

    let options: Record<string, string> = {};
    if (presence.options) {
      if (item.options === null) {
        options = {};
      } else if (!isRecord(item.options)) {
        issues.push(
          importIssue({
            row: variantRow,
            field: "options",
            code: "field_json_object",
            params: { field: "options" },
          }),
        );
      } else {
        options = item.options as Record<string, string>;
      }
    }

    let isActive: boolean | undefined;
    if (presence.isActive) {
      if (typeof item.isActive !== "boolean") {
        issues.push(
          importIssue({
            row: variantRow,
            field: "isActive",
            code: "field_boolean_invalid",
            params: { field: "isActive" },
          }),
        );
      } else {
        isActive = item.isActive;
      }
    }

    let compareAtPriceInCents: number | null | undefined;
    if (presence.compareAtPriceInCents) {
      if (item.compareAtPriceInCents === null) {
        compareAtPriceInCents = null;
      } else {
        compareAtPriceInCents = optionalInteger(
          item.compareAtPriceInCents,
          "compareAtPriceInCents",
          variantRow,
          issues,
          true,
        );
      }
    }

    let weightGrams: number | null | undefined;
    if (presence.weightGrams) {
      if (item.weightGrams === null) {
        weightGrams = null;
      } else {
        weightGrams = optionalInteger(item.weightGrams, "weightGrams", variantRow, issues, true);
      }
    }

    let dimensionsJson: Record<string, number> | null | undefined;
    if (presence.dimensionsJson) {
      if (item.dimensionsJson === null) {
        dimensionsJson = null;
      } else if (!isRecord(item.dimensionsJson)) {
        issues.push(
          importIssue({
            row: variantRow,
            field: "dimensionsJson",
            code: "field_json_object",
            params: { field: "dimensionsJson" },
          }),
        );
      } else {
        dimensionsJson = item.dimensionsJson as Record<string, number>;
      }
    }
    if (issues.length > variantIssuesBefore) continue;

    variants.push({
      row: variantRow,
      sku,
      name,
      priceInCents: price,
      currency,
      options,
      initialStock,
      stockProvided,
      stockMode,
      isActive,
      compareAtPriceInCents,
      weightGrams,
      dimensionsJson,
      presence,
    });
  }

  if (!slug || !title || variants.length === 0) return null;

  const productIssuesBefore = issues.length;
  const categoryKey = (["categorySlug", "category", "categoryName", "category_name"] as const).find(
    (key) => key in data,
  );
  const presence = {
    description: "description" in data,
    categorySlug: Boolean(categoryKey),
    productType: "productType" in data,
    attributes: "attributes" in data,
    metadata: "metadata" in data,
    images: "images" in data,
    options: "options" in data,
  };

  let description: string | null | undefined;
  if (presence.description) {
    if (data.description === null) {
      description = null;
    } else if (typeof data.description === "string") {
      description = data.description;
    } else {
      issues.push(
        importIssue({
          row,
          field: "description",
          code: "field_string_or_null",
          params: { field: "description" },
        }),
      );
    }
  }

  let categorySlug: string | null | undefined;
  if (presence.categorySlug) {
    const raw = categoryKey ? data[categoryKey] : undefined;
    if (raw === null) {
      categorySlug = null;
    } else if (typeof raw === "string") {
      const trimmed = raw.trim();
      categorySlug = trimmed === "" ? null : trimmed;
    } else {
      issues.push(
        importIssue({
          row,
          field: categoryKey ?? "categorySlug",
          code: "field_string_or_null",
          params: { field: categoryKey ?? "categorySlug" },
        }),
      );
    }
  }

  let productType: string | undefined;
  if (presence.productType) {
    if (typeof data.productType !== "string" || !data.productType.trim()) {
      issues.push(importIssue({ row, field: "productType", code: "field_non_empty_string" }));
    } else {
      productType = data.productType.trim();
    }
  }

  let attributes: Record<string, string> = {};
  if (presence.attributes) {
    if (data.attributes === null) {
      attributes = {};
    } else if (!isRecord(data.attributes)) {
      issues.push(
        importIssue({
          row,
          field: "attributes",
          code: "field_json_object",
          params: { field: "attributes" },
        }),
      );
    } else {
      attributes = data.attributes as Record<string, string>;
    }
  }

  let metadata: Record<string, unknown> = {};
  if (presence.metadata) {
    if (data.metadata === null) {
      metadata = {};
    } else if (!isRecord(data.metadata)) {
      issues.push(
        importIssue({
          row,
          field: "metadata",
          code: "field_json_object",
          params: { field: "metadata" },
        }),
      );
    } else {
      metadata = data.metadata;
    }
  }

  let images: unknown[] = [];
  if (presence.images) {
    if (data.images === null) {
      images = [];
    } else if (!Array.isArray(data.images)) {
      issues.push(
        importIssue({
          row,
          field: "images",
          code: "field_json_array",
          params: { field: "images" },
        }),
      );
    } else {
      images = data.images;
    }
  }

  let options: unknown[] = [];
  if (presence.options) {
    if (data.options === null) {
      options = [];
    } else if (!Array.isArray(data.options)) {
      issues.push(
        importIssue({
          row,
          field: "options",
          code: "field_json_array",
          params: { field: "options" },
        }),
      );
    } else {
      options = data.options;
    }
  }

  if (issues.length > productIssuesBefore) return null;

  return {
    row,
    slug,
    title,
    description,
    categorySlug,
    productType,
    attributes,
    metadata,
    images,
    options,
    presence,
    variants,
  };
}

function parseJsonCatalog(text: string, format: ImportFormat): ParsedCatalog {
  const issues: ImportIssue[] = [];
  try {
    const parsed = JSON.parse(stripBom(text)) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === "object" &&
          Array.isArray((parsed as { products?: unknown }).products)
        ? (parsed as { products: unknown[] }).products
        : [parsed];
    if (list.length > MAX_JSON_PRODUCTS) {
      return {
        format,
        products: [],
        issues: [
          importIssue({
            row: null,
            code: "products_limit",
            params: { count: list.length, limit: MAX_JSON_PRODUCTS },
          }),
        ],
        records: list.length,
      };
    }

    const products: RawProduct[] = [];
    let totalVariants = 0;
    for (let index = 0; index < list.length; index += 1) {
      if (issues.length >= MAX_DIAGNOSTICS) break;
      const product = parseJsonProduct(list[index], index + 1, issues);
      if (!product) continue;
      totalVariants += product.variants.length;
      if (totalVariants > MAX_JSON_VARIANTS) {
        return {
          format,
          products: [],
          issues: [
            importIssue({
              row: null,
              code: "variants_limit",
              params: { limit: MAX_JSON_VARIANTS },
            }),
          ],
          records: list.length,
        };
      }
      products.push(product);
    }
    if (issues.length >= MAX_DIAGNOSTICS) {
      issues.push(
        importIssue({
          row: null,
          code: "too_many_diagnostics",
          params: { limit: MAX_DIAGNOSTICS },
        }),
      );
    }
    return {
      format,
      products,
      issues,
      records: products.length,
    };
  } catch {
    return {
      format,
      products: [],
      issues: [importIssue({ row: null, code: "file_invalid_json" })],
      records: 0,
    };
  }
}

function parseNdjsonCatalog(text: string): ParsedCatalog {
  const input = stripBom(text);
  let lineCount = 0;
  for (let index = 0; index < input.length; index += 1) {
    if (input[index] === "\n") {
      lineCount += 1;
      if (lineCount > MAX_NDJSON_LINES) {
        return {
          format: "ndjson",
          products: [],
          issues: [
            importIssue({
              row: null,
              code: "lines_limit",
              params: { limit: MAX_NDJSON_LINES },
            }),
          ],
          records: lineCount,
        };
      }
    }
  }

  const issues: ImportIssue[] = [];
  const products: RawProduct[] = [];
  const lines = input.split(/\r?\n/);
  let totalVariants = 0;
  for (let index = 0; index < lines.length; index += 1) {
    if (issues.length >= MAX_DIAGNOSTICS) break;
    const line = lines[index]!;
    if (!line.trim()) continue;
    try {
      const value = JSON.parse(line) as unknown;
      const product = parseJsonProduct(value, index + 1, issues);
      if (!product) continue;
      totalVariants += product.variants.length;
      if (totalVariants > MAX_JSON_VARIANTS) {
        return {
          format: "ndjson",
          products: [],
          issues: [
            importIssue({
              row: null,
              code: "variants_limit",
              params: { limit: MAX_JSON_VARIANTS },
            }),
          ],
          records: products.length,
        };
      }
      products.push(product);
    } catch {
      issues.push(importIssue({ row: index + 1, code: "file_invalid_json" }));
    }
  }
  if (issues.length >= MAX_DIAGNOSTICS) {
    issues.push(
      importIssue({ row: null, code: "too_many_diagnostics", params: { limit: MAX_DIAGNOSTICS } }),
    );
  }
  return {
    format: "ndjson",
    products,
    issues,
    records: products.length,
  };
}

export function parseImportFile(input: {
  text: string;
  filename: string;
  contentType?: string;
}): ParsedCatalog {
  const format = detectFormat(input.filename, input.contentType ?? "");
  if (!format) {
    return {
      format: null,
      products: [],
      issues: [importIssue({ row: null, code: "format_unsupported" })],
      records: 0,
    };
  }
  if (format === "csv") return parseDelimitedCatalog(input.text, ",", "csv");
  if (format === "tsv") return parseDelimitedCatalog(input.text, "\t", "tsv");
  if (format === "ndjson") return parseNdjsonCatalog(input.text);
  return parseJsonCatalog(input.text, "json");
}
