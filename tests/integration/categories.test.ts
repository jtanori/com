import { beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "../../src/infrastructure/db/client";
import { adminAuditLog, categories, products, users } from "../../src/infrastructure/db/schema";
import {
  CategoryInUseError,
  categoryName,
  createCategory,
  listCategories,
  setCategoryActive,
  updateCategory,
} from "../../src/modules/catalog/categories";
import { catalogService } from "../../src/modules/catalog/service";
import { DomainError } from "../../src/infrastructure/errors/domain-error";

let actorId = "";
const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

beforeAll(async () => {
  const [actor] = await db
    .insert(users)
    .values({
      email: `category-admin-${suffix}@example.test`,
      passwordHash: "not-used",
      role: "admin",
    })
    .returning({ id: users.id });
  actorId = actor!.id;
});

describe("Integration: category CRUD and required product category", () => {
  it("creates, searches, localizes, audits, and deactivates a category", async () => {
    const slug = `cat-${suffix}`;
    const created = await createCategory(
      {
        name: "Seasonal Apparel",
        slug,
        description: "Limited seasonal pieces",
        translations: { "es-MX": { name: "Ropa de temporada" } },
        isActive: true,
        sortOrder: 5,
      },
      actorId,
    );

    expect(created.searchTokens).toEqual(
      expect.arrayContaining(["seasonal", "apparel", "ropa", "temporada"]),
    );
    expect(categoryName(created, "es-MX")).toBe("Ropa de temporada");

    const found = await listCategories({ q: "temporada" });
    expect(found.rows.some((row) => row.id === created.id)).toBe(true);

    const updated = await updateCategory(
      created.id,
      {
        name: "Seasonal Apparel",
        slug,
        description: "Updated",
        translations: { "es-MX": { name: "Ropa de estación" } },
        isActive: true,
        sortOrder: 6,
      },
      actorId,
    );
    expect(categoryName(updated, "es-MX")).toBe("Ropa de estación");

    const audits = await db
      .select({ action: adminAuditLog.action })
      .from(adminAuditLog)
      .where(and(eq(adminAuditLog.entityType, "category"), eq(adminAuditLog.entityId, created.id)));
    expect(audits.map((row) => row.action)).toEqual(
      expect.arrayContaining(["category.create", "category.update"]),
    );

    await setCategoryActive(created.id, false, actorId);
    await expect(
      catalogService.createProduct({
        title: "Inactive category product",
        slug: `inactive-category-${suffix}`,
        categoryId: created.id,
        variants: [
          {
            name: "Default",
            sku: `INACTIVE-CAT-${suffix}`,
            priceInCents: 1000,
            currency: "USD",
            initialStock: 0,
          },
        ],
      }),
    ).rejects.toMatchObject({ code: "invalid_category" });

    await db.delete(categories).where(eq(categories.id, created.id));
  });

  it("rejects a missing category before writing a product", async () => {
    await expect(
      catalogService.createProduct({
        title: "No category product",
        slug: `no-category-${suffix}`,
        categoryId: "00000000-0000-4000-8000-000000000000",
        variants: [
          {
            name: "Default",
            sku: `NO-CAT-${suffix}`,
            priceInCents: 1000,
            currency: "USD",
            initialStock: 0,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it("refuses to assign an inactive category", async () => {
    const [inactive] = await db
      .insert(categories)
      .values({
        name: `Inactive ${suffix}`,
        slug: `inactive-${suffix}`,
        isActive: false,
        searchTokens: ["inactive"],
      })
      .returning({ id: categories.id });

    await expect(
      catalogService.createProduct({
        title: "Inactive category direct",
        slug: `inactive-direct-${suffix}`,
        categoryId: inactive!.id,
        variants: [
          {
            name: "Default",
            sku: `INACTIVE-DIRECT-${suffix}`,
            priceInCents: 1000,
            currency: "USD",
            initialStock: 0,
          },
        ],
      }),
    ).rejects.toMatchObject({ code: "invalid_category" });

    await db.delete(categories).where(eq(categories.id, inactive!.id));
  });

  it("refuses to deactivate a category that still has products", async () => {
    const slug = `in-use-${suffix}`;
    const created = await createCategory(
      { name: "In use", slug, translations: {}, isActive: true, sortOrder: 0 },
      actorId,
    );
    const product = await catalogService.createProduct({
      title: "Uses category",
      slug: `uses-category-${suffix}`,
      categoryId: created.id,
      variants: [
        {
          name: "Default",
          sku: `USES-CAT-${suffix}`,
          priceInCents: 1000,
          currency: "USD",
          initialStock: 0,
        },
      ],
    });

    await expect(setCategoryActive(created.id, false, actorId)).rejects.toBeInstanceOf(
      CategoryInUseError,
    );
    await expect(
      updateCategory(
        created.id,
        {
          name: "In use",
          slug,
          translations: {},
          isActive: false,
          sortOrder: 0,
        },
        actorId,
      ),
    ).rejects.toBeInstanceOf(CategoryInUseError);

    await db.delete(products).where(eq(products.id, product.id));
    await expect(setCategoryActive(created.id, false, actorId)).resolves.toMatchObject({
      isActive: false,
    });
    await db.delete(categories).where(eq(categories.id, created.id));
  });
});
