import { localePath } from "@/i18n/paths";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { CommerceScreen } from "@/themes/screen-registry";
import { toProductDetailScreenProps } from "@/themes/screen-props";
import { ProductDetailClient } from "@/components/pdp/product-detail-client";
import { BookingSlotPicker } from "@/components/pdp/booking-slot-picker";
import { PdpMediaGalleryFallback } from "@/components/pdp/pdp-media-gallery";
import { StoreSlot } from "@/themes/slot-registry";
import type { PdpSlotProps } from "@/themes/slot-contracts";
import { absoluteUrl } from "@/modules/seo/site-url";
import { productPageJsonLd, serializeJsonLd } from "@/modules/seo/json-ld";
import { productImageUrl } from "@/modules/catalog/image-upload";
import { getShoppingInfo } from "../../shopping-info";
import { loadProductPageData } from "./product-data";

export async function ProductPageContent({ locale, slug }: { locale: string; slug: string }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const data = await loadProductPageData(slug);
  if (!data) notFound();

  const { product, enrichedVariants, images, customOptions } = data;
  const firstVariant = enrichedVariants[0];
  const activeVariants = enrichedVariants.filter((variant) => variant.isActive);
  const slotProduct: PdpSlotProps["product"] = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    description: product.description ?? "",
    priceInCents: firstVariant?.priceInCents ?? 0,
    currency: firstVariant?.currency ?? null,
    productType: product.productType as PdpSlotProps["product"]["productType"],
    images: images.map((image) => ({
      url: productImageUrl(product.id, image.id, image.url),
      altText: image.altText ?? product.title,
    })),
  };

  const mediaGallery = (
    <StoreSlot
      name="PdpMediaGallery"
      fallback={PdpMediaGalleryFallback}
      slotProps={{ product: slotProduct }}
    />
  );

  // Mount only the selected booking slot. Never substitute the first
  // variant when the shopper changes choices or a variant disappears.
  const bookingVariants = new Map(
    product.productType === "booking"
      ? activeVariants.filter((v) => v.currency).map((v) => [v.id, v] as const)
      : [],
  );
  const BookingSlotFallback = ({ variantId }: { variantId: string; durationMinutes: number }) => {
    const variant = bookingVariants.get(variantId);
    if (!variant?.currency) return null;
    return (
      <BookingSlotPicker
        variantId={variantId}
        variantName={variant.name}
        productTitle={product.title}
        priceInCents={variant.priceInCents}
        currency={variant.currency}
        sku={variant.sku}
      />
    );
  };

  const bookingPickers = Object.fromEntries(
    Array.from(
      bookingVariants.keys(),
      (variantId) =>
        [
          variantId,
          <StoreSlot
            key={variantId}
            name="BookingSlotPicker"
            fallback={BookingSlotFallback}
            slotProps={{ variantId, durationMinutes: 30 }}
          />,
        ] as const,
    ),
  );

  // SEO (ISS-114, SEO-AC-02): Product + Offer + BreadcrumbList structured data.
  // Offer prices come ONLY from variant priceInCents — the display-only sale
  // price (compareAtPriceInCents) is never emitted as an offer price.
  const tNav = await getTranslations({ locale, namespace: "Navigation" });
  const productUrl = absoluteUrl(localePath(locale, `/products/${product.slug}`));
  const productJsonLd = productPageJsonLd({
    product: {
      title: product.title,
      description: product.description,
      images: images.map((image) => absoluteUrl(productImageUrl(product.id, image.id, image.url))),
      offers: activeVariants.map((variant) => ({
        priceInCents: variant.priceInCents,
        currency: variant.currency,
        availableStock: variant.availableStock,
      })),
      url: productUrl,
      sku: firstVariant?.sku,
    },
    breadcrumb: [
      { name: tNav("home"), url: absoluteUrl(localePath(locale)) },
      { name: tNav("catalog"), url: absoluteUrl(localePath(locale, "/catalog")) },
      { name: product.title, url: productUrl },
    ],
  });

  const content = (
    <div className="mx-auto max-w-page px-4 py-12 sm:px-6 lg:px-8">
      <ProductDetailClient
        locale={locale}
        product={{
          id: product.id,
          title: product.title,
          slug: product.slug,
          description: product.description ?? "",
          productType: product.productType,
          // ISS-113: public, filterable product specs rendered as a spec list.
          attributes: product.attributes,
        }}
        shoppingInfo={await getShoppingInfo(locale)}
        variants={enrichedVariants}
        customOptions={customOptions}
        mediaGallery={mediaGallery}
        bookingPickers={bookingPickers}
      />
    </div>
  );

  return (
    <>
      {/* Raw inline script (not next/script) so the JSON-LD is guaranteed to be
          in the SSR HTML for crawlers and rich-snippet validators. Values are
          `<`-escaped by serializeJsonLd — safe for dangerouslySetInnerHTML. */}
      <script
        id="pdp-product-json-ld"
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />
      <CommerceScreen
        name="ProductDetailScreen"
        props={toProductDetailScreenProps({
          locale,
          product: {
            id: product.id,
            slug: product.slug,
            title: product.title,
            description: product.description ?? "",
            priceInCents: firstVariant?.priceInCents ?? 0,
            currency: firstVariant?.currency ?? null,
            productType: product.productType ?? undefined,
          },
          variants: activeVariants.map((variant) => ({
            id: variant.id,
            sku: variant.sku,
            title: variant.name,
            priceInCents: variant.priceInCents,
            stockQuantity: variant.availableStock,
          })),
          images: slotProduct.images,
        })}
        fallback={content}
      />
    </>
  );
}
