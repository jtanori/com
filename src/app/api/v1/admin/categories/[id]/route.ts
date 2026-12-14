import { ApiError, handleApi, json, readJson } from "../../../_lib/http";
import { requireApiUser, requireCapability } from "../../../_lib/auth";
import {
  CategoryInputSchema,
  CategoryInUseError,
  CategoryNotFoundError,
  CategoryParentCycleError,
  CategorySlugTakenError,
  getCategory,
  setCategoryActive,
  updateCategory,
} from "@/modules/catalog/categories";

export const GET = handleApi<{ id: string }>(async (request, context) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");
  const { id } = await context.params;

  const category = await getCategory(id);
  if (!category) throw new ApiError(404, "category_not_found", "Category not found");
  return json({ data: category });
});

export const PATCH = handleApi<{ id: string }>(async (request, context) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");
  const { id } = await context.params;

  const input = CategoryInputSchema.parse(await readJson(request));
  try {
    const updated = await updateCategory(id, input, user.id);
    return json({ data: updated });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      throw new ApiError(404, "category_not_found", error.message);
    }
    if (error instanceof CategorySlugTakenError) {
      throw new ApiError(409, "category_slug_taken", error.message, undefined, {
        slug: error.slug,
      });
    }
    if (error instanceof CategoryParentCycleError) {
      throw new ApiError(422, "category_parent_cycle", error.message);
    }
    if (error instanceof CategoryInUseError) {
      throw new ApiError(409, "category_in_use", error.message, undefined, {
        productCount: error.productCount,
      });
    }
    throw error;
  }
});

/** Categories are deactivated, never deleted: products reference them. */
export const DELETE = handleApi<{ id: string }>(async (request, context) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");
  const { id } = await context.params;

  try {
    const category = await setCategoryActive(id, false, user.id);
    return json({ data: category });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      throw new ApiError(404, "category_not_found", error.message);
    }
    if (error instanceof CategoryInUseError) {
      throw new ApiError(409, "category_in_use", error.message, undefined, {
        productCount: error.productCount,
      });
    }
    throw error;
  }
});
