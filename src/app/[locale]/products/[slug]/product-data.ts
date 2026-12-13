import { and, eq } from "drizzle-orm";
import { db as defaultDb, type Database } from "@/infrastructure/db/client";
import { displayVariantOrder } from "@/modules/catalog/browse";
import { products } from "@/infrastructure/db/schema";

/**
 * Route-owned PDP reads (ISS-190 / #176).
 *
 * One relational read replaces `1 + N` inventory lookups: the product, every
 * variant with its inventory level, its images, and its customization options
 * with values all come back in a constant number of statements, however many
 * variants the product has.
 *
 * Keep retired choices for read-only display. The first row is always the
 * display variant, not necessarily a purchasable variant.
 */
export async function loadProductPageData(slug: string, db: Database = defaultDb) {
  // Archived products are invisible here (`notFound()`), so the visibility
  // predicate belongs in the statement: a request for a previously public slug
  // is rejected before PostgreSQL loads variants, inventory, images, and
  // customization options for a product no visitor may see.
  const product = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isArchived, false)),
    with: {
      variants: {
        orderBy: displayVariantOrder,
        with: { inventoryLevel: true },
      },
      images: { orderBy: (images, { asc }) => [asc(images.sortOrder), asc(images.id)] },
      options: {
        orderBy: (options, { asc }) => [asc(options.sortOrder)],
        with: { values: { orderBy: (values, { asc }) => [asc(values.sortOrder)] } },
      },
    },
  });
  if (!product) return null;

  const enrichedVariants = product.variants.map((variant) => ({
    id: variant.id,
    name: variant.name,
    sku: variant.sku,
    isActive: variant.isActive,
    priceInCents: variant.priceInCents,
    // ISS-113: display-only sale price; checkout always charges priceInCents.
    compareAtPriceInCents: variant.compareAtPriceInCents ?? null,
    currency: variant.currency,
    availableStock: variant.inventoryLevel?.availableStock ?? 0,
  }));

  // Purchase-time customizations (ISS-115): option definitions with values,
  // ordered for deterministic rendering. Deltas shown here are display-only;
  // checkout re-resolves pricing server-side.
  const customOptions = product.options.map((option) => ({
    id: option.id,
    name: option.name,
    type: option.type as "select" | "text" | "checkbox",
    required: option.required,
    values: option.values.map((value) => ({
      id: value.id,
      value: value.value,
      priceDeltaInCents: value.priceDeltaInCents,
    })),
  }));

  return { product, enrichedVariants, images: product.images, customOptions };
}

/**
 * Cheap pre-stream existence check. The full relational read stays inside the
 * page's Suspense boundary so the 404 status can be committed before streaming.
 */
export async function loadProductExists(slug: string, db: Database = defaultDb): Promise<boolean> {
  const [row] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.isArchived, false)))
    .limit(1);
  return Boolean(row);
}
