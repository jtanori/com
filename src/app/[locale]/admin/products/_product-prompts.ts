import { buildMarketingPrompts, type PromptLocale } from "@/modules/catalog/marketing-prompts";

/**
 * Marketing prompt input for the product edit tab. Kept out of the route so the
 * page stays under the 250-line admin-page ceiling.
 */
export function buildEditMarketingPrompts(
  product: {
    title: string;
    description: string | null;
    attributes: Record<string, string>;
    productType: string;
    variants?: Array<{
      name: string;
      priceInCents: number;
      compareAtPriceInCents: number | null;
      currency: string;
    }>;
    options?: Array<{ name: string; type: string; values: Array<{ value: string }> }>;
  },
  locale: PromptLocale,
) {
  return buildMarketingPrompts(
    {
      title: product.title,
      description: product.description,
      attributes: product.attributes,
      productType: product.productType,
      variants: (product.variants ?? []).map((variant) => ({
        name: variant.name,
        priceInCents: variant.priceInCents,
        compareAtPriceInCents: variant.compareAtPriceInCents,
        currency: variant.currency,
      })),
      customOptions: (product.options ?? []).map((option) => ({
        name: option.name,
        type: option.type as "select" | "text" | "checkbox",
        values: option.values.map((value) => value.value),
      })),
    },
    locale,
  );
}
