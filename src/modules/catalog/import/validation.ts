import { inArray, sql } from "drizzle-orm";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import {
  getStoreCurrencyProfile,
  lockStoreCurrencyForProductWrite,
} from "@/modules/store-currency/service";
import { StoreCurrencySchema } from "@/modules/store-currency/types";
import type { CurrencyCode } from "@/modules/pricing/types";
import {
  categories,
  inventoryLevels,
  productImages,
  productOptionValues,
  productOptions,
  productVariants,
  products,
} from "@/infrastructure/db/schema";
import {
  CreateProductSchema,
  MAX_PRODUCT_IMAGES,
  UpdateProductSchema,
  type CreateProductInput,
  type UpdateProductInput,
} from "../types";
import { productGalleryLock } from "../gallery";
import { isVariantCurrencyWriteAllowed } from "../variant-currency";
import type { ImportIssue, ParsedCatalog, RawProduct, RawVariant } from "./types";
import { resolveCategoryValue, type CategoryLike } from "../categories";
import {
  hashPlan,
  type ClassifiedCatalog,
  type ImportPlan,
  type ImportSummary,
  type ProductPlan,
  type StockPlan,
} from "./plan";

export const MAX_IMPORT_RECORDS = 5_000;
export const MAX_IMPORT_VARIANTS = 5_000;
export const MAX_IMPORT_IMAGES = 50_000;
export const MAX_IMPORT_OPTIONS = 5_000;
export const MAX_IMPORT_OPTION_VALUES = 20_000;
const MAX_INT4 = 2_147_483_647;

type CatalogDatabase = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

type ImportCurrency = "USD" | "MXN";
type ImportProductType = "physical" | "digital" | "booking" | "service";
const MAX_OPTIONS_PER_PRODUCT = 50;

interface ExistingProduct {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  productType: string;
  isArchived: boolean;
  metadata: Record<string, unknown>;
  attributes: Record<string, string>;
  updatedAt: Date;
}

interface ExistingVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  priceInCents: number;
  currency: string;
  compareAtPriceInCents: number | null;
  weightGrams: number | null;
  dimensionsJson: Record<string, number> | null;
  options: Record<string, string>;
  isActive: boolean;
  updatedAt: Date;
}

interface ExistingOption {
  id: string;
  productId: string;
  name: string;
  type: string;
  required: boolean;
  sortOrder: number;
  updatedAt: Date;
}

interface ExistingValue {
  id: string;
  optionId: string;
  value: string;
  priceDeltaInCents: number;
  sortOrder: number;
  updatedAt: Date;
}

