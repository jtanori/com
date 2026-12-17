import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { POST } from "@/app/api/v1/admin/products/route";
import { GET as adminDetail, PATCH } from "@/app/api/v1/admin/products/[id]/route";
import { GET as publicList } from "@/app/api/v1/catalog/products/route";
import { GET as publicDetail } from "@/app/api/v1/catalog/products/[slug]/route";
import { db } from "@/infrastructure/db/client";
import { adminAuditLog, categories, products, users } from "@/infrastructure/db/schema";
import { commitCatalogImport, previewCatalogImport } from "@/modules/catalog/import/service";
import { catalogService } from "@/modules/catalog/service";
import { createSessionToken } from "@/modules/identity/service";
import { freshImportReceipt } from "../helpers/catalog-fixtures";
import { testCategoryId } from "./helpers/catalog-fixtures";

const invalid = ["", "    ", "\t", "\r\n", "\u00a0", " \n\t\u00a0\ufeff", "á".repeat(256)];
const name = "Árbol  de  紙";
const padded = `\u00a0\t${name} \n`;
const slug = `titles-${randomUUID()}`;
const other = `${slug}-other`;
let categoryId: string;
const input = (slug: string, title: string) => ({
  categoryId,
  slug,
  title,
  variants: [{ name: "One", sku: slug, priceInCents: 500, initialStock: 3 }],
});
let actorId: string;
let token: string;
const snapshot = () =>
  db.query.products.findMany({
    where: inArray(products.slug, [slug, other]),
    with: { variants: { with: { inventoryLevel: true } } },
  });

beforeAll(async () => {
  categoryId = await testCategoryId();
  const [user] = await db
    .insert(users)
    .values({ role: "admin", email: `${slug}@example.test` })
    .returning();
  actorId = user!.id;
  token = await createSessionToken(actorId);
});
afterEach(async () => {
  await db.delete(products).where(inArray(products.slug, [slug, other]));
});
afterAll(async () => {
  if (!actorId) return;
  await db.delete(adminAuditLog).where(eq(adminAuditLog.actorUserId, actorId));
  await db.delete(users).where(eq(users.id, actorId));
});

