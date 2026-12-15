import { randomUUID } from "node:crypto";
import type { Locator } from "@playwright/test";
import { expect, test } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { products, productVariants, inventoryLevels } from "../../src/infrastructure/db/schema";
import { waitForStreamedContent } from "./helpers/streaming";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// Always in the featured window; never displace a shared test's products.
test.use({ appScenario: "media" });

// The default slots still use initials (image sourcing/rendering is ISS-191).
// Exercise the same shipped frame first unchanged, then with a decoded portrait
// in place of ONLY the initial. No fixture geometry, badge or CSS is injected.
async function withImage(frame: Locator) {
  await frame.evaluate(async (node) => {
    const initial = Array.from(node.childNodes).find(
      (child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim(),
    );
    if (!initial) throw new Error("Expected a fallback initial");
    const image = new Image();
    image.alt = "Portrait fixture";
    image.src =
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1200"><rect width="600" height="1200" fill="teal"/></svg>',
      );
    await image.decode();
    initial.replaceWith(image);
  });
  const image = frame.getByRole("img");
  await expect(image).toBeVisible();
  await expect(image).toHaveCSS("object-fit", "cover");
  const filled = await image.evaluate((img) => {
    const box = img.parentElement!;
    return img.clientHeight === box.clientHeight && img.clientWidth === box.clientWidth;
  });
  expect(filled).toBe(true);
}

async function measure(frame: Locator, label: string) {
  const { width, height, ratio } = await frame.evaluate((node) => {
    const { width, height } = node.getBoundingClientRect();
    return { width, height, ratio: getComputedStyle(node).aspectRatio };
  });
  const state = `${label} ${width}×${height} (${ratio})`;
  expect.soft(ratio, state).toBe("4 / 3");
  expect.soft(Math.abs(height - width * 0.75), state).toBeLessThan(1);
}

async function badgeInside(container: Locator, badge: Locator, label: string) {
  await expect(badge).toBeVisible();
  const outer = (await container.boundingBox())!;
  const inner = (await badge.boundingBox())!;
  const left = inner.x - outer.x;
  const top = inner.y - outer.y;
  expect.soft(left, label).toBeGreaterThanOrEqual(0);
  expect.soft(top, label).toBeGreaterThanOrEqual(0);
  expect.soft(left + inner.width, label).toBeLessThanOrEqual(outer.width);
  expect.soft(top + inner.height, label).toBeLessThanOrEqual(outer.height);
}

for (const [width, locale, messages] of [
  [375, "es-MX", es.Catalog],
  [1440, "en", en.Catalog],
] as const) {
  test(`${width}px: 4:3 product media and unclipped badges with initials and images`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    await page.setViewportSize({ width, height: 900 });
    const home = `/${locale}`;
    const fixtures = [6, 0].map((stock) => ({
      id: randomUUID(),
      variantId: randomUUID(),
      slug: `frame-${randomUUID()}`,
      stock,
      text: stock ? messages.inStock.replace("{count}", String(stock)) : messages.outOfStock,
    }));
    const categoryId = await fixtureCategoryId(db);
    for (const { id, variantId, slug, stock } of fixtures) {
      await db.insert(products).values({ id, slug, title: `Frame ${stock}`, categoryId });
      await db.insert(productVariants).values({
        id: variantId,
        productId: id,
        name: "Print",
        sku: slug,
        priceInCents: 1000,
        compareAtPriceInCents: 1600,
      });
      await db
        .insert(inventoryLevels)
        .values({ variantId, totalStock: stock, availableStock: stock });
    }
    for (const path of [home, `${home}/catalog`]) {
      await page.goto(path);
      await waitForStreamedContent(page);
      for (const { slug, text } of fixtures) {
        const card = page.locator(`main a[href="${home}/products/${slug}"]`);
        const frame = card.locator('[class*="aspect-"]');
        await expect(frame).toBeVisible();
        for (const media of ["initial", "portrait"]) {
          if (media === "portrait") await withImage(frame);
          const label = `${path} ${text} ${media}`;
          await measure(frame, label);
          await badgeInside(card, card.getByText(text, { exact: true }), label);
          if (path.endsWith("/catalog"))
            await badgeInside(card, card.getByTestId("sale-badge"), label);
        }
      }
    }
    for (const { slug, text } of fixtures) {
      await page.goto(`${home}/products/${slug}`);
      await waitForStreamedContent(page);
      const frame = page
        .getByRole("region", { name: messages.mediaGalleryLabel })
        .locator('[class*="aspect-"]');
      await expect(frame).toBeVisible();
      for (const media of ["initial", "portrait"]) {
        if (media === "portrait") await withImage(frame);
        const label = `PDP ${text} ${media}`;
        await measure(frame, label);
        await badgeInside(frame, frame.getByText(text, { exact: true }), label);
      }
    }
  });
}
