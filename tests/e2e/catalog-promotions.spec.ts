import type { Page } from "@playwright/test";
import { eq, inArray } from "drizzle-orm";
import { test, expect } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import {
  categories,
  inventoryLevels,
  products,
  productVariants,
} from "../../src/infrastructure/db/schema";
import { waitForStreamedContent } from "./helpers/streaming";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// One isolated production app per worker. Neither the empty store nor the
// specific starter slugs are safe to simulate by altering the shared seeds.
test.use({ appScenario: "catalog" });
test.beforeEach(async ({ legalApp }) => {
  expect(await legalApp.database.select({ id: products.id }).from(products).limit(1)).toEqual([]);
});

const screens = process.env.THEME_PACKS?.includes("editorial-reference");
const slot = process.env.THEME_PACKS?.includes("atelier-sample");
const books = { slug: "books+more&art", name: "Libros y arte", title: "Tinta y papel" };
const apparel = { slug: "apparel", name: "Textiles", title: "Camisa de lino" };
const digital = { slug: "digital", name: "Archivos", title: "Mapas del norte" };
const blanks = ["", "  ", "\t", "\r\n", "\u00a0", "\u2002", "\ufeff", "\n \t\u00a0"];

async function visit(page: Page, path: string) {
  expect((await page.goto(path))?.status()).toBe(200);
  await waitForStreamedContent(page);
}

