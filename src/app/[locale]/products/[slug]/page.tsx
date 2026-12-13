import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { db } from "@/infrastructure/db/client";
import { productImages, products } from "@/infrastructure/db/schema";
import { and, eq } from "drizzle-orm";
import { buildPageMetadata } from "@/modules/seo/metadata";
import { productImageUrl } from "@/modules/catalog/image-upload";
import { PdpSkeleton } from "@/components/pdp/pdp-skeleton";
import { loadProductExists } from "./product-data";
import { ProductPageContent } from "./product-content";

interface ProductPageProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

// Request-time by construction (ISS-190 SR-AC-01, measured): the localized
// shell reads cookies (theme/session) and this route reads the CSP nonce from
// headers. `revalidate` is inert here; #83 owns CDN headers and tag
// invalidation once the shell can be split from the nonce.
export const dynamic = "force-dynamic";

/**
 * SEO metadata for the product detail page (ISS-114, SEO-AC-03): locale-aware
 * title/description, canonical URL, hreflang alternates, OG + Twitter cards.
 * Archived/unknown slugs get empty metadata (the page itself 404s).
 */
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  const [product] = await db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
    })
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.isArchived, false)))
    .limit(1);

  // Archived products are not public: stop before the image lookup below.
  if (!product) return {};

  const imageRows = await db
    .select({ id: productImages.id, url: productImages.url })
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(productImages.sortOrder, productImages.id);

  return buildPageMetadata({
    locale,
    path: `/products/${slug}`,
    title: product.title,
    description: product.description,
    images: imageRows.map((image) => productImageUrl(product.id, image.id, image.url)),
  });
}

/**
 * The existence check runs before the response streams, so an unknown or
 * archived slug can still commit a 404 status. The heavy PDP read and render
 * live inside the Suspense boundary, preserving the skeleton without putting a
 * route-level loading.tsx above the guard (ISS-219).
 */
export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  if (!(await loadProductExists(slug))) notFound();

  return (
    <Suspense fallback={<PdpSkeleton />}>
      <ProductPageContent locale={locale} slug={slug} />
    </Suspense>
  );
}
