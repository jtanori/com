import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { categoryName, listCategoryChoices } from "@/modules/catalog/categories";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { CatalogImportWizard } from "@/components/catalog/catalog-import-wizard";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default async function ImportProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:manage")) {
    redirect(`/${locale}/login`);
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
        <Alert tone="warning">
          <p className="font-medium">
            {hasAny ? t("categoryActivatePrerequisiteTitle") : t("categoryPrerequisiteTitle")}
          </p>
          <p className="mt-1">
            {hasAny ? t("categoryActivatePrerequisiteBody") : t("categoryPrerequisiteBody")}
          </p>
        </Alert>
        <Button asChild variant="primary" className="mt-4">
          <Link
            href={
              hasAny ? `/${locale}/admin/categories?active=0` : `/${locale}/admin/categories/new`
            }
            data-testid="import-category-prerequisite-cta"
          >
            {hasAny ? t("activateCategory") : t("addCategory")}
          </Link>
        </Button>
      </AdminTemplate>
    );
  }

  return (
    <AdminTemplate title={t("importProducts")} description={t("importSubtitle")}>
      <CatalogImportWizard categories={categories} />
    </AdminTemplate>
  );
}
