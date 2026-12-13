import { localePath } from "@/i18n/paths";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { getStoreCurrencyProfile } from "@/modules/store-currency/service";
import { catalogService } from "@/modules/catalog/service";
import type { PromptLocale } from "@/modules/catalog/marketing-prompts";
import { productImageUrl } from "@/modules/catalog/image-upload";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { Alert } from "@/components/ui/alert";
import { ProductEditTabs } from "./product-edit-tabs";
import { ProductDetailsForm } from "./product-details-form";
import { PromptsPanel } from "./prompts-panel";
import { ProductImagesPanel } from "./product-images-panel";
import { ProductCurrencyNotices } from "./currency-notices";
import { CategoryPrerequisite } from "../../_category-prerequisite";
import { loadProductCategoryOptions } from "../../_category-options";
import { buildEditMarketingPrompts } from "../../_product-prompts";
import {
  PRODUCT_DETAILS_LABEL_KEYS,
  PRODUCT_IMAGE_LABEL_KEYS,
  PRODUCT_PROMPT_LABEL_KEYS,
  translateAdminLabels,
} from "./product-edit-labels";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}

/**
 * Admin product edit screen (ISS-117 DASH-P1-AC-03 + ISS-116). Server-side
 * `catalog:manage` guard, loads the full product graph, computes the
 * deterministic marketing prompt drafts, and renders the tab container
 * (Details | Prompts). Collaborators/anonymous are redirected.
 */
export default async function EditProductPage({ params, searchParams }: EditProductPageProps) {
  const { locale, id } = await params;
  const { success, error } = await searchParams;

  const actor = await getCurrentUser();
  if (!actor || !can(actor.role, "catalog:manage")) {
    redirect(localePath(locale, "/admin"));
  }

  const product = await catalogService.getProductById(id);
  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: "Admin" });
  const [categoryOptions, currencyProfile] = await Promise.all([
    loadProductCategoryOptions({
      locale,
      currentCategory: product.category,
      currentCategoryId: product.categoryId,
      inactiveLabel: t("inactive"),
    }),
    getStoreCurrencyProfile(),
  ]);
  const { rows: categoryRows, hasAny, noneAssignable } = categoryOptions;
  const defaultCurrency = currencyProfile?.currency ?? null;
  const promptLocale: PromptLocale = locale === "es-MX" ? "es-MX" : "en";
  const currencyNoticeProps = {
    locale,
    error,
    isCurrencyConfigured: Boolean(defaultCurrency),
    canManageCurrency: can(actor.role, "legal:manage"),
    labels: {
      profileRequired: t("currencyProfileRequired"),
      openSettings: t("openCurrencySettings"),
      contactOwner: t("contactOwnerToConfigureCurrency"),
      mismatch: t("productCurrencyMismatch"),
    },
  };

  if (noneAssignable) {
    return (
      <AdminTemplate title={`${t("editProduct")}: ${product.title}`} className="max-w-2xl">
        <CategoryPrerequisite locale={locale} hasAny={hasAny} t={t} />
        <ProductCurrencyNotices {...currencyNoticeProps} />
      </AdminTemplate>
    );
  }

  const drafts = buildEditMarketingPrompts(product, promptLocale);

  const initial = {
    title: product.title,
    slug: product.slug,
    description: product.description ?? "",
    productType: product.productType,
    isArchived: product.isArchived,
    categoryId: product.categoryId ?? null,
    attributes: Object.entries(product.attributes ?? {}).map(([key, value]) => ({ key, value })),
    variants: (product.variants ?? []).map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      priceInCents: String(v.priceInCents),
      currency: v.currency,
      compareAtPriceInCents: v.compareAtPriceInCents != null ? String(v.compareAtPriceInCents) : "",
      weightGrams: v.weightGrams != null ? String(v.weightGrams) : "",
      dimensionsJson: v.dimensionsJson ? JSON.stringify(v.dimensionsJson) : "",
      isActive: v.isActive,
      initialStock: String(v.inventoryLevel?.availableStock ?? 0),
    })),
    options: (product.options ?? []).map((o) => ({
      id: o.id,
      name: o.name,
      type: o.type as "select" | "text" | "checkbox",
      required: o.required,
      values: o.values.map((val) => ({
        id: val.id,
        value: val.value,
        priceDeltaInCents: String(val.priceDeltaInCents),
      })),
    })),
  };

  const detailsLabels = translateAdminLabels(t, PRODUCT_DETAILS_LABEL_KEYS);
  const imageLabels = translateAdminLabels(t, PRODUCT_IMAGE_LABEL_KEYS);
  const promptsLabels = translateAdminLabels(t, PRODUCT_PROMPT_LABEL_KEYS);

  return (
    <AdminTemplate
      title={`${t("editProduct")}: ${product.title}`}
      breadcrumbs={[
        { label: t("products"), href: localePath(locale, "/admin/products") },
        { label: product.title },
      ]}
      data-testid="admin-product-edit"
    >
      {success === "saved" && (
        <Alert tone="success" data-testid="product-saved">
          {t("productSaved")}
        </Alert>
      )}
      <ProductCurrencyNotices {...currencyNoticeProps} />
      {error && error !== "currency_unconfigured" && error !== "currency_mismatch" && (
        <Alert tone="danger" live="assertive" data-testid="product-save-error">
          {error === "slug_taken"
            ? t("slugTakenError")
            : error === "invalid_category"
              ? t("invalidCategory")
              : t("saveFailedError")}
        </Alert>
      )}

      <ProductEditTabs
        tabs={[
          {
            id: "details",
            label: t("detailsTab"),
            node: (
              <ProductDetailsForm
                productId={product.id}
                locale={locale}
                defaultCurrency={defaultCurrency}
                categories={categoryRows}
                initial={initial}
                labels={detailsLabels}
              />
            ),
          },
          {
            // State 10 lives here: the gallery is where images are dropped, and
            // an image-less product says so instead of showing an empty frame.
            id: "images",
            label: t("imagesTab"),
            node: (
              <ProductImagesPanel
                productId={product.id}
                initialImages={(product.images ?? []).map((image) => ({
                  id: image.id,
                  url: productImageUrl(product.id, image.id, image.url),
                  name: image.url.split("/").pop() ?? image.url,
                  altText: image.altText,
                  sortOrder: image.sortOrder,
                }))}
                labels={imageLabels}
              />
            ),
          },
          {
            id: "prompts",
            label: t("promptsTab"),
            node: <PromptsPanel drafts={drafts} labels={promptsLabels} />,
          },
        ]}
      />
    </AdminTemplate>
  );
}