interface ExistingImage {
  id: string;
  productId: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

interface ExistingInventory {
  variantId: string;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
}

function pushIssue(
  issues: ImportIssue[],
  row: number,
  field: string | undefined,
  message: string,
  code?: string,
): void {
  issues.push({ row, field, message, ...(code ? { code } : {}) });
}

function addZodIssues(
  issues: ImportIssue[],
  row: number,
  error: { issues: Array<{ path: PropertyKey[]; message: string }> },
): void {
  for (const issue of error.issues) {
    pushIssue(issues, row, issue.path.join(".") || undefined, issue.message);
  }
}

function emptySummary(): ImportSummary {
  return { products: 0, variants: 0, errors: 0, create: 0, update: 0, skip: 0, deactivate: 0 };
}

function sortBySku(left: { sku: string }, right: { sku: string }): number {
  return left.sku.localeCompare(right.sku);
}

function exceedsDepth(value: unknown, maxDepth = 20, depth = 0): boolean {
  if (depth > maxDepth) return true;
  if (Array.isArray(value)) {
    return value.some((item) => exceedsDepth(item, maxDepth, depth + 1));
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((item) =>
      exceedsDepth(item, maxDepth, depth + 1),
    );
  }
  return false;
}

function existingVersion(
  product: ExistingProduct,
  variants: ExistingVariant[],
  options: ExistingOption[],
  values: ExistingValue[],
  images: ExistingImage[],
): string {
  return JSON.stringify({
    product: {
      id: product.id,
      title: product.title,
      slug: product.slug,
      description: product.description,
      categoryId: product.categoryId,
      productType: product.productType,
      isArchived: product.isArchived,
      metadata: product.metadata,
      attributes: product.attributes,
      updatedAt: product.updatedAt.toISOString(),
    },
    variants: variants
      .map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        name: variant.name,
        priceInCents: variant.priceInCents,
        currency: variant.currency,
        compareAtPriceInCents: variant.compareAtPriceInCents,
        weightGrams: variant.weightGrams,
        dimensionsJson: variant.dimensionsJson,
        options: variant.options,
        isActive: variant.isActive,
        updatedAt: variant.updatedAt.toISOString(),
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
    options: options
      .map((option) => ({
        id: option.id,
        name: option.name,
        type: option.type,
        required: option.required,
        sortOrder: option.sortOrder,
        updatedAt: option.updatedAt.toISOString(),
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
    values: values
      .map((value) => ({
        id: value.id,
        value: value.value,
        priceDeltaInCents: value.priceDeltaInCents,
        sortOrder: value.sortOrder,
        updatedAt: value.updatedAt.toISOString(),
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
    images: images
      .map((image) => ({
        id: image.id,
        url: image.url,
        altText: image.altText,
        sortOrder: image.sortOrder,
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
  });
}

/**
 * Classify a parsed catalog as creates/updates, resolve categories and
 * existing rows, and build the write plan. No writes. The preview and commit
 * both call this function; the plan hash binds the two together.
 */
export async function classifyCatalog(
  parsed: ParsedCatalog,
  options: {
    lock?: boolean;
    database?: CatalogDatabase;
    /** Explicit mapping for raw import values the resolver could not decide. */
    categoryMap?: Record<string, string>;
    /** Applied to rows with no category value (or an empty one). */
    defaultCategoryId?: string;
  } = {},
): Promise<ClassifiedCatalog> {
  const database = options.database ?? db;
  const issues: ImportIssue[] = [...parsed.issues];
  let currencyProfile:
    | Awaited<ReturnType<typeof getStoreCurrencyProfile>>
    | Awaited<ReturnType<typeof lockStoreCurrencyForProductWrite>>;
  try {
    currencyProfile = options.lock
      ? await lockStoreCurrencyForProductWrite(database as DrizzleTx)
      : await getStoreCurrencyProfile(database);
  } catch (error) {
    if (!(error instanceof DomainError) || error.code !== "currency_unconfigured") throw error;
    // Commit holds the currency profile lock for the entire write plan. Keep
    // the same actionable issue as preview when the locked profile is missing;
    // do not turn it into a generic import failure.
    currencyProfile = null;
  }
  const storeCurrencyResult = StoreCurrencySchema.safeParse(currencyProfile?.currency);
  if (!storeCurrencyResult.success) {
    issues.push({
      row: null,
      field: "currency",
      message: "Set the store currency explicitly before previewing or importing prices.",
      code: "currency_unconfigured",
    });
    return {
      plan: { products: [], hasStockChanges: false, requiresInventoryCapability: false },
      categorySelection: { requiresDefaultCategory: false, unresolved: [] },
      issues,
      summary: { ...emptySummary(), errors: issues.length },
    };
  }
  const storeCurrency = storeCurrencyResult.data;
  const variantCount = parsed.products.reduce((sum, product) => sum + product.variants.length, 0);
  const imageCount = parsed.products.reduce(
    (sum, product) => sum + (Array.isArray(product.images) ? product.images.length : 0),
    0,
  );
  const optionCount = parsed.products.reduce(
    (sum, product) => sum + (Array.isArray(product.options) ? product.options.length : 0),
    0,
  );
  const optionValueCount = parsed.products.reduce((sum, product) => {
    if (!Array.isArray(product.options)) return sum;
    return (
      sum +
      product.options.reduce<number>((count, option) => {
        if (!option || typeof option !== "object") return count;
        const values = (option as { values?: unknown }).values;
        return count + (Array.isArray(values) ? values.length : 0);
      }, 0)
    );
  }, 0);
  const oversizedImages = parsed.products.some(
    (product) => Array.isArray(product.images) && product.images.length > MAX_PRODUCT_IMAGES,
  );
  const oversizedOptions = parsed.products.some(
    (product) => Array.isArray(product.options) && product.options.length > MAX_OPTIONS_PER_PRODUCT,
  );
  const nestedLimit =
    imageCount > MAX_IMPORT_IMAGES
      ? `The file has ${imageCount} images; the limit is ${MAX_IMPORT_IMAGES}`
      : optionCount > MAX_IMPORT_OPTIONS
        ? `The file has ${optionCount} options; the limit is ${MAX_IMPORT_OPTIONS}`
        : optionValueCount > MAX_IMPORT_OPTION_VALUES
          ? `The file has ${optionValueCount} option values; the limit is ${MAX_IMPORT_OPTION_VALUES}`
          : oversizedImages
            ? `Each product may have at most ${MAX_PRODUCT_IMAGES} images`
            : oversizedOptions
              ? `Each product may have at most ${MAX_OPTIONS_PER_PRODUCT} options`
              : null;
  if (parsed.records > MAX_IMPORT_RECORDS || variantCount > MAX_IMPORT_VARIANTS || nestedLimit) {
    issues.push({
      row: null,
      message:
        nestedLimit ??
        (variantCount > MAX_IMPORT_VARIANTS
          ? `The file has ${variantCount} variants; the limit is ${MAX_IMPORT_VARIANTS}`
          : `The file has ${parsed.records} records; the limit is ${MAX_IMPORT_RECORDS}`),
    });
    return {
      plan: { products: [], hasStockChanges: false, requiresInventoryCapability: false },
      issues,
      summary: { ...emptySummary(), errors: issues.length },
      categorySelection: { requiresDefaultCategory: false, unresolved: [] },
    };
  }

  const slugRows = new Map<string, number>();
  const skuRows = new Map<string, number>();
  for (const product of parsed.products) {
    const slug = product.slug.trim().toLowerCase();
    const previousSlug = slugRows.get(slug);
    if (previousSlug !== undefined) {
      pushIssue(
        issues,
        product.row,
        "slug",
        `Duplicate slug "${slug}" (first on row ${previousSlug})`,
        "slug_conflict",
      );
    } else {
      slugRows.set(slug, product.row);
    }
    for (const variant of product.variants) {
      const sku = variant.sku.trim().toLowerCase();
      const previousSku = skuRows.get(sku);
      if (previousSku !== undefined) {
        pushIssue(
          issues,
          variant.row,
          "sku",
          `Duplicate SKU "${variant.sku}" (first on row ${previousSku})`,
          "sku_conflict",
        );
      } else {
        skuRows.set(sku, variant.row);
      }
    }
  }

  const slugs = [...slugRows.keys()];
  const skuKeys = [...skuRows.keys()];

  // A slug can be reassigned while we wait for a gallery. Lock product
  // rows by the discovered UUIDs only, never a new owner of the slug:
  // locking that row first would invert the upload/replace lock order.
  const galleries = new Map<string, string>();
  if (options.lock && slugs.length > 0) {
    const targets = await database
      .select({ id: products.id, slug: products.slug })
      .from(products)
      .where(inArray(products.slug, slugs))
      .orderBy(products.id);
    for (const { id, slug } of targets) {
      await database.execute(productGalleryLock(id));
      galleries.set(id, slug);
    }
  }

  const loadExistingProducts = async (): Promise<ExistingProduct[]> => {
    if (slugs.length === 0) return [];
    const query = database
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        description: products.description,
        categoryId: products.categoryId,
        productType: products.productType,
        isArchived: products.isArchived,
        metadata: products.metadata,
        attributes: products.attributes,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .where(
        options.lock ? inArray(products.id, [...galleries.keys()]) : inArray(products.slug, slugs),
      );
    return options.lock ? query.for("update") : query;
  };

  const [existingProducts, variantsBySku, categoryRows] = await Promise.all([
    loadExistingProducts(),
    skuKeys.length > 0
      ? database
          .select({
            id: productVariants.id,
            productId: productVariants.productId,
            sku: productVariants.sku,
            name: productVariants.name,
            priceInCents: productVariants.priceInCents,
            currency: productVariants.currency,
            compareAtPriceInCents: productVariants.compareAtPriceInCents,
            weightGrams: productVariants.weightGrams,
            dimensionsJson: productVariants.dimensionsJson,
            options: productVariants.options,
            isActive: productVariants.isActive,
            updatedAt: productVariants.updatedAt,
          })
          .from(productVariants)
          .where(inArray(sql`lower(${productVariants.sku})`, skuKeys))
      : Promise.resolve([] as ExistingVariant[]),
    database
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        translations: categories.translations,
        isActive: categories.isActive,
        parentId: categories.parentId,
      })
      .from(categories),
  ]);

  if (
    options.lock &&
    (existingProducts.length !== galleries.size ||
      existingProducts.some(({ id, slug }) => galleries.get(id) !== slug))
  ) {
    issues.push({
      row: null,
      code: "preview_stale",
      message: "A product changed while acquiring gallery locks; preview the file again.",
    });
    return {
      plan: { products: [], hasStockChanges: false, requiresInventoryCapability: false },
      issues,
      summary: { ...emptySummary(), errors: issues.length },
      categorySelection: { requiresDefaultCategory: false, unresolved: [] },
    };
  }
  const productBySlug = new Map(existingProducts.map((product) => [product.slug, product]));
  const activeCategories: CategoryLike[] = categoryRows.filter((row) => row.isActive);
  const activeCategoryById = new Map(activeCategories.map((row) => [row.id, row]));
  const categoryById = new Map(categoryRows.map((row) => [row.id, row]));
  const availableCategorySlugs = activeCategories.map((row) => row.slug).slice(0, 20);
  const unresolvedCategories: Array<{
    value: string;
    status: "unknown" | "ambiguous" | "inactive";
    candidates: Array<{ id: string; slug: string; name: string }>;
    available?: string[];
  }> = [];
  let requiresDefaultCategory = false;

  if (options.defaultCategoryId && !activeCategoryById.has(options.defaultCategoryId)) {
    issues.push({
      row: null,
      field: "defaultCategoryId",
      message: "The selected default category is missing or inactive",
      code: "invalid_category",
    });
  }
  for (const [value, categoryId] of Object.entries(options.categoryMap ?? {})) {
    if (!activeCategoryById.has(categoryId)) {
      issues.push({
        row: null,
        field: "categoryMap",
        message: `The mapping for "${value}" points at a missing or inactive category`,
        code: "invalid_category",
      });
    }
  }
  const variantsBySkuMap = new Map<string, ExistingVariant[]>();
  for (const variant of variantsBySku) {
    const key = variant.sku.trim().toLowerCase();
    const list = variantsBySkuMap.get(key) ?? [];
    list.push(variant);
    variantsBySkuMap.set(key, list);
  }

  const existingProductIds = existingProducts.map((product) => product.id);
  // Commit applies products in slug order, which can differ from the order
  // in which a checkout needs their variants. Lock the complete set first,
  // before updating a single SKU or touching inventory. Preview is read-only.
  const loadVariants = async (): Promise<ExistingVariant[]> => {
    if (!existingProductIds.length) return [];
    const query = database
      .select({
        id: productVariants.id,
        productId: productVariants.productId,
        sku: productVariants.sku,
        name: productVariants.name,
        priceInCents: productVariants.priceInCents,
        currency: productVariants.currency,
        compareAtPriceInCents: productVariants.compareAtPriceInCents,
        weightGrams: productVariants.weightGrams,
        dimensionsJson: productVariants.dimensionsJson,
        options: productVariants.options,
        isActive: productVariants.isActive,
        updatedAt: productVariants.updatedAt,
      })
      .from(productVariants)
      .where(inArray(productVariants.productId, existingProductIds))
      .orderBy(productVariants.id);
    return options.lock ? query.for("update") : query;
  };
  const [allVariants, optionsRows, imageRows] = await Promise.all([
    loadVariants(),
    existingProductIds.length > 0
      ? database
          .select({
            id: productOptions.id,
            productId: productOptions.productId,
            name: productOptions.name,
            type: productOptions.type,
            required: productOptions.required,
            sortOrder: productOptions.sortOrder,
            updatedAt: productOptions.updatedAt,
          })
          .from(productOptions)
          .where(inArray(productOptions.productId, existingProductIds))
      : Promise.resolve([] as ExistingOption[]),
    existingProductIds.length > 0
      ? database
          .select({
            id: productImages.id,
            productId: productImages.productId,
            url: productImages.url,
            altText: productImages.altText,
            sortOrder: productImages.sortOrder,
          })
          .from(productImages)
          .where(inArray(productImages.productId, existingProductIds))
      : Promise.resolve([] as ExistingImage[]),
  ]);

  const optionIds = optionsRows.map((option) => option.id);
  const valueRows =
    optionIds.length > 0
      ? await database
          .select({
            id: productOptionValues.id,
            optionId: productOptionValues.optionId,
            value: productOptionValues.value,
            priceDeltaInCents: productOptionValues.priceDeltaInCents,
            sortOrder: productOptionValues.sortOrder,
            updatedAt: productOptionValues.updatedAt,
          })
          .from(productOptionValues)
          .where(inArray(productOptionValues.optionId, optionIds))
      : [];

  const variantsByProduct = new Map<string, ExistingVariant[]>();
  for (const variant of allVariants) {
    const list = variantsByProduct.get(variant.productId) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.productId, list);
  }
  const optionsByProduct = new Map<string, ExistingOption[]>();
  for (const option of optionsRows) {
    const list = optionsByProduct.get(option.productId) ?? [];
    list.push(option);
    optionsByProduct.set(option.productId, list);
  }
  const valuesByOption = new Map<string, ExistingValue[]>();
  for (const value of valueRows) {
    const list = valuesByOption.get(value.optionId) ?? [];
    list.push(value);
    valuesByOption.set(value.optionId, list);
  }
  const imagesByProduct = new Map<string, ExistingImage[]>();
  for (const image of imageRows) {
    const list = imagesByProduct.get(image.productId) ?? [];
    list.push(image);
    imagesByProduct.set(image.productId, list);
  }

  const allVariantIds = Array.from(
    new Set([
      ...allVariants.map((variant) => variant.id),
      ...variantsBySku.map((variant) => variant.id),
    ]),
  );
  const inventoryRows: ExistingInventory[] = [];
  for (let index = 0; index < allVariantIds.length; index += 1_000) {
    const chunk = allVariantIds.slice(index, index + 1_000);
    inventoryRows.push(
      ...(await database
        .select({
          variantId: inventoryLevels.variantId,
          totalStock: inventoryLevels.totalStock,
          reservedStock: inventoryLevels.reservedStock,
          availableStock: inventoryLevels.availableStock,
        })
        .from(inventoryLevels)
        .where(inArray(inventoryLevels.variantId, chunk))),
    );
  }
  const inventoryByVariant = new Map(inventoryRows.map((row) => [row.variantId, row]));

  const planProducts: ProductPlan[] = [];
  let hasStockChanges = false;
  let requiresInventoryCapability = false;

  for (const product of parsed.products) {
    const slug = product.slug.trim().toLowerCase();
    const existing = productBySlug.get(slug);
    const productIssuesBefore = issues.length;

    let categoryId: string | null = null;
    const rawCategory = product.categorySlug?.trim() ?? "";
    if (product.presence.categorySlug && !rawCategory && existing?.categoryId) {
      // A present-but-empty category is an explicit clear request, not an
      // omission. Categories are required, so report it instead of silently
      // preserving the stored value and telling the caller the update worked.
      pushIssue(
        issues,
        product.row,
        "category",
        "Category cannot be cleared; choose an active category",
        "category_required",
      );
      continue;
    }
    if (product.presence.categorySlug && rawCategory) {
      const mapped = options.categoryMap?.[rawCategory];
      if (mapped) {
        if (!activeCategoryById.has(mapped)) {
          pushIssue(
            issues,
            product.row,
            "category",
            `The mapped category for "${rawCategory}" is missing or inactive`,
            "invalid_category",
          );
          continue;
        }
        categoryId = mapped;
      } else {
        const resolution = resolveCategoryValue(rawCategory, categoryRows);
        if (resolution.status === "resolved") {
          if (!resolution.category.isActive) {
            pushIssue(
              issues,
              product.row,
              "category",
              `Category "${rawCategory}" is inactive; reactivate it or choose another`,
              "inactive_category",
            );
            if (!unresolvedCategories.some((entry) => entry.value === rawCategory)) {
              unresolvedCategories.push({
                value: rawCategory,
                status: "inactive",
                candidates: [
                  {
                    id: resolution.category.id,
                    slug: resolution.category.slug,
                    name: resolution.category.name,
                  },
                ],
                available: availableCategorySlugs,
              });
            }
            continue;
          }
          categoryId = resolution.category.id;
        } else {
          const candidates = resolution.candidates.map((candidate) => ({
            id: candidate.id,
            slug: candidate.slug,
            name: candidate.name,
          }));
          const available = availableCategorySlugs;
          pushIssue(
            issues,
            product.row,
            "category",
            resolution.status === "ambiguous"
              ? `Category "${rawCategory}" matches multiple categories; choose one explicitly`
              : `Unknown category "${rawCategory}"; available categories: ${
                  available.length > 0 ? available.join(", ") : "none (create one first)"
                }`,
            resolution.status === "ambiguous" ? "ambiguous_category" : "unknown_category",
          );
          if (!unresolvedCategories.some((entry) => entry.value === rawCategory)) {
            unresolvedCategories.push({
              value: rawCategory,
              status: resolution.status,
              candidates,
              ...(resolution.status === "unknown" ? { available } : {}),
            });
          }
          continue;
        }
      }
    }

    if (!categoryId) {
      if (existing?.categoryId) {
        const preserved = categoryById.get(existing.categoryId);
        if (!preserved?.isActive) {
          pushIssue(
            issues,
            product.row,
            "category",
            "The stored category is missing or inactive; choose an active category",
            "inactive_category",
          );
          continue;
        }
        // Updates preserve the stored category when the file says nothing.
        categoryId = existing.categoryId;
      } else if (options.defaultCategoryId && activeCategoryById.has(options.defaultCategoryId)) {
        categoryId = options.defaultCategoryId;
      } else {
        requiresDefaultCategory = true;
        pushIssue(
          issues,
          product.row,
          "category",
          "Category is required; add a category value or choose a default category",
          "category_required",
        );
        continue;
      }
    }

    const attributesResult = CreateProductSchema.shape.attributes.safeParse(
      product.presence.attributes ? product.attributes : (existing?.attributes ?? {}),
    );
    if (!attributesResult.success) {
      addZodIssues(issues, product.row, attributesResult.error);
      continue;
    }
    const metadataResult = CreateProductSchema.shape.metadata.safeParse(
      product.presence.metadata ? product.metadata : (existing?.metadata ?? {}),
    );
    if (!metadataResult.success) {
      addZodIssues(issues, product.row, metadataResult.error);
      continue;
    }
    if (exceedsDepth(metadataResult.data)) {
      pushIssue(
        issues,
        product.row,
        "metadata",
        "metadata is nested too deeply",
        "metadata_too_deep",
      );
      continue;
    }
    const imagesResult = CreateProductSchema.shape.images.safeParse(
      product.presence.images ? product.images : undefined,
    );
    if (!imagesResult.success) {
      addZodIssues(issues, product.row, imagesResult.error);
      continue;
    }
    const optionsResult = CreateProductSchema.shape.options.safeParse(
      product.presence.options ? product.options : [],
    );
    if (!optionsResult.success) {
      addZodIssues(issues, product.row, optionsResult.error);
      continue;
    }

    const existingVariants = existing ? (variantsByProduct.get(existing.id) ?? []) : [];
    const existingOptions = existing ? (optionsByProduct.get(existing.id) ?? []) : [];
    const existingImages = existing ? (imagesByProduct.get(existing.id) ?? []) : [];
    const optionsByName = new Map<string, ExistingOption[]>();
    for (const option of existingOptions) {
      const key = option.name.trim();
      const list = optionsByName.get(key) ?? [];
      list.push(option);
      optionsByName.set(key, list);
    }

    const updateVariants: NonNullable<UpdateProductInput["variants"]> = [];
    const createVariants: NonNullable<CreateProductInput["variants"]> = [];
    const stock: StockPlan[] = [];

    for (const variant of product.variants) {
      const skuKey = variant.sku.trim().toLowerCase();
      const matches = variantsBySkuMap.get(skuKey) ?? [];
      if (matches.length > 1) {
        pushIssue(
          issues,
          variant.row,
          "sku",
          `SKU "${variant.sku}" matches more than one existing variant; resolve the duplicate before importing`,
          "sku_conflict",
        );
        continue;
      }
      const existingVariant = matches[0];

      if (existingVariant && (!existing || existingVariant.productId !== existing.id)) {
        pushIssue(
          issues,
          variant.row,
          "sku",
          `SKU "${variant.sku}" belongs to a different product`,
          "sku_conflict",
        );
        continue;
      }

      const targetCurrency = variant.presence.currency
        ? variant.currency
        : (existingVariant?.currency ?? storeCurrency);
      const targetIsActive = variant.isActive ?? existingVariant?.isActive ?? true;
      if (
        !isVariantCurrencyWriteAllowed({
          storeCurrency,
          targetCurrency,
          targetPriceInCents: variant.priceInCents,
          targetIsActive,
          ...(existingVariant
            ? {
                storedVariant: {
                  currency: existingVariant.currency,
                  priceInCents: existingVariant.priceInCents,
                },
              }
            : {}),
        })
      ) {
        pushIssue(
          issues,
          variant.row,
          "currency",
          `Variant currency ${targetCurrency} does not match store currency ${storeCurrency}`,
          "currency_mismatch",
        );
        continue;
      }

      if (existingVariant && existing) {
        updateVariants.push({
          id: existingVariant.id,
          name: variant.name,
          sku: existingVariant.sku,
          priceInCents: variant.priceInCents,
          currency: targetCurrency as CurrencyCode,
          compareAtPriceInCents: variant.presence.compareAtPriceInCents
            ? variant.compareAtPriceInCents
            : existingVariant.compareAtPriceInCents,
          weightGrams: variant.presence.weightGrams
            ? variant.weightGrams
            : existingVariant.weightGrams,
          dimensionsJson: variant.presence.dimensionsJson
            ? variant.dimensionsJson
            : existingVariant.dimensionsJson,
          ...(variant.presence.options ? { options: variant.options } : {}),
          isActive: variant.isActive ?? existingVariant.isActive,
          initialStock: 0,
        });

        if (variant.stockProvided) {
          const inventory = inventoryByVariant.get(existingVariant.id);
          if (!inventory) {
            pushIssue(
              issues,
              variant.row,
              "stock",
              `Variant "${existingVariant.sku}" has no inventory record`,
              "inventory_missing",
            );
            continue;
          }
          const mode = variant.stockMode ?? "set";
          if (mode === "set" && variant.initialStock < 0) {
            pushIssue(
              issues,
              variant.row,
              "stock",
              "Set stock must be a non-negative integer",
              "stock_mode_invalid",
            );
            continue;
          }
          const requestedTotal =
            mode === "set" ? variant.initialStock : inventory.totalStock + variant.initialStock;
          if (requestedTotal > MAX_INT4) {
            pushIssue(
              issues,
              variant.row,
              "stock",
              "Stock would exceed the database integer range",
              "stock_out_of_range",
            );
            continue;
          }
          if (requestedTotal < inventory.reservedStock) {
            pushIssue(
              issues,
              variant.row,
              "stock",
              `Stock cannot drop below the ${inventory.reservedStock} reserved units`,
              "stock_below_reserved",
            );
            continue;
          }
          // An explicit set is always applied, even when it matches the
          // current total, so a concurrent adjustment cannot win by default.
          if (mode === "set" || variant.initialStock !== 0) {
            stock.push({
              sku: existingVariant.sku,
              variantId: existingVariant.id,
              mode,
              value: variant.initialStock,
            });
            hasStockChanges = true;
            requiresInventoryCapability = true;
          }
        }
      } else if (existing) {
        if (variant.stockMode === "delta") {
          pushIssue(
            issues,
            variant.row,
            "stockMode",
            "A new variant cannot use stockMode=delta",
            "stock_mode_invalid",
          );
          continue;
        }
        updateVariants.push({
          name: variant.name,
          sku: variant.sku,
          priceInCents: variant.priceInCents,
          currency: targetCurrency as ImportCurrency,
          compareAtPriceInCents: variant.presence.compareAtPriceInCents
            ? variant.compareAtPriceInCents
            : undefined,
          weightGrams: variant.presence.weightGrams ? variant.weightGrams : undefined,
          dimensionsJson: variant.presence.dimensionsJson ? variant.dimensionsJson : undefined,
          options: variant.presence.options ? variant.options : {},
          isActive: variant.isActive ?? true,
          initialStock: variant.stockProvided ? variant.initialStock : 0,
        });
        requiresInventoryCapability = true;
      } else {
        if (variant.stockMode === "delta") {
          pushIssue(
            issues,
            variant.row,
            "stockMode",
            "A new variant cannot use stockMode=delta",
            "stock_mode_invalid",
          );
          continue;
        }
        createVariants.push({
          name: variant.name,
          sku: variant.sku,
          priceInCents: variant.priceInCents,
          currency: targetCurrency as ImportCurrency,
          options: variant.presence.options ? variant.options : {},
          isActive: variant.isActive ?? true,
          initialStock: variant.stockProvided ? variant.initialStock : 0,
          compareAtPriceInCents: variant.presence.compareAtPriceInCents
            ? variant.compareAtPriceInCents
            : undefined,
          weightGrams: variant.presence.weightGrams ? variant.weightGrams : undefined,
          dimensionsJson: variant.presence.dimensionsJson ? variant.dimensionsJson : undefined,
        });
        requiresInventoryCapability = true;
      }
    }

    if (issues.length > productIssuesBefore) continue;

    const keptIds = new Set(updateVariants.map((variant) => variant.id).filter(Boolean));
    const deactivate = existingVariants
      .filter((variant) => variant.isActive && !keptIds.has(variant.id))
      .sort(sortBySku);
    const deactivateVariantIds = deactivate.map((variant) => variant.id);

    const fileOptionNames = new Set<string>();
    for (const option of optionsResult.data) {
      const key = option.name.trim();
      if (fileOptionNames.has(key)) {
        pushIssue(
          issues,
          product.row,
          "options",
          `Option "${option.name}" appears more than once in the file`,
          "option_conflict",
        );
      } else {
        fileOptionNames.add(key);
      }
    }
    if (issues.length > productIssuesBefore) continue;

    const mappedOptions = optionsResult.data.map((option) => {
      const matching = optionsByName.get(option.name.trim()) ?? [];
      if (matching.length > 1) {
        pushIssue(
          issues,
          product.row,
          "options",
          `Option "${option.name}" matches more than one existing option`,
          "option_conflict",
        );
        return option;
      }
      const existingOption = matching[0];
      const fileValues = new Set(option.values.map((value) => value.value));
      const retained = existingOption
        ? (valuesByOption.get(existingOption.id) ?? []).filter(
            (value) => !fileValues.has(value.value),
          )
        : [];
      if (option.type === "text" && retained.length > 0) {
        pushIssue(
          issues,
          product.row,
          "options",
          `Option "${option.name}" cannot become text while stored values remain`,
          "option_type_conflict",
        );
      }
      if (option.type === "checkbox" && retained.length > 0) {
        pushIssue(
          issues,
          product.row,
          "options",
          `Option "${option.name}" cannot keep old checkbox values; remove them first`,
          "option_type_conflict",
        );
      }
      return {
        ...option,
        ...(existingOption ? { id: existingOption.id } : {}),
        values: option.values.map((value) => {
          const existingValue = existingOption
            ? (valuesByOption.get(existingOption.id) ?? []).find(
                (candidate) => candidate.value === value.value,
              )
            : undefined;
          return { ...value, ...(existingValue ? { id: existingValue.id } : {}) };
        }),
      };
    });

    if (issues.length > productIssuesBefore) continue;

    if (existing) {
      const updateInput: UpdateProductInput = {
        title: product.title,
        slug: existing.slug,
        ...(product.presence.description ? { description: product.description ?? null } : {}),
        productType: (product.presence.productType
          ? (product.productType ?? existing.productType)
          : existing.productType) as ImportProductType,
        isArchived: existing.isArchived,
        attributes: attributesResult.data,
        categoryId,
        metadata: product.presence.metadata ? metadataResult.data : existing.metadata,
        ...(product.presence.images ? { images: imagesResult.data ?? [] } : {}),
        variants: updateVariants,
        options: mappedOptions,
      };
      const parsedUpdate = UpdateProductSchema.safeParse(updateInput);
      if (!parsedUpdate.success) {
        addZodIssues(issues, product.row, parsedUpdate.error);
        continue;
      }
      planProducts.push({
        row: product.row,
        slug: existing.slug,
        action: "update",
        productId: existing.id,
        input: parsedUpdate.data,
        deactivateVariantIds,
        deactivateVariants: deactivate.map((variant) => ({ id: variant.id, sku: variant.sku })),
        stock,
        images: product.presence.images ? "replace" : "preserve",
        existingVersion: existingVersion(
          existing,
          existingVariants,
          existingOptions,
          existingOptions.flatMap((option) => valuesByOption.get(option.id) ?? []),
          existingImages,
        ),
      });
    } else {
      if (createVariants.length === 0) {
        pushIssue(issues, product.row, "variants", "At least one variant is required");
        continue;
      }
      const createInput: CreateProductInput = {
        title: product.title,
        slug,
        description: product.description ?? undefined,
        categoryId,
        productType: (product.productType ?? "physical") as ImportProductType,
        attributes: attributesResult.data,
        metadata: metadataResult.data,
        images: product.presence.images ? (imagesResult.data ?? []) : [],
        variants: createVariants,
        options: optionsResult.data,
      };
      const parsedCreate = CreateProductSchema.safeParse(createInput);
      if (!parsedCreate.success) {
        addZodIssues(issues, product.row, parsedCreate.error);
        continue;
      }
      planProducts.push({
        row: product.row,
        slug,
        action: "create",
        productId: null,
        input: parsedCreate.data,
        deactivateVariantIds: [],
        deactivateVariants: [],
        stock: [],
        images: product.presence.images ? "replace" : "preserve",
        existingVersion: "",
      });
      requiresInventoryCapability = true;
    }
  }

  const plan: ImportPlan = { products: planProducts, hasStockChanges, requiresInventoryCapability };
  const summary: ImportSummary = {
    products: planProducts.length,
    variants: planProducts.reduce((sum, product) => sum + (product.input.variants?.length ?? 0), 0),
    errors: issues.length,
    create: planProducts.filter((product) => product.action === "create").length,
    update: planProducts.filter((product) => product.action === "update").length,
    skip: planProducts.filter((product) => product.action === "skip").length,
    deactivate: planProducts.reduce((sum, product) => sum + product.deactivateVariantIds.length, 0),
  };

  return {
    plan,
    issues,
    summary,
    categorySelection: { requiresDefaultCategory, unresolved: unresolvedCategories },
  };
}

export function planHash(plan: ImportPlan): string {
  return hashPlan(plan);
}
