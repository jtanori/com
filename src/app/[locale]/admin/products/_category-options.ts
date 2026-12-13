import { categoryName, listCategoryChoices, type CategoryLike } from "@/modules/catalog/categories";

/**
 * Category choices for a product form. Active categories are assignable; a
 * legacy inactive current category is appended only so the operator can see it
 * and reassign. `noneAssignable` drives the shared prerequisite state.
 */
export async function loadProductCategoryOptions({
  locale,
  currentCategory,
  currentCategoryId,
  inactiveLabel,
}: {
  locale: string;
  currentCategory?: CategoryLike | null;
  currentCategoryId?: string | null;
  inactiveLabel: string;
}): Promise<{
  rows: Array<{ id: string; name: string }>;
  hasAny: boolean;
  noneAssignable: boolean;
}> {
  const { assignable, hasAny } = await listCategoryChoices();
  const rows = assignable.map((category) => ({
    id: category.id,
    name: categoryName(category, locale),
  }));

  if (currentCategory && !rows.some((row) => row.id === currentCategoryId)) {
    rows.push({
      id: currentCategory.id,
      name: `${categoryName(currentCategory, locale)} (${inactiveLabel})`,
    });
  }

  return { rows, hasAny, noneAssignable: assignable.length === 0 };
}
