import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { categories, products, users } from "@/infrastructure/db/schema";
import { POST as loginPOST } from "@/app/api/v1/auth/login/route";
import { GET as categoriesGET, POST as categoriesPOST } from "@/app/api/v1/admin/categories/route";
import {
  DELETE as categoryDELETE,
  GET as categoryGET,
  PATCH as categoryPATCH,
} from "@/app/api/v1/admin/categories/[id]/route";
import { registerCustomerAccount } from "@/modules/identity/auth-session";
import { registerUser } from "@/modules/identity/service";
import { catalogService } from "@/modules/catalog/service";

const BASE = "http://localhost:3000";
const emptyContext = { params: Promise.resolve({}) };
const TEST_PASS = ["Category", "Api", "Pass", "123", "!"].join("");
const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

let adminId = "";
let adminToken = "";
let customerToken = "";
let customerId = "";
let categoryId = "";
let inUseCategoryId = "";
let productId = "";

async function issueBearer(email: string, password: string): Promise<string> {
  const response = await loginPOST(
    new NextRequest(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
    emptyContext,
  );
  expect(response.status).toBe(200);
  const payload = (await response.json()) as { data: { token: string } };
  return payload.data.token;
}

beforeAll(async () => {
  const adminEmail = `category-api-admin-${suffix}@commerce.test`;
  const admin = await registerUser({ email: adminEmail, password: TEST_PASS, role: "admin" });
  adminId = admin.id;
  adminToken = await issueBearer(adminEmail, TEST_PASS);

  const customerEmail = `category-api-customer-${suffix}@commerce.test`;
  const customer = await registerCustomerAccount(customerEmail, TEST_PASS);
  customerId = customer.id;
  customerToken = await issueBearer(customerEmail, TEST_PASS);
});

afterAll(async () => {
  if (productId) await db.delete(products).where(eq(products.id, productId));
  const ids = [categoryId, inUseCategoryId].filter(Boolean);
  if (ids.length > 0) await db.delete(categories).where(inArray(categories.id, ids));
  const userIds = [adminId, customerId].filter(Boolean);
  if (userIds.length > 0) await db.delete(users).where(inArray(users.id, userIds));
});

describe("Integration: category admin API", () => {
  it("enforces catalog:manage on reads and writes", async () => {
    const list = await categoriesGET(
      new NextRequest(`${BASE}/api/v1/admin/categories`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      }),
      emptyContext,
    );
    expect(list.status).toBe(403);

    const create = await categoriesPOST(
      new NextRequest(`${BASE}/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${customerToken}` },
        body: JSON.stringify({ name: "Forbidden", slug: `forbidden-${suffix}` }),
      }),
      emptyContext,
    );
    expect(create.status).toBe(403);
  });

  it("creates, searches, updates, and deactivates a category", async () => {
    const slug = `api-category-${suffix}`;
    const create = await categoriesPOST(
      new NextRequest(`${BASE}/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          name: "API Category",
          slug,
          translations: { "es-MX": { name: "Categoría API" } },
        }),
      }),
      emptyContext,
    );
    expect(create.status).toBe(201);
    const created = ((await create.json()) as { data: { id: string } }).data;
    categoryId = created.id;

    const list = await categoriesGET(
      new NextRequest(`${BASE}/api/v1/admin/categories?q=${slug}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
      emptyContext,
    );
    expect(list.status).toBe(200);
    const listed = ((await list.json()) as { data: Array<{ id: string }> }).data;
    expect(listed.map((row) => row.id)).toContain(categoryId);

    const get = await categoryGET(
      new NextRequest(`${BASE}/api/v1/admin/categories/${categoryId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
      { params: Promise.resolve({ id: categoryId }) },
    );
    expect(get.status).toBe(200);

    const patch = await categoryPATCH(
      new NextRequest(`${BASE}/api/v1/admin/categories/${categoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ name: "API Category updated", slug }),
      }),
      { params: Promise.resolve({ id: categoryId }) },
    );
    expect(patch.status).toBe(200);

    const duplicate = await categoriesPOST(
      new NextRequest(`${BASE}/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ name: "Duplicate", slug }),
      }),
      emptyContext,
    );
    expect(duplicate.status).toBe(409);

    const deactivate = await categoryDELETE(
      new NextRequest(`${BASE}/api/v1/admin/categories/${categoryId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
      { params: Promise.resolve({ id: categoryId }) },
    );
    expect(deactivate.status).toBe(200);
    expect(((await deactivate.json()) as { data: { isActive: boolean } }).data.isActive).toBe(
      false,
    );
  });

  it("refuses to deactivate a category that still has products", async () => {
    const slug = `api-in-use-${suffix}`;
    const create = await categoriesPOST(
      new NextRequest(`${BASE}/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ name: "API In Use", slug }),
      }),
      emptyContext,
    );
    inUseCategoryId = ((await create.json()) as { data: { id: string } }).data.id;

    const product = await catalogService.createProduct({
      title: "API in-use product",
      slug: `api-in-use-product-${suffix}`,
      categoryId: inUseCategoryId,
      variants: [
        {
          name: "Default",
          sku: `API-IN-USE-${suffix}`,
          priceInCents: 1000,
          currency: "USD",
          initialStock: 0,
        },
      ],
    });
    productId = product.id;

    const deactivate = await categoryDELETE(
      new NextRequest(`${BASE}/api/v1/admin/categories/${inUseCategoryId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
      { params: Promise.resolve({ id: inUseCategoryId }) },
    );
    expect(deactivate.status).toBe(409);
    expect(((await deactivate.json()) as { error: { code: string } }).error.code).toBe(
      "category_in_use",
    );
  });
});
