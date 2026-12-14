import { z } from "zod";
import { ApiError, handleApi, json, parseJsonBody } from "../../_lib/http";
import { requireApiUser, requireCapability } from "../../_lib/auth";
import {
  CategoryInputSchema,
  CategoryParentCycleError,
  CategorySlugTakenError,
  createCategory,
  listCategories,
} from "@/modules/catalog/categories";

const ListQuerySchema = z.object({
  q: z.string().trim().max(255).optional(),
  active: z.enum(["0", "1"]).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

export const GET = handleApi(async (request) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");

  const url = new URL(request.url);
  const query = ListQuerySchema.parse(Object.fromEntries(url.searchParams));
  const { rows, hasMore } = await listCategories({
    q: query.q,
    active: query.active === "1" ? true : query.active === "0" ? false : undefined,
    page: query.page,
    pageSize: query.pageSize,
  });

  return json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      translations: row.translations,
      parentId: row.parentId,
      isActive: row.isActive,
      sortOrder: row.sortOrder,
      productCount: row.productCount ?? 0,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })),
    meta: {
      count: rows.length,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 25,
      hasMore,
    },
  });
});

export const POST = handleApi(async (request) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");

  const input = await parseJsonBody(request, CategoryInputSchema);
  try {
    const created = await createCategory(input, user.id);
    return json({ data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof CategorySlugTakenError) {
      throw new ApiError(409, "category_slug_taken", error.message, undefined, {
        slug: error.slug,
      });
    }
    if (error instanceof CategoryParentCycleError) {
      throw new ApiError(422, "category_parent_cycle", error.message);
    }
    throw error;
  }
});
