import { test, expect } from "@playwright/test";
import postgres from "postgres";
import { randomUUID } from "node:crypto";
import { assertLocalTestDatabase } from "./helpers/db-target";
import { SEEDED_ADMIN_EMAIL, SEEDED_ADMIN_PASSWORD } from "./helpers/accounts";
import { waitForStreamedContent } from "./helpers/streaming";
import es from "../../messages/es-MX.json";

async function login(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/en/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"));
}

test("registration retains required fields and password validation", async ({ page }) => {
  await page.goto("/en/register");
  await expect(page.locator('[data-surface="auth"]')).toBeVisible();
  const email = page.locator('input[name="email"]');
  const password = page.locator('input[name="password"]');
  await expect(email).toHaveAttribute("required", "");
  await expect(password).toHaveAttribute("minlength", "8");
  await email.fill("test@example.com");
  await password.fill("short");
  await expect(password).toHaveJSProperty("validity.tooShort", true);
});

test("setup remains owner-only and renders its disclaimer", async ({ page }) => {
  await login(page, "owner@example.com", "OwnerPassword123!");
  await page.goto("/en/admin/setup");
  await expect(page.getByTestId("setup-wizard")).toBeVisible();
  await expect(page.getByTestId("setup-step-disclaimer")).toBeVisible();
  await page.context().clearCookies();
  await login(page, "admin@example.com", "AdminPassword123!");
  const response = await page.goto("/en/admin/setup");
  expect(response?.status()).toBe(404);
  await expect(page.getByTestId("setup-wizard")).toHaveCount(0);
});

test("admin creates a product with extended fields", async ({ page }) => {
  const sql = postgres(
    process.env.DATABASE_URL ?? "postgres://commerce:commerce@localhost:5433/commerce",
  );
  const suffix = randomUUID();
  const slug = `e2e-create-${suffix}`;
  try {
    await login(page, "admin@example.com", "AdminPassword123!");
    await page.goto("/en/admin/products/new");
    await page.locator('[name="productTitle"]').fill("Browser product");
    await page.locator('[name="productSlug"]').fill(slug);
    await page.locator('[name="productSku"]').fill(`E2E-${suffix}`);
    await page.locator('[name="productType"]').selectOption("digital");
    await page.locator('[name="categoryId"]').selectOption({ index: 1 });
    await page.locator('[name="productAttributes"]').fill('{"format":"pdf"}');
    await page.locator('[name="metadata"]').fill('{"featured":true}');
    await page.locator('[name="images"]').fill('[{"url":"https://example.com/e2e.jpg"}]');
    await page
      .locator('[name="options"]')
      .fill('[{"name":"Size","type":"select","values":[{"value":"Small"}]}]');
    await page
      .locator("form")
      .filter({ has: page.locator('[name="productTitle"]') })
      .locator('button[type="submit"]')
      .click();
    await page.waitForURL(/\/admin\/products\/[^/]+\/edit\?success=created/);
    const rows =
      await sql`select id, product_type, attributes, metadata from products where slug = ${slug}`;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      product_type: "digital",
      attributes: { format: "pdf" },
      metadata: { featured: true },
    });
    const images = await sql`select url from product_images where product_id = ${rows[0]!.id}`;
    const options =
      await sql`select name, type from product_options where product_id = ${rows[0]!.id}`;
    expect(images[0]?.url).toBe("https://example.com/e2e.jpg");
    expect(options[0]).toMatchObject({ name: "Size", type: "select" });
  } finally {
    await sql`delete from products where slug = ${slug}`;
    await sql.end();
  }
});

test("admin create and edit reject blank titles and store trimmed Unicode", async ({ page }) => {
  const sql = postgres(assertLocalTestDatabase("iss-202-forms.spec.ts"));
  const slug = `title-${randomUUID()}`;
  const saved = () =>
    sql`select p.title, p.updated_at, v.sku, v.price_in_cents, i.available_stock from products p left join product_variants v on p.id=v.product_id left join inventory_levels i on i.variant_id=v.id where p.slug=${slug}`;
  const title = "Árbol  de  紙";
  try {
    await login(page, SEEDED_ADMIN_EMAIL, SEEDED_ADMIN_PASSWORD);
    await page.goto("/es-MX/admin/products/new");
    await waitForStreamedContent(page);
    const create = async (value: string) => {
      await page.locator("#productTitle").fill(value);
      await expect(page.locator("#productTitle")).toHaveValue(value.replace(/\n/g, ""));
      await page.locator("#productSlug").fill(slug);
      await page.locator("#productSku").fill(slug);
      await page.locator("#categoryId").selectOption({ index: 1 });
      await page.locator("form:has(#productTitle) button[type=submit]").click();
    };
    const whitespace = ["   ", "\t", "\u00a0", " \t\u00a0 "];
    // Single-line inputs strip newlines and reject the resulting empty value
    // before submission. Exercise the server separately with nonempty blanks.
    for (const value of ["", "\n"]) {
      await create(value);
      await expect(page.locator("#productTitle:invalid")).toBeVisible();
      expect(await saved()).toHaveLength(0);
    }
    for (const value of whitespace) {
      await create(value);
      await page.waitForURL("**/new?error=invalid_input");
      await waitForStreamedContent(page);
      await expect(page.getByText(es.Admin.createInvalidInput, { exact: true })).toBeVisible();
      expect(await saved()).toHaveLength(0);
      await page.goto("/es-MX/admin/products/new");
      await waitForStreamedContent(page);
    }
    await create(`  ${title}\u00a0`);
    await page.waitForURL("**/edit?success=created");
    await waitForStreamedContent(page);
    const before = await saved();
    expect(before).toMatchObject([{ title, sku: slug, available_stock: 10 }]);
    const editUrl = page.url().split("?")[0]!;
    for (const value of ["", "\n", ...whitespace]) {
      // Pasting only a newline over a selection leaves the old value intact in Chromium.
      await page.locator("#title").clear();
      await page.locator("#title").fill(value);
      await expect(page.locator("#title")).toHaveValue(value.replace(/\n/g, ""));
      await page.getByTestId("save-product").click();
      if (!value || value === "\n") await expect(page.locator("#title:invalid")).toBeVisible();
      else await expect(page.getByTestId("product-save-error")).toBeVisible();
      expect(await saved()).toEqual(before);
      await page.goto(editUrl);
      await waitForStreamedContent(page);
    }
    await page.locator("#title").fill(`\u00a0${title} II  `);
    await page.getByTestId("save-product").click();
    await expect(page.getByTestId("product-saved")).toBeVisible();
    expect(await saved()).toMatchObject([{ title: `${title} II`, sku: slug, available_stock: 10 }]);
  } finally {
    await sql`delete from products where slug=${slug}`;
    await sql.end();
  }
});
