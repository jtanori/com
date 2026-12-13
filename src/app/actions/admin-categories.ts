"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import {
  CategoryInputSchema,
  CategoryNotFoundError,
  CategoryParentCycleError,
  CategorySlugTakenError,
  createCategory,
  setCategoryActive,
  updateCategory,
} from "@/modules/catalog/categories";

function requireCatalogManager() {
  return getCurrentUser().then((user) => {
    if (!user || !can(user.role, "catalog:manage")) {
      throw new Error("Forbidden: catalog:manage required");
    }
    return user;
  });
}

function categoryInputFromForm(formData: FormData) {
  const nameEs = String(formData.get("nameEs") || "").trim();
  const descriptionEs = String(formData.get("descriptionEs") || "").trim();
  const parentId = String(formData.get("parentId") || "").trim();
  const sortOrder = Number(String(formData.get("sortOrder") || "0"));

  return CategoryInputSchema.safeParse({
    name: String(formData.get("name") || "").trim(),
    slug: String(formData.get("slug") || "").trim(),
    description: String(formData.get("description") || "").trim() || undefined,
    translations:
      nameEs || descriptionEs
        ? {
            "es-MX": {
              ...(nameEs ? { name: nameEs } : {}),
              ...(descriptionEs ? { description: descriptionEs } : {}),
            },
          }
        : {},
    parentId: parentId || null,
    isActive: formData.get("isActive") === "on",
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  });
}

export async function createCategoryAction(formData: FormData): Promise<void> {
  const user = await requireCatalogManager();
  const locale = String(formData.get("locale") || "en");
  const back = `/${locale}/admin/categories/new`;
  const parsed = categoryInputFromForm(formData);
  if (!parsed.success) redirect(`${back}?error=invalid_input`);

  let id: string;
  try {
    const category = await createCategory(parsed.data, user.id);
    id = category.id;
  } catch (error) {
    if (error instanceof CategorySlugTakenError) redirect(`${back}?error=slug_taken`);
    if (error instanceof CategoryParentCycleError) redirect(`${back}?error=parent_cycle`);
    if (error instanceof CategoryNotFoundError) redirect(`${back}?error=parent_missing`);
    redirect(`${back}?error=save_failed`);
  }

  revalidatePath("/[locale]/admin/categories", "page");
  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]", "layout");
  redirect(`/${locale}/admin/categories/${id}/edit?success=created`);
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  const user = await requireCatalogManager();
  const locale = String(formData.get("locale") || "en");
  const categoryId = String(formData.get("categoryId") || "");
  const back = `/${locale}/admin/categories/${categoryId}/edit`;
  if (!categoryId) redirect(`/${locale}/admin/categories?error=invalid_input`);

  const parsed = categoryInputFromForm(formData);
  if (!parsed.success) redirect(`${back}?error=invalid_input`);

  try {
    await updateCategory(categoryId, parsed.data, user.id);
  } catch (error) {
    if (error instanceof CategorySlugTakenError) redirect(`${back}?error=slug_taken`);
    if (error instanceof CategoryParentCycleError) redirect(`${back}?error=parent_cycle`);
    if (error instanceof CategoryNotFoundError) redirect(`${back}?error=not_found`);
    redirect(`${back}?error=save_failed`);
  }

  revalidatePath("/[locale]/admin/categories", "page");
  revalidatePath(back);
  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]", "layout");
  redirect(`${back}?success=saved`);
}

export async function setCategoryActiveAction(formData: FormData): Promise<void> {
  const user = await requireCatalogManager();
  const locale = String(formData.get("locale") || "en");
  const categoryId = String(formData.get("categoryId") || "");
  const isActive = formData.get("isActive") === "true";
  if (!categoryId) redirect(`/${locale}/admin/categories?error=invalid_input`);

  try {
    await setCategoryActive(categoryId, isActive, user.id);
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      redirect(`/${locale}/admin/categories?error=not_found`);
    }
    redirect(`/${locale}/admin/categories?error=save_failed`);
  }

  revalidatePath("/[locale]/admin/categories", "page");
  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]", "layout");
  redirect(`/${locale}/admin/categories?success=${isActive ? "activated" : "deactivated"}`);
}
