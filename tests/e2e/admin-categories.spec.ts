import { test, expect, type Page } from "@playwright/test";
import postgres from "postgres";
import { randomUUID } from "node:crypto";
import { SEEDED_ADMIN_EMAIL, SEEDED_ADMIN_PASSWORD } from "./helpers/accounts";

const DB_URL = process.env.DATABASE_URL ?? "postgres://commerce:commerce@localhost:5433/commerce";

async function login(page: Page): Promise<void> {
  await page.goto("/en/login", { waitUntil: "load" });
  await page.fill('input[name="email"]', SEEDED_ADMIN_EMAIL);
  await page.fill('input[name="password"]', SEEDED_ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.endsWith("/login"), { timeout: 30000 });
}

test.describe("admin category management", () => {
  test("creates, edits, searches, and deactivates an empty category", async ({ page }) => {
    const suffix = randomUUID().slice(0, 8);
    const slug = `e2e-category-${suffix}`;
    const sql = postgres(DB_URL, { max: 1, prepare: false, connect_timeout: 10 });
    try {
      await login(page);
      await page.goto("/en/admin/categories", { waitUntil: "load" });
      await page.getByRole("link", { name: /New category/ }).click();
      await page.locator('[name="name"]').fill(`E2E Category ${suffix}`);
      await page.locator('[name="nameEs"]').fill(`Categoría ${suffix}`);
      await page.locator('[name="slug"]').fill(slug);
      await page.getByRole("button", { name: "Create category" }).click();
      await page.waitForURL(/\/admin\/categories\/[^/]+\/edit\?success=created/);
      await expect(page.getByText("Category created.")).toBeVisible();

      await page.locator('[name="name"]').fill(`E2E Category updated ${suffix}`);
      await page.getByRole("button", { name: "Save category" }).click();
      await page.waitForURL(/success=saved/);
      await expect(page.getByText("Category saved.")).toBeVisible();

      await page.goto(`/en/admin/categories?q=${suffix}`, { waitUntil: "load" });
      await expect(page.getByText(`E2E Category updated ${suffix}`)).toBeVisible();

      await page.goto(`/en/admin/categories?q=${suffix}`, { waitUntil: "load" });
      await page.getByRole("link", { name: "Edit" }).first().click();
      await page.getByRole("button", { name: "Deactivate" }).click();
      await expect(page.getByText("Category deactivated.")).toBeVisible();
    } finally {
      await sql`delete from categories where slug = ${slug}`;
      await sql.end({ timeout: 2 });
    }
  });

  test("refuses to deactivate a category that still has products", async ({ page }) => {
    const suffix = randomUUID().slice(0, 8);
    const slug = `e2e-in-use-${suffix}`;
    const sql = postgres(DB_URL, { max: 1, prepare: false, connect_timeout: 10 });
    let categoryId = "";
    try {
      const [category] = await sql`
        insert into categories (name, slug)
        values (${`E2E In Use ${suffix}`}, ${slug})
        returning id`;
      categoryId = category!.id;
      await sql`
        insert into products (title, slug, category_id)
        values (${`E2E In Use Product ${suffix}`}, ${`e2e-in-use-product-${suffix}`}, ${categoryId})`;

      await login(page);
      await page.goto(`/en/admin/categories/${categoryId}/edit`, { waitUntil: "load" });
      await page.getByRole("button", { name: "Deactivate" }).click();
      await expect(
        page.getByText("This category still has products. Reassign them before deactivating it."),
      ).toBeVisible();
    } finally {
      await sql`delete from products where slug = ${`e2e-in-use-product-${suffix}`}`;
      if (categoryId) await sql`delete from categories where id = ${categoryId}`;
      await sql.end({ timeout: 2 });
    }
  });
});
