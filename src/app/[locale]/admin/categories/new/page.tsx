import { localePath } from "@/i18n/paths";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { listCategoryMatchCandidates } from "@/modules/catalog/categories";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { createCategoryAction } from "@/app/actions/admin-categories";
import { CategoryForm } from "../category-form";

export const dynamic = "force-dynamic";

interface NewCategoryPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}

export default async function NewCategoryPage({ params, searchParams }: NewCategoryPageProps) {
  const { locale } = await params;
  const { error } = await searchParams;
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:manage")) redirect(localePath(locale, "/login"));

  const t = await getTranslations({ locale, namespace: "Admin" });
  const categories = await listCategoryMatchCandidates();
  const parentOptions = categories
    .map((category) => ({ id: category.id, name: category.name }))
    .sort((left, right) => left.name.localeCompare(right.name));

  return (
    <AdminTemplate title={t("newCategory")} className="max-w-2xl">
      <CategoryForm
        locale={locale}
        action={createCategoryAction.bind(null, locale)}
        parentOptions={parentOptions}
        error={error}
      />
    </AdminTemplate>
  );
}