for (const [locale, messages] of [
  ["en", en],
  ["es-MX", es],
] as const) {
  const home = `/${locale}`;
  const catalog = `${home}/catalog`;
  const promotions = (page: Page, region: string) =>
    page.locator(`${region} a[href^="${catalog}?"]`);

  async function landing(page: Page) {
    await visit(page, home);
    if (screens) await expect(page.locator('[data-screen="landing"]')).toBeVisible();
    else if (slot) await expect(page.locator('[data-slot="hero"]')).toBeVisible();
    else await expect(page.getByRole("heading", { name: messages.Home.heroTitle })).toBeVisible();
    await expect(
      page
        .locator("footer")
        .getByRole("link", { name: messages.Navigation.footerLinks.allProducts, exact: true }),
    ).toHaveAttribute("href", catalog);
  }

  async function follow(page: Page, entries: (typeof books)[]) {
    for (const region of ["main", "footer"]) {
      for (const [index, entry] of entries.entries()) {
        await landing(page);
        const links = promotions(page, region);
        await expect(links).toHaveCount(entries.length);
        const link = links.nth(index);
        await expect(link).toContainText(entry.name);
        const url = `${catalog}?${new URLSearchParams({ category: entry.slug })}`;
        await expect(link).toHaveAttribute("href", url);
        await link.click();
        await page.waitForURL(url);
        await waitForStreamedContent(page);
        await expect(page.locator("main").getByText(entry.title, { exact: true })).toBeVisible();
        await expect(page.getByTestId("catalog-no-results")).toHaveCount(0);
        if (!screens) {
          await expect(page.locator("select[name=category]")).toHaveValue(entry.slug);
          await expect(page.locator("select[name=category] option:checked")).toHaveText(entry.name);
        }
      }
    }
  }

  test(`${locale}: empty and all-blank catalogs keep the catalog link without false promotions`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const [cat] = await db
      .insert(categories)
      .values({ name: "Test category", slug: `empty-${locale}` })
      .returning();
    const legacy = blanks.map((title, i) => ({
      slug: `legacy-${locale}-${i}`,
      title,
      categoryId: cat!.id,
    }));
    try {
      for (const populated of [false, true]) {
        if (populated) await db.insert(products).values(legacy);
        await landing(page);
        await expect(promotions(page, "main")).toHaveCount(0);
        await expect(promotions(page, "footer")).toHaveCount(0);
        const empty = page.getByTestId("featured-grid-empty");
        await expect(empty).toContainText(messages.Home.featuredEmptyTitle);
        await expect(empty).toContainText(messages.Home.featuredEmptyHint);
        await expect(empty).not.toContainText(
          /no products are published|no hay productos publicados|category below|categoría abajo/i,
        );
        const action = empty.getByRole("link", { name: messages.Home.featuredEmptyCta });
        await expect(action).toHaveAttribute("href", catalog);
        await action.click();
        await page.waitForURL(catalog);
        await waitForStreamedContent(page);
        if (screens)
          await expect(page.locator('[data-screen="catalog"]')).toContainText(
            `${populated ? 8 : 0} item(s)`,
          );
        else if (populated) await expect(page.getByTestId("catalog-range")).toContainText("8");
        else await expect(page.getByTestId("catalog-empty")).toBeVisible();
      }
    } finally {
      await db.delete(products).where(
        inArray(
          products.slug,
          legacy.map((row) => row.slug),
        ),
      );
      await db.delete(categories).where(eq(categories.id, cat!.id));
    }
  });

  test(`${locale}: follow books-only and matching category links through deactivation and deletion`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const ids: string[] = [];
    const categoryIds: string[] = [];
    async function seed(entry: typeof books) {
      const [cat] = await db
        .insert(categories)
        .values({ name: entry.name, slug: entry.slug })
        .returning();
      categoryIds.push(cat!.id);
      const [product] = await db
        .insert(products)
        .values({
          slug: `item-${categoryIds.length}`,
          title: entry.title,
          categoryId: cat!.id,
          productType: entry === digital ? "digital" : "physical",
        })
        .returning();
      ids.push(product!.id);
      await db
        .insert(productVariants)
        .values({ productId: product!.id, name: "Edition", sku: product!.slug, priceInCents: 975 });
      return cat!.id;
    }
    try {
      const bookId = await seed(books);
      const rows = await db
        .insert(products)
        .values(
          blanks.map((title, i) => ({
            categoryId: bookId,
            slug: `hidden-${i}`,
            title,
            createdAt: new Date("2099-01-01"),
          })),
        )
        .returning();
      ids.push(...rows.map((row) => row.id));
      await landing(page);
      await expect(page.locator("main").getByText(books.title, { exact: true })).toBeVisible();
      await expect(page.locator('main a[href*="/products/hidden-"]')).toHaveCount(0);
      await follow(page, [books]);
      await db.update(categories).set({ isActive: false }).where(eq(categories.id, bookId));
      const apparelId = await seed(apparel);
      const digitalId = await seed(digital);
      await follow(page, [digital, apparel]);
      // A referenced category is protected: reassign first, keeping the product visible.
      await db
        .update(products)
        .set({ categoryId: digitalId })
        .where(eq(products.categoryId, apparelId));
      await db.delete(categories).where(eq(categories.id, apparelId));
      await follow(page, [digital]);
      await visit(page, catalog);
      await expect(page.locator("main").getByText(books.title, { exact: true })).toBeVisible();
      await expect(page.locator("main").getByText(apparel.title, { exact: true })).toBeVisible();
      if (!screens)
        await expect(page.locator("select[name=category] option")).toHaveText([
          messages.Catalog.allCategories,
          digital.name,
        ]);
      // The outage-safe shell must not require a category query or advertise results on status.
      await visit(page, `${home}/status`);
      await expect(promotions(page, "footer")).toHaveCount(0);
    } finally {
      await db.delete(products).where(inArray(products.id, ids));
      await db.delete(categories).where(inArray(categories.id, categoryIds));
    }
  });

  test(`${locale}: home and footer reach a named result past a page of legacy blanks`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const [category] = await db
      .insert(categories)
      .values({
        slug: books.slug,
        name: "Books and art",
        translations: { "es-MX": { name: books.name } },
      })
      .returning();
    const categoryId = category!.id;
    try {
      const [book] = await db
        .insert(products)
        .values({
          slug: "book",
          title: books.title,
          categoryId,
          createdAt: new Date("2000-01-01"),
        })
        .returning();
      await db.insert(productVariants).values({
        productId: book!.id,
        name: "Edition",
        sku: "readable-book",
        priceInCents: 975,
      });
      // These are related to the promoted category, not just newer in the store.
      await db.insert(products).values(
        Array.from({ length: 24 }, (_, index) => ({
          slug: `legacy-${index}`,
          title: blanks[index % blanks.length]!,
          categoryId,
        })),
      );
      await follow(page, [{ ...books, name: locale === "es-MX" ? books.name : "Books and art" }]);
    } finally {
      await db.delete(products).where(eq(products.categoryId, categoryId));
      await db.delete(categories).where(eq(categories.id, categoryId));
    }
  });

  test(`${locale}: #275 display variant, real stock and display-only fallback`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const slug = `variant-order-${locale}`,
      title = `Catalogue ${locale}`;
    const detail = `${home}/products/${slug}`;
    const [product] = await db
      .insert(products)
      .values({ slug, title, categoryId: await fixtureCategoryId(db) })
      .returning();
    const amount = (cents: number) =>
      new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(cents / 100);
    const inStock = (n: number) => messages.Catalog.inStock.replace("{count}", String(n));
    const main = page.locator("main").first();
    const box = page.locator('[data-surface="pdp-buy-box"]');
    const buy = page.getByTestId("add-to-cart-button");
    const selected = box.locator('input[name="variantId"]');
    const graph = async () => {
      const scripts = page.locator("#pdp-product-json-ld");
      await expect(scripts).toHaveCount(1);
      return JSON.parse((await scripts.textContent())!)["@graph"].find(
        (n: Record<string, string>) => n["@type"] === "Product",
      );
    };
    try {
      const variants = await db
        .insert(productVariants)
        .values([
          {
            productId: product!.id,
            sku: "Retired-SKU",
            name: "Retired",
            currency: "USD",
            priceInCents: 111,
            compareAtPriceInCents: 399,
            isActive: false,
            createdAt: new Date("2025-01-01"),
          },
          {
            productId: product!.id,
            sku: "Current-SKU",
            name: "Current",
            currency: "USD",
            priceInCents: 222,
            compareAtPriceInCents: 333,
            isActive: true,
            createdAt: new Date("2025-01-02"),
          },
          {
            productId: product!.id,
            sku: "Waiting-SKU",
            name: "Waiting",
            currency: "USD",
            priceInCents: 444,
            isActive: true,
            createdAt: new Date("2025-01-03"),
          },
        ])
        .returning();
      const current = variants.find((row) => row.name === "Current")!;
      await db.insert(inventoryLevels).values(
        variants.map((v) => {
          const stock = v.name === "Retired" ? 1 : v.name === "Current" ? 6 : 0;
          return { variantId: v.id, availableStock: stock, totalStock: stock };
        }),
      );
      async function cards(active: boolean) {
        for (const path of [home, catalog]) {
          await visit(page, path);
          await expect(main.getByText(title, { exact: true })).toBeVisible();
          await expect(main).toContainText(amount(active ? 222 : 111));
          await expect(main).not.toContainText(amount(active ? 111 : 222));
          await expect(main).not.toContainText(inStock(1));
          if (!screens && !(slot && path === catalog)) {
            const link = main.locator(`a[href="${detail}"]`);
            await expect(link).toContainText(active ? inStock(6) : messages.Catalog.unavailable);
            if (!active) await expect(link.getByTestId("sale-badge")).toHaveCount(0);
            await link.click();
            await page.waitForURL(detail);
            await waitForStreamedContent(page);
            await expect(box).toContainText(active ? "Current-SKU" : "Retired-SKU");
            if (active) {
              await expect(main).toContainText(inStock(6));
              await expect(buy).toBeEnabled();
            } else await expect(buy).toBeDisabled();
          } else {
            // The sample slot and editorial screen display a price but
            // intentionally make no card-level inventory claim.
            await expect(main).not.toContainText(inStock(6));
          }
        }
        await visit(page, `${catalog}?inStock=1`);
        await expect(main.getByText(title, { exact: true })).toHaveCount(active ? 1 : 0);
      }
      await cards(true);
      await visit(page, detail);
      const consent = page.getByTestId("cookie-accept-all");
      if (await consent.isVisible()) await consent.click();
      await expect(selected).toHaveValue(current.id);
      await expect(box).toContainText("Current-SKU");
      await expect(box.getByRole("button", { name: /Current/ })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(box.getByRole("button", { name: /Retired/ })).toBeDisabled();
      await expect(box.getByTestId("sale-badge")).toBeVisible();
      await expect(main).toContainText(inStock(6));
      await expect(page.locator("#pdp-quantity")).toHaveAttribute("max", "6");
      await expect(buy).toBeEnabled();
      expect(await graph()).toMatchObject({
        sku: "Current-SKU",
        offers: [
          { price: 2.22, priceCurrency: "USD", availability: "https://schema.org/InStock" },
          { price: 4.44, priceCurrency: "USD", availability: "https://schema.org/OutOfStock" },
        ],
      });
      await box.getByRole("button", { name: /Waiting/ }).click();
      await expect(buy).toBeDisabled();
      await expect(main).toContainText(messages.Catalog.outOfStock);
      await page.reload();
      await waitForStreamedContent(page);
      await expect(selected).toHaveValue(current.id);
      await expect(buy).toBeEnabled();

      // Real slot lookups should follow the selected active ID, not the
      // inactive oldest or an earlier selection. No booking is submitted.
      await db.update(products).set({ productType: "booking" }).where(eq(products.id, product!.id));
      const lookup = () =>
        page.waitForRequest(
          (req) =>
            req.method() === "POST" &&
            Boolean(req.headers()["next-action"]) &&
            new URL(req.url()).pathname === detail,
        );
      const firstLookup = lookup();
      await page.reload();
      await waitForStreamedContent(page);
      await expect(page.locator('[data-surface="pdp-booking"]')).toHaveCount(1);
      expect((await firstLookup).postData()).toContain(current.id);
      const changedLookup = lookup();
      await box.getByRole("button", { name: /Waiting/ }).click();
      const waiting = variants.find((v) => v.name === "Waiting")!;
      expect((await changedLookup).postData()).toContain(waiting.id);
      await expect(selected).toHaveValue(waiting.id);

      await db
        .update(productVariants)
        .set({ isActive: false })
        .where(eq(productVariants.productId, product!.id));
      await cards(false);
      await visit(page, detail);
      await expect(box).toContainText("Retired-SKU");
      await expect(box).toContainText(amount(111));
      await expect(box.getByRole("status")).toContainText(messages.pdp.unavailableHint);
      await expect(box.locator("button[aria-pressed]")).toHaveCount(3);
      await expect(box.locator("button[aria-pressed]:enabled")).toHaveCount(0);
      await expect(box.locator("button[aria-pressed=true]")).toHaveCount(0);
      await expect(box.locator('input[name="variantId"][value]:not([value=""])')).toHaveCount(0);
      await expect(page.getByTestId("sale-badge")).toHaveCount(0);
      await expect(buy).toBeDisabled();
      await expect(buy).toHaveText(messages.Catalog.unavailable);
      await expect(main).not.toContainText(inStock(1));
      await expect(page.locator('[data-surface="pdp-booking"]')).toHaveCount(0);
      expect(await graph()).not.toHaveProperty("offers");
    } finally {
      await db.delete(products).where(eq(products.id, product!.id));
    }
  });
}
