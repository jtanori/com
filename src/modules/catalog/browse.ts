/**
 * Storefront catalog reads (ISS-190 / #176).
 *
 * The browse route used to read every product, then loop per row for variants
 * and per variant for inventory — an N+1 that grew with the catalog. Everything
 * here is a constant number of statements regardless of how many products
 * exist:
 *
 * | Call                  | Statements                                   |
 * | --------------------- | -------------------------------------------- |
 * | `loadCatalogPage`     | 2 (count + rows), + 1 for the category list  |
 * | `loadStorefrontCategories` | 1 (eligible categories and product existence) |
 * | `loadFeaturedProducts`| 1 (relational read: products + variants + inventory) |
 *
 * Display variant (decision 5): the first variant ordered by
 * `is_active DESC, created_at ASC, id ASC`. Active is preferred, but a product
 * whose variants are all inactive still renders with that variant's
 * identity, price and raw stock. This is a display fallback, never stock to
 * advertise or offer for sale. Use the same order on PDP (#275 MED-05).
 *
 * Filtering, sorting, counting and paging are SQL predicates — the route never
 * loads a row it does not render, and `totalCount` is the database's count, not
 * an array length.
 */
import { and, asc, desc, eq, exists, ilike, or, sql, type SQL } from "drizzle-orm";
import { db as defaultDb, type Database } from "@/infrastructure/db/client";
import { categories, inventoryLevels, products, productVariants } from "@/infrastructure/db/schema";
import type { CurrencyCode } from "@/modules/pricing/types";
import {
  STOREFRONT_PAGE_SIZE,
  hasActiveCatalogFilters,
  type CatalogFilters,
} from "./browse-filters";
import { searchPattern } from "@/lib/pagination";

/** Shared by the catalog lateral and the two relational reads. Stock,
 * price and insertion order do not break ties. */
export const displayVariantOrder = [
  desc(productVariants.isActive),
  asc(productVariants.createdAt),
  asc(productVariants.id),
];

interface DisplayVariant {
  displayVariantId: string | null;
  hasActiveVariant: boolean;
  /** Inventory on the display row, including a retired fallback. */
  availableStock: number;
}

/** One rendered catalog row: product identity + display-variant money/stock. */
export interface CatalogRow extends DisplayVariant {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  productType: string;
  categorySlug: string;
  priceInCents: number;
  currency: CurrencyCode | null;
  compareAtPriceInCents: number | null;
}

export interface CatalogPageResult {
  rows: CatalogRow[];
  totalCount: number;
  /** Active categories with a usable destination, in stable display order. */
  categories: StorefrontCategoryRow[];
  hasActiveFilters: boolean;
}

export interface CatalogPageQuery extends CatalogFilters {
  pageSize?: number;
}

// String.trim() WhiteSpace + LineTerminator. PostgreSQL's default btrim
// removes only ASCII spaces; regex character classes depend on the DB locale.
const trimCharacters =
  "\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007" +
  "\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff";
const hasProductTitle = sql`btrim(${products.title}, ${trimCharacters}) <> ''`;
const featureableProduct = and(eq(products.isArchived, false), hasProductTitle);

// Keep this in the LEFT JOIN, not the global WHERE: losing a category
// removes a navigation target, not the products that happened to use it.
const activeCategoryJoin = and(
  eq(categories.id, products.categoryId),
  eq(categories.isActive, true),
);

type StorefrontCategoryRow = Pick<
  typeof categories.$inferSelect,
  "id" | "slug" | "name" | "translations"
>;
export type StorefrontCategory = Omit<StorefrontCategoryRow, "translations">;

/** Match the destination before taking a window. Do not derive categories
 * from the eight featured rows: a valid category may only have older titles. */
export async function loadStorefrontCategories(
  limit?: number,
  db: Database = defaultDb,
): Promise<StorefrontCategoryRow[]> {
  const matches = db
    .select({ one: sql`1` })
    .from(products)
    .where(and(eq(products.categoryId, categories.id), featureableProduct));
  const query = db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      translations: categories.translations,
    })
    .from(categories)
    .where(
      and(
        eq(categories.isActive, true),
        sql`btrim(${categories.name}, ${trimCharacters}) <> ''`,
        // The GET filter trims the slug. Never link to a different category.
        sql`${categories.slug} <> '' and ${categories.slug} = btrim(${categories.slug}, ${trimCharacters})`,
        exists(matches),
      ),
    )
    .orderBy(asc(categories.sortOrder), asc(categories.name), asc(categories.id));
  return limit === undefined ? query : query.limit(limit);
}

