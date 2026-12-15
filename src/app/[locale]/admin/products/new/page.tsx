import { localePath } from "@/i18n/paths";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { getStoreCurrencyProfile } from "@/modules/store-currency/service";
import { categoryName, listCategoryChoices } from "@/modules/catalog/categories";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { CategoryPrerequisite } from "../_category-prerequisite";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { getTranslations } from "next-intl/server";
import { createProductAction } from "@/app/actions/admin";

interface NewProductPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; success?: string }>;
}

export default async function NewProductPage({ params, searchParams }: NewProductPageProps) {
  const { locale } = await params;
  const { error, success } = await searchParams;
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:manage")) redirect(localePath(locale, "/login"));
  const [{ assignable: categoryRows, hasAny }, currencyProfile] = await Promise.all([
    listCategoryChoices(),
    getStoreCurrencyProfile(),
  ]);
  const defaultCurrency = currencyProfile?.currency ?? "";
  const t = await getTranslations({ locale, namespace: "Admin" });

  if (categoryRows.length === 0) {
    return (
      <AdminTemplate title={t("newProduct")} className="max-w-2xl">
        <CategoryPrerequisite
          locale={locale}
          hasAny={hasAny}
          testId="category-prerequisite-cta"
          t={t}
        />
        {!defaultCurrency && (
          <Alert tone="warning" className="mt-4" data-testid="product-currency-unconfigured">
            <p>{t("currencyProfileRequired")}</p>
            {can(user.role, "legal:manage") ? (
              <a
                className="mt-2 inline-block font-semibold underline"
                href={localePath(locale, "/admin/settings/currency")}
              >
                {t("openCurrencySettings")}
              </a>
            ) : (
              <p className="mt-2 text-sm">{t("contactOwnerToConfigureCurrency")}</p>
            )}
          </Alert>
        )}
      </AdminTemplate>
    );
  }

  return (
    <AdminTemplate title={t("newProduct")} className="max-w-2xl">
      {success === "created" && (
        <Alert tone="success" className="mt-4">
          {t("productCreated")}
        </Alert>
      )}

      {error === "invalid_input" && (
        <Alert tone="danger" live="assertive" className="mt-4">
          {t("createInvalidInput")}
        </Alert>
      )}

      {error === "duplicate_slug" && (
        <Alert tone="danger" live="assertive" className="mt-4">
          {t("createDuplicate")}
        </Alert>
      )}

      {error === "invalid_category" && (
        <Alert tone="danger" live="assertive" className="mt-4">
          {t("invalidCategory")}
        </Alert>
      )}
      {(error === "currency_unconfigured" || !defaultCurrency) && (
        <Alert tone="warning" className="mt-4" data-testid="product-currency-unconfigured">
          <p>{t("currencyProfileRequired")}</p>
          {can(user.role, "legal:manage") ? (
            <a
              className="mt-2 inline-block font-semibold underline"
              href={localePath(locale, "/admin/settings/currency")}
            >
              {t("openCurrencySettings")}
            </a>
          ) : (
            <p className="mt-2 text-sm">{t("contactOwnerToConfigureCurrency")}</p>
          )}
        </Alert>
      )}
      {error === "currency_mismatch" && (
        <Alert tone="danger" live="assertive" className="mt-4">
          {t("productCurrencyMismatch")}
        </Alert>
      )}

      <form action={createProductAction} className="mt-6 space-y-5">
        <input type="hidden" name="locale" value={locale} />

        <Field htmlFor="productTitle" label={t("productTitle")} required>
          <Input id="productTitle" name="productTitle" type="text" required />
        </Field>

        <Field htmlFor="productSlug" label={t("productSlug")} required>
          <Input id="productSlug" name="productSlug" type="text" required pattern="[a-z0-9-]+" />
        </Field>

        <Field htmlFor="productDescription" label={t("productDescription")}>
          <Textarea id="productDescription" name="productDescription" rows={3} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field htmlFor="productType" label={t("productType")}>
            <Select id="productType" name="productType" defaultValue="physical">
              {["physical", "digital", "booking", "service"].map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="categoryId" label={t("category")} required>
            <Select id="categoryId" name="categoryId" defaultValue="" required>
              <option value="" disabled>
                {t("selectCategory")}
              </option>
              {categoryRows.map((category) => (
                <option key={category.id} value={category.id}>
                  {categoryName(category, locale)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field
          htmlFor="productAttributes"
          label={t("createAttributesJson")}
          hint={t("createAttributesHint")}
        >
          <Textarea id="productAttributes" name="productAttributes" rows={3} />
        </Field>
        <Field htmlFor="metadata" label={t("createMetadataJson")} hint={t("createMetadataHint")}>
          <Textarea id="metadata" name="metadata" rows={3} />
        </Field>
        <Field htmlFor="images" label={t("createImagesJson")} hint={t("createImagesHint")}>
          <Textarea id="images" name="images" rows={3} />
        </Field>
        <Field htmlFor="options" label={t("createOptionsJson")} hint={t("createOptionsHint")}>
          <Textarea id="options" name="options" rows={4} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field htmlFor="productVariantName" label={t("productVariantName")}>
            <Input
              id="productVariantName"
              name="productVariantName"
              type="text"
              defaultValue="Default"
            />
          </Field>
          <Field htmlFor="productSku" label={t("productSku")} required>
            <Input id="productSku" name="productSku" type="text" required />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field htmlFor="productPrice" label={t("productPrice")} required>
            <Input
              id="productPrice"
              name="productPrice"
              type="number"
              min="1"
              required
              defaultValue="2999"
            />
          </Field>
          <Field htmlFor="productCurrency" label={t("productCurrency")}>
            <Select
              id="productCurrency"
              name="productCurrency"
              required
              defaultValue={defaultCurrency}
              disabled={!defaultCurrency}
            >
              <option value="USD">USD</option>
              <option value="MXN">MXN</option>
            </Select>
          </Field>
          <Field htmlFor="productInitialStock" label={t("productInitialStock")}>
            <Input
              id="productInitialStock"
              name="productInitialStock"
              type="number"
              min="0"
              defaultValue="10"
            />
          </Field>
        </div>

        <Button type="submit" className="w-full">
          {t("createProductButton")}
        </Button>
      </form>
    </AdminTemplate>
  );
}
