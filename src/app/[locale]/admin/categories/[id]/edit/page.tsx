import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import {
  getCategory,
  listCategoryMatchCandidates,
  type CategoryLike,
} from "@/modules/catalog/categories";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { Button } from "@/components/ui/button";
import { setCategoryActiveAction, updateCategoryAction } from "@/app/actions/admin-categories";
import { CategoryForm } from "../../category-form";

export const dynamic = "force-dynamic";

interface EditCategoryPageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ error?: string; success?: string }>;
}

function descendantIds(categories: readonly CategoryLike[], rootId: string): Set<string> {
  const children = new Map<string, string[]>();
  for (const category of categories) {
    const parent = category.parentId;
    if (!parent) continue;
    const list = children.get(parent) ?? [];
    list.push(category.id);
    children.set(parent, list);
  }
  const result = new Set<string>([rootId]);
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const child of children.get(current) ?? []) {
      if (result.has(child)) continue;
      result.add(child);
      queue.push(child);
    }
  }
  return result;
}

export default async function EditCategoryPage({ params, searchParams }: EditCategoryPageProps) {
  const { locale, id } = await params;
  const { error, success } = await searchParams;
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:manage")) redirect(`/${locale}/login`);

  const category = await getCategory(id);
  if (!category) notFound();

  const t = await getTranslations({ locale, namespace: "Admin" });
  const all = await listCategoryMatchCandidates();
  const excluded = descendantIds(all, id);
  const parentOptions = all
    .filter((candidate) => !excluded.has(candidate.id))
    .map((candidate) => ({ id: candidate.id, name: candidate.name }))
    .sort((left, right) => left.name.localeCompare(right.name));

  return (
    <AdminTemplate
      title={t("editCategory")}
      className="max-w-2xl"
      actions={
        <form action={setCategoryActiveAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="categoryId" value={category.id} />
          <input type="hidden" name="isActive" value={category.isActive ? "false" : "true"} />
          <Button type="submit" variant={category.isActive ? "outline" : "primary"} size="sm">
            {category.isActive ? t("deactivateCategory") : t("reactivateCategory")}
          </Button>
        </form>
      }
    >
      <CategoryForm
        locale={locale}
        action={updateCategoryAction}
        initial={category}
        parentOptions={parentOptions}
        error={error}
        success={success}
      />
    </AdminTemplate>
  );
}