/**
 * The correlated display-variant subquery. `inventory_levels` is keyed by
 * `variant_id`, so the inner left join yields at most one inventory row.
 *
 * A correlated subquery rather than `DISTINCT ON` over the whole table: the
 * outer query only probes it for the <= page-size rows the plan actually
 * reaches, so the lateral never materializes a variant index for the catalog.
 */
function displayVariantLateral(db: Database = defaultDb) {
  return db
    .select({
      id: productVariants.id,
      isActive: productVariants.isActive,
      productId: productVariants.productId,
      priceInCents: productVariants.priceInCents,
      compareAtPriceInCents: productVariants.compareAtPriceInCents,
      currency: productVariants.currency,
      availableStock: sql<number>`coalesce(${inventoryLevels.availableStock}, 0)`.as(
        "available_stock",
      ),
    })
    .from(productVariants)
    .leftJoin(inventoryLevels, eq(inventoryLevels.variantId, productVariants.id))
    .where(eq(productVariants.productId, products.id))
    .orderBy(...displayVariantOrder)
    .limit(1)
    .as("display_variant");
}

/** Apply before both count and pagination; a positive inventory balance
 * does not make a retired fallback available. */
function inStock(variant: ReturnType<typeof displayVariantLateral>) {
  return sql`${variant.isActive} and ${variant.availableStock} > 0`;
}

/** Predicates shared by the row query and the count query. */
function filterConditions(filters: CatalogFilters): SQL[] {
  const conditions: SQL[] = [eq(products.isArchived, false)];

  if (filters.q) {
    const pattern = searchPattern(filters.q);
    conditions.push(or(ilike(products.title, pattern), ilike(products.description, pattern))!);
  }
  if (filters.category) {
    // Match the promotion's eligibility in both count and page queries. A
    // page of legacy blanks must not push the named result off the landing
    // page. Without a category filter, leave the catalog unchanged.
    conditions.push(eq(categories.slug, filters.category), hasProductTitle);
  }
  if (filters.productType) {
    conditions.push(eq(products.productType, filters.productType));
  }
  for (const facet of filters.attributes) {
    // Case-insensitive equality on the jsonb value: `lower(attributes ->> key)`.
    conditions.push(sql`lower(${products.attributes} ->> ${facet.key}) = lower(${facet.value})`);
  }
  return conditions;
}

/**
 * Counts matching products. The display-variant lateral is joined only when
 * the stock filter needs it: a sort never changes the total, and an unused
 * lateral is a per-row subplan for nothing.
 */
async function countCatalogProducts(db: Database, filters: CatalogFilters): Promise<number> {
  const conditions = filterConditions(filters);

  if (filters.inStock) {
    const displayVariant = displayVariantLateral(db);
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .leftJoin(categories, activeCategoryJoin)
      .leftJoinLateral(displayVariant, sql`true`)
      .where(and(...conditions, inStock(displayVariant)));
    return Number(row?.count ?? 0);
  }

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .leftJoin(categories, activeCategoryJoin)
    .where(and(...conditions));
  return Number(row?.count ?? 0);
}

function orderFor(
  sort: CatalogFilters["sort"],
  displayVariant: ReturnType<typeof displayVariantLateral>,
) {
  switch (sort) {
    case "price-asc":
      // `id` tie-break keeps equal prices deterministic across pages.
      return [sql`${displayVariant.priceInCents} asc nulls last`, asc(products.id)];
    case "price-desc":
      return [sql`${displayVariant.priceInCents} desc nulls last`, asc(products.id)];
    // `featured` is newest-first (decision 2) and `newest` is its alias.
    case "newest":
    case "featured":
    default:
      return [desc(products.createdAt), desc(products.id)];
  }
}

/**
 * Loads one catalog page plus its honest total.
 *
 * Two statements for the products (count + page) and one for the category
 * filter list — constant, whatever the catalog size.
 */