describe("#275 HIGH-08 shared title writes", () => {
  it("trims both service inputs before measuring length and rejects blanks without touching stock", async () => {
    const limit = "📚".repeat(255);
    const original = await catalogService.createProduct(input(slug, `  ${limit}\t`));
    expect(original.title).toBe(limit);
    const before = await snapshot();
    const variant = before[0]!.variants[0]!;
    const edit = {
      ...input(slug, padded),
      variants: [{ id: variant.id, sku: slug, name: "One", priceInCents: 900 }],
    };
    for (const title of invalid) {
      await expect(catalogService.createProduct(input(other, title))).rejects.toBeInstanceOf(
        ZodError,
      );
      await expect(
        catalogService.updateProduct(original.id, { ...edit, title }),
      ).rejects.toBeInstanceOf(ZodError);
      expect(await snapshot()).toEqual(before);
    }
    await catalogService.updateProduct(original.id, edit);
    expect(await snapshot()).toMatchObject([{ title: name, variants: [{ priceInCents: 900 }] }]);
  });

  it.each(["POST", "PATCH"])(
    "admin %s rejects a blank title with 400 and stores trimmed Unicode",
    async (method) => {
      const edit = method === "PATCH";
      if (edit) await catalogService.createProduct(input(slug, "Original"));
      const before = await snapshot();
      const id = before[0]?.id;
      const send = (title: string, category: string | null = categoryId) => {
        const body = { ...input(slug, title), categoryId: category };
        const request = new NextRequest(
          `http://localhost:3000/api/v1/admin/products${id ? `/${id}` : ""}`,
          {
            method,
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify(
              id
                ? {
                    ...body,
                    description: "Edited",
                    variants: [
                      { ...body.variants[0], id: before[0]!.variants[0]!.id, priceInCents: 600 },
                    ],
                  }
                : body,
            ),
          },
        );
        return id
          ? PATCH(request, { params: Promise.resolve({ id }) })
          : POST(request, { params: Promise.resolve({}) });
      };
      for (const title of invalid) {
        const response = await send(title);
        expect(response.status, JSON.stringify(title)).toBe(400);
        expect(await response.json()).toMatchObject({
          error: {
            code: "validation_error",
            details: { fields: ["title"], issues: [{ path: "title", code: expect.any(String) }] },
          },
        });
        expect(await snapshot()).toEqual(before);
      }
      expect((await send(padded, null)).status).toBe(400);
      const missing = await send(padded, randomUUID());
      expect(missing.status).toBe(422);
      expect(await missing.json()).toMatchObject({ error: { code: "invalid_category" } });
      expect(await snapshot()).toEqual(before);
      const response = await send(padded);
      expect(response.status).toBe(edit ? 200 : 201);
      expect((await response.json()).data.title).toBe(name);
      expect(await snapshot()).toMatchObject([
        { title: name, variants: [{ priceInCents: edit ? 600 : 500 }] },
      ]);
    },
  );

  it.each(["json", "csv"])(
    "%s preview and commit reject the entire file, then trim both creates and updates",
    async (format) => {
      await catalogService.createProduct(input(slug, "Original"));
      const before = await snapshot();
      const run = async (existing: string, added: string) => {
        const text =
          format === "json"
            ? JSON.stringify([input(slug, existing), input(other, added)])
            : `slug,title,sku,variantName,priceInCents\n${slug},"${existing}",${slug},One,700\n${other},"${added}",${other},One,500`;
        const file = { text, filename: `titles.${format}`, defaultCategoryId: categoryId };
        const preview = await previewCatalogImport(file);
        const result = await commitCatalogImport({
          ...file,
          actorId,
          previewId: randomUUID(),
          expectedPlanHash: preview.planHash,
        });
        return { preview, result };
      };
      const audits = () =>
        db
          .select({ id: adminAuditLog.id })
          .from(adminAuditLog)
          .where(eq(adminAuditLog.actorUserId, actorId));
      const previous = await audits();
      for (const title of invalid) {
        for (const [existing, added] of [
          [title, padded],
          [padded, title],
        ] as const) {
          const { preview, result } = await run(existing, added);
          expect(preview.ok).toBe(false);
          expect(preview.issues.some((issue) => issue.field === "title")).toBe(true);
          expect(result.ok).toBe(false);
          expect(await snapshot()).toEqual(before);
        }
      }
      expect(await audits()).toEqual(previous);
      const { preview, result } = await run(padded, padded);
      expect(preview.ok).toBe(true);
      expect(preview.products.map((p) => p.title)).toEqual([name, name]);
      expect(freshImportReceipt(result)).toMatchObject({
        ok: true,
        createdProducts: 1,
        updatedProducts: 1,
        issues: [],
      });
      expect((await snapshot()).map((p) => p.title)).toEqual([name, name]);
    },
  );
});

it("#275 MED-04 keeps a named product but not its inactive category on public API cards", async () => {
  const categorySlug = randomUUID() + "📚".repeat(219);
  const [category] = await db
    .insert(categories)
    .values({ name: "Books", slug: categorySlug })
    .returning({ id: categories.id, slug: categories.slug, name: categories.name });
  const url = "http://localhost:3000/api/v1/catalog/products";
  const list = async (params: Record<string, string>) => {
    const response = await publicList(new NextRequest(`${url}?${new URLSearchParams(params)}`), {
      params: Promise.resolve({}),
    });
    expect(response.status).toBe(200);
    return (await response.json()).data;
  };
  try {
    const { id } = await catalogService.createProduct({
      ...input(slug, padded),
      categoryId: category!.id,
    });
    expect(await list({ category: categorySlug })).toMatchObject([{ id, title: name, category }]);
    await db.update(categories).set({ isActive: false }).where(eq(categories.id, category!.id));
    expect(await list({ category: categorySlug })).toEqual([]);
    expect(await list({ q: slug })).toMatchObject([{ id, title: name, category: null }]);
    const detail = await publicDetail(new NextRequest(`${url}/${slug}`), {
      params: Promise.resolve({ slug }),
    });
    expect((await detail.json()).data).toMatchObject({ id, title: name, category: null });
    const admin = await adminDetail(
      new NextRequest(`http://localhost:3000/api/v1/admin/products/${id}`, {
        headers: { authorization: `Bearer ${token}` },
      }),
      { params: Promise.resolve({ id }) },
    );
    expect((await admin.json()).data).toMatchObject({ id, title: name, category });
  } finally {
    await db.delete(products).where(eq(products.categoryId, category!.id));
    await db.delete(categories).where(eq(categories.id, category!.id));
  }
});
