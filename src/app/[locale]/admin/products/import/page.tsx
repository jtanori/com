import { localePath } from "@/i18n/paths";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { categoryName, listCategoryChoices } from "@/modules/catalog/categories";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { CatalogImportWizard } from "@/components/catalog/catalog-import-wizard";
import { Alert } from "@/components/ui/alert";
import { CategoryPrerequisite } from "../_category-prerequisite";
import { Button } from "@/components/ui/button";

export default async function ImportProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:manage")) {
    redirect(localePath(locale, "/login"));
  }
  const t = await getTranslations({ locale, namespace: "Admin" });
  const { assignable, hasAny } = await listCategoryChoices();
  const categories = assignable.map((category) => ({
    id: category.id,
    name: categoryName(category, locale),
  }));

  if (categories.length === 0) {
    return (
      <AdminTemplate title={t("importProducts")} description={t("importSubtitle")}>
        <CategoryPrerequisite
          locale={locale}
          hasAny={hasAny}
          testId="import-category-prerequisite-cta"
          t={t}
        />
      </AdminTemplate>
    );
  }

  return (
    <AdminTemplate title={t("importProducts")} description={t("importSubtitle")}>
      <CatalogImportWizard categories={categories} />
    </AdminTemplate>
  );
}