export async function loadCatalogPage(
  filters: CatalogPageQuery,
  db: Database = defaultDb,
): Promise<CatalogPageResult> {
  const pageSize = filters.pageSize ?? STOREFRONT_PAGE_SIZE;
  const offset = (filters.page - 1) * pageSize;

  const [totalCount, categoryRows] = await Promise.all([
    countCatalogProducts(db, filters),
    loadStorefrontCategories(undefined, db),
  ]);

  // Out-of-range pages still render their honest total; skip the row query
  // instead of asking the database for a page it does not have.
  if (offset >= totalCount) {
    return {
      rows: [],
      totalCount,
      categories: categoryRows,
      hasActiveFilters: hasActiveCatalogFilters(filters),
    };
  }

  // Two stages, one statement: pick the page's row ids first, then project the
  // display variant for exactly those rows.
  //
  // A single-stage `left join lateral` with `limit/offset` correlates the
  // display-variant probe for every row the *sort* walks past, not just the
  // page — measured at 39.8 ms for offset 9,480 versus 4.0 ms for this shape on
  // the 10k seed (scripts/bench/storefront-catalog.ts). The predicate order is
  // the whole optimisation: filter and sort first, probe second.
  const displayVariant = displayVariantLateral(db);
  // `inStock` and `price-*` need the display variant *inside* the first stage —
  // as a predicate and as a sort key respectively. The default order needs
  // neither, so its page-id scan stays a plain index walk with no probe.
  const needsDisplayVariant = filters.inStock || filters.sort.startsWith("price");
  const conditions = and(
    ...filterConditions(filters),
    ...(filters.inStock ? [inStock(displayVariant)] : []),
  );
  const ordering = orderFor(filters.sort, displayVariant);

  const pageIds = needsDisplayVariant
    ? db
        .select({ id: products.id })
        .from(products)
        .leftJoin(categories, activeCategoryJoin)
        .leftJoinLateral(displayVariant, sql`true`)
        .where(conditions)
        .orderBy(...ordering)
        .limit(pageSize)
        .offset(offset)
        .as("page_ids")
    : db
        .select({ id: products.id })
        .from(products)
        .leftJoin(categories, activeCategoryJoin)
        .where(conditions)
        .orderBy(...ordering)
        .limit(pageSize)
        .offset(offset)
        .as("page_ids");

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      title: products.title,
      description: products.description,
      productType: products.productType,
      categorySlug: categories.slug,
      displayVariantId: displayVariant.id,
      hasActiveVariant: displayVariant.isActive,
      priceInCents: displayVariant.priceInCents,
      currency: displayVariant.currency,
      compareAtPriceInCents: displayVariant.compareAtPriceInCents,
      availableStock: displayVariant.availableStock,
    })
    // `categorical order by` would be wrong here: `pageIds` sits on the
    // non-preserving side of the join, so the page order is restored explicitly.
    .from(pageIds)
    .innerJoin(products, eq(products.id, pageIds.id))
    .leftJoin(categories, activeCategoryJoin)
    .leftJoinLateral(displayVariant, sql`true`)
    .orderBy(...orderFor(filters.sort, displayVariant));

  return {
    rows: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      productType: row.productType,
      categorySlug: row.categorySlug ?? "",
      displayVariantId: row.displayVariantId,
      hasActiveVariant: row.hasActiveVariant ?? false,
      priceInCents: row.priceInCents ?? 0,
      currency: row.currency as CurrencyCode | null,
      compareAtPriceInCents: row.compareAtPriceInCents ?? null,
      availableStock: Number(row.availableStock ?? 0),
    })),
    totalCount,
    categories: categoryRows,
    hasActiveFilters: hasActiveCatalogFilters(filters),
  };
}

export interface FeaturedProduct extends DisplayVariant {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  productType: string;
  priceInCents: number;
  currency: CurrencyCode | null;
  compareAtPriceInCents: number | null;
}

/**
 * Home "featured" strip: newest-first, one relational read.
 *
 * The variants are ordered by the same display-variant rule as the catalog, so
 * a card's price and the catalog's price can never disagree; the page uses the
 * first entry. All variants come along in the same row set — no per-product
 * follow-up query.
 */
export async function loadFeaturedProducts(
  limit = 8,
  db: Database = defaultDb,
): Promise<FeaturedProduct[]> {
  const rows = await db.query.products.findMany({
    where: featureableProduct,
    orderBy: [desc(products.createdAt), desc(products.id)],
    limit,
    with: {
      variants: {
        orderBy: displayVariantOrder,
        with: { inventoryLevel: true },
      },
    },
  });

  return rows.map((product) => {
    const variant = product.variants[0];
    return {
      id: product.id,
      slug: product.slug,
      title: product.title,
      description: product.description,
      productType: product.productType,
      displayVariantId: variant?.id ?? null,
      hasActiveVariant: variant?.isActive ?? false,
      priceInCents: variant?.priceInCents ?? 0,
      currency: variant ? (variant.currency as CurrencyCode) : null,
      compareAtPriceInCents: variant?.compareAtPriceInCents ?? null,
      availableStock: variant?.inventoryLevel?.availableStock ?? 0,
    };
  });
}
