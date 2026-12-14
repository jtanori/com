import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../src/infrastructure/db/client";
import {
  adminAuditLog,
  categories,
  inventoryLevels,
  productVariants,
  products,
  storeCurrencySettings,
  users,
} from "../../src/infrastructure/db/schema";
import {
  commitCatalogImport,
  previewCatalogImport,
} from "../../src/modules/catalog/import/service";
import type { ImportCommitOutcome } from "../../src/modules/catalog/import/outcome";
import { catalogService } from "../../src/modules/catalog/service";
import { inventoryService } from "../../src/modules/inventory/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";

let adminId: string;

beforeAll(async () => {
  const [admin] = await db.select().from(users).where(eq(users.email, "admin@commerce.local"));
  adminId = admin!.id;
  await testCategoryId("test-category");
});

function jsonCatalog(slug: string, sku: string) {
  return JSON.stringify([
    {
      slug,
      title: "Imported product",
      description: "Imported from a JSON file",
      category: "test-category",
      variants: [
        {
          sku,
          name: "Small",
          priceInCents: 4900,
          currency: "USD",
          initialStock: 7,
          options: { size: "S" },
        },
        {
          sku: `${sku}-M`,
          name: "Medium",
          priceInCents: 4900,
          currency: "USD",
          initialStock: 3,
        },
      ],
      images: [{ url: "https://example.com/shirt.png", altText: "Shirt", sortOrder: 1 }],
      options: [
        {
          name: "Size",
          type: "select",
          required: true,
          sortOrder: 1,
          values: [
            { value: "S", priceDeltaInCents: 0, sortOrder: 1 },
            { value: "M", priceDeltaInCents: 0, sortOrder: 2 },
          ],
        },
      ],
    },
  ]);
}

/**
 * The service returns typed outcomes (GH-308): `committed`, `invalid` (expected
 * row diagnostics) or `failed` (unexpected fault). These helpers keep every test
 * honest about which one it got instead of reaching into a flattened receipt.
 */
function receipt(outcome: ImportCommitOutcome) {
  if (!outcome.ok) {
    throw new Error(
      `Expected a committed receipt, got ${outcome.status}: ${
        outcome.status === "invalid" ? JSON.stringify(outcome.issues) : outcome.code
      }`,
    );
  }
  return outcome.result;
}

function rejectedIssues(outcome: ImportCommitOutcome) {
  if (outcome.ok || outcome.status !== "invalid") {
    throw new Error("Expected an invalid (diagnostic) outcome");
  }
  return outcome.issues;
}

function failedOutcome(outcome: ImportCommitOutcome) {
  if (outcome.ok || outcome.status !== "failed") {
    throw new Error("Expected a failed outcome");
  }
  return outcome;
}

describe("catalog import service (ISS-213)", () => {
  it("previews without writing catalog rows", async () => {
    const stamp = Date.now();
    const slug = `import-preview-${stamp}`;
    const sku = `IMP-PREVIEW-${stamp}`;
    const before = await db.select({ id: products.id }).from(products);
    const preview = await previewCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
    });
    const after = await db.select({ id: products.id }).from(products);

    expect(preview.ok).toBe(true);
    expect(preview.summary).toMatchObject({ products: 1, variants: 2, errors: 0 });
    expect(after).toHaveLength(before.length);
  });

  it("previews and commits an unchanged inactive legacy-currency variant", async () => {
    const storeCurrency = await requireStoreCurrency();
    const legacyCurrency = storeCurrency === "USD" ? "MXN" : "USD";
    const suffix = Date.now();
    const slug = `import-legacy-currency-${suffix}`;
    const sku = `IMP-LEGACY-CURRENCY-${suffix}`;
    const product = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Legacy import ${suffix}`,
      slug,
      variants: [
        {
          name: "Historical",
          sku,
          priceInCents: 1500,
          currency: storeCurrency,
          initialStock: 0,
        },
      ],
    });
    const [variant] = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.sku, sku));
    if (!variant) throw new Error("Expected the legacy import variant fixture");
    await db
      .update(productVariants)
      .set({ currency: legacyCurrency, isActive: false })
      .where(eq(productVariants.id, variant.id));

    const importText = (changes: Record<string, unknown> = {}) =>
      JSON.stringify([
        {
          slug,
          title: `Imported legacy ${suffix}`,
          category: "test-category",
          variants: [{ sku, name: "Historical", priceInCents: 1500, ...changes }],
        },
      ]);

    try {
      const text = importText();
      const preview = await previewCatalogImport({ text, filename: "catalog.json" });
      expect(preview.ok).toBe(true);
      expect(preview.issues).toEqual([]);

      const committed = await commitCatalogImport({
        text,
        filename: "catalog.json",
        actorId: adminId,
        previewId: `legacy-currency-${suffix}`,
        expectedPlanHash: preview.planHash,
      });
      expect(receipt(committed)).toMatchObject({
        ok: true,
        updatedProducts: 1,
        updatedVariants: 1,
      });
      const [preserved] = await db
        .select({
          currency: productVariants.currency,
          priceInCents: productVariants.priceInCents,
          isActive: productVariants.isActive,
        })
        .from(productVariants)
        .where(eq(productVariants.id, variant.id));
      expect(preserved).toEqual({ currency: legacyCurrency, priceInCents: 1500, isActive: false });

      for (const invalidChange of [
        { currency: storeCurrency },
        { priceInCents: 1501 },
        { isActive: true },
      ]) {
        const rejected = await previewCatalogImport({
          text: importText(invalidChange),
          filename: "catalog.json",
        });
        expect(rejected.ok).toBe(false);
        expect(rejected.issues).toEqual(
          expect.arrayContaining([expect.objectContaining({ code: "currency_mismatch" })]),
        );
      }
    } finally {
      await db.delete(products).where(eq(products.id, product.id));
    }
  });

  it("preserves the actionable currency issue when commit holds an unconfigured profile lock", async () => {
    const [profile] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!profile) throw new Error("Expected the migrated store currency profile");

    const suffix = Date.now();
    const slug = `import-unconfigured-${suffix}`;
    const sku = `IMP-UNCONFIGURED-${suffix}`;
    try {
      await db
        .update(storeCurrencySettings)
        .set({ currency: null, currencyLockedAt: null })
        .where(eq(storeCurrencySettings.id, 1));

      const result = await commitCatalogImport({
        text: jsonCatalog(slug, sku),
        filename: "catalog.json",
        actorId: adminId,
        previewId: `preview-unconfigured-${suffix}`,
      });

      expect(result.ok).toBe(false);
      expect(rejectedIssues(result)).toEqual(
        expect.arrayContaining([expect.objectContaining({ code: "currency_unconfigured" })]),
      );
      const inserted = await db.select().from(products).where(eq(products.slug, slug));
      expect(inserted).toHaveLength(0);
    } finally {
      await db
        .update(storeCurrencySettings)
        .set({ currency: profile.currency, currencyLockedAt: profile.currencyLockedAt })
        .where(eq(storeCurrencySettings.id, 1));
    }
  });

  it("commits products, variants, stock, and an audit row in one transaction", async () => {
    const stamp = Date.now();
    const slug = `import-commit-${stamp}`;
    const sku = `IMP-COMMIT-${stamp}`;

    const result = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-commit",
    });

    expect(receipt(result)).toMatchObject({ ok: true, createdProducts: 1, createdVariants: 2 });
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    expect(product).toBeTruthy();
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product!.id))
      .orderBy(productVariants.sku);
    expect(variants.map((variant) => variant.sku)).toEqual([sku, `${sku}-M`]);
    const small = variants.find((variant) => variant.sku === sku)!;
    const stock = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, small.id));
    expect(stock[0]?.availableStock).toBe(7);

    const audit = await db
      .select()
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.action, "catalog.import.commit"),
          eq(adminAuditLog.actorUserId, adminId),
        ),
      );
    expect(audit.length).toBeGreaterThan(0);

    // A lost response retry recovers the committed run from the audit row.
    const replay = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-commit",
    });
    expect(replay).toMatchObject({ ok: true, replayed: true });
    expect(receipt(replay)).toMatchObject({ ok: true, createdProducts: 1, createdVariants: 2 });
    const sameProduct = await db.select().from(products).where(eq(products.slug, slug));
    expect(sameProduct).toHaveLength(1);
  });

  it("serializes concurrent same-file commits and returns one replay", async () => {
    const stamp = Date.now();
    const slug = `import-concurrent-${stamp}`;
    const sku = `IMP-CONCURRENT-${stamp}`;
    const input = {
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-concurrent",
    };

    const [first, second] = await Promise.all([
      commitCatalogImport(input),
      commitCatalogImport(input),
    ]);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect([first, second].filter((result) => result.ok && result.replayed)).toHaveLength(1);
    const rows = await db.select().from(products).where(eq(products.slug, slug));
    expect(rows).toHaveLength(1);
  });

  it("updates an existing product on a repeated slug/SKU instead of creating a duplicate", async () => {
    const stamp = Date.now();
    const slug = `import-duplicate-${stamp}`;
    const sku = `IMP-DUP-${stamp}`;
    const first = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-duplicate",
    });
    expect(receipt(first).ok).toBe(true);

    const preview = await previewCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
    });
    expect(preview.ok).toBe(true);
    expect(preview.summary).toMatchObject({ create: 0, update: 1, deactivate: 0 });

    const second = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-duplicate-2",
      expectedPlanHash: preview.planHash,
    });
    expect(receipt(second)).toMatchObject({ ok: true, createdProducts: 0, updatedProducts: 1 });
    const rows = await db.select().from(products).where(eq(products.slug, slug));
    expect(rows).toHaveLength(1);
  });

  it("rejects a JSON file over the variant-work cap before database lookups", async () => {
    const stamp = Date.now();
    const variants = Array.from({ length: 5_001 }, (_, index) => ({
      sku: `CAP-${stamp}-${index}`,
      name: "Variant",
      priceInCents: 100,
    }));
    const text = JSON.stringify([
      { slug: `cap-${stamp}`, title: "Cap", category: "test-category", variants },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    expect(preview.issues.some((issue) => issue.code === "variants_limit")).toBe(true);
  });

  it("starts a new import for a fresh preview after the old keys are freed", async () => {
    const stamp = Date.now();
    const slug = `import-fresh-${stamp}`;
    const sku = `IMP-FRESH-${stamp}`;
    const first = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-old",
    });
    expect(receipt(first).ok).toBe(true);

    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    await db.delete(products).where(eq(products.id, product!.id));

    const fresh = await commitCatalogImport({
      text: jsonCatalog(slug, sku),
      filename: "catalog.json",
      actorId: adminId,
      previewId: "preview-new",
    });
    expect(receipt(fresh).ok).toBe(true);
    expect(fresh.ok && fresh.replayed).toBe(false);
    const rows = await db.select().from(products).where(eq(products.slug, slug));
    expect(rows).toHaveLength(1);
  });

  it("updates a product, adds a variant, and deactivates an omitted variant only after confirmation", async () => {
    const stamp = Date.now();
    const slug = `import-upsert-${stamp}`;
    const skuA = `UPS-A-${stamp}`;
    const skuB = `UPS-B-${stamp}`;
    const skuC = `UPS-C-${stamp}`;

    const seed = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Upsert seed ${stamp}`,
      slug,
      description: "seed",
      productType: "physical",
      attributes: { material: "cotton" },
      metadata: { source: "seed" },
      images: [{ url: "https://example.com/seed.png", altText: "Seed", sortOrder: 0 }],
      variants: [
        {
          name: "A",
          sku: skuA,
          priceInCents: 1000,
          currency: "USD",
          options: { size: "S" },
          initialStock: 5,
        },
        {
          name: "B",
          sku: skuB,
          priceInCents: 1100,
          currency: "USD",
          options: { size: "M" },
          initialStock: 5,
        },
      ],
      options: [
        {
          name: "Size",
          type: "select",
          required: true,
          sortOrder: 0,
          values: [
            { value: "S", priceDeltaInCents: 0, sortOrder: 0 },
            { value: "M", priceDeltaInCents: 0, sortOrder: 1 },
          ],
        },
      ],
    });

    const text = JSON.stringify([
      {
        slug,
        title: `Upsert updated ${stamp}`,
        description: "updated",
        metadata: { source: "import" },
        images: [{ url: "https://example.com/new.png", altText: "New", sortOrder: 0 }],
        variants: [
          {
            sku: skuA,
            name: "A updated",
            priceInCents: 2000,
            currency: "USD",
            options: { size: "S" },
            stock: 4,
            stockMode: "set",
          },
          {
            sku: skuC,
            name: "C",
            priceInCents: 3000,
            currency: "USD",
            options: { size: "L" },
            stock: 2,
            stockMode: "set",
          },
        ],
        options: [
          {
            name: "Size",
            type: "select",
            required: true,
            sortOrder: 0,
            values: [
              { value: "S", priceDeltaInCents: 100, sortOrder: 0 },
              { value: "M", priceDeltaInCents: 0, sortOrder: 1 },
              { value: "L", priceDeltaInCents: 300, sortOrder: 2 },
            ],
          },
        ],
      },
    ]);

    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(true);
    expect(preview.summary).toMatchObject({ create: 0, update: 1, deactivate: 1 });
    expect(preview.deactivations.map((item) => item.sku)).toContain(skuB);

    const unconfirmed = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `upsert-${stamp}-unconfirmed`,
      expectedPlanHash: preview.planHash,
    });
    expect(unconfirmed.ok).toBe(false);
    expect(
      rejectedIssues(unconfirmed).some((issue) => issue.code === "deactivations_unconfirmed"),
    ).toBe(true);
    expect((await catalogService.getProductBySlug(slug))?.title).toBe(`Upsert seed ${stamp}`);

    const committed = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `upsert-${stamp}-confirmed`,
      expectedPlanHash: preview.planHash,
      confirmDeactivations: true,
    });
    expect(receipt(committed)).toMatchObject({
      ok: true,
      createdProducts: 0,
      updatedProducts: 1,
      createdVariants: 1,
      deactivatedVariants: 1,
    });

    const updated = (await catalogService.getProductById(seed.id))!;
    expect(updated.title).toBe(`Upsert updated ${stamp}`);
    expect(updated.metadata).toEqual({ source: "import" });
    expect(updated.images.map((image) => image.url)).toEqual(["https://example.com/new.png"]);
    const a = updated.variants.find((variant) => variant.sku === skuA)!;
    const b = updated.variants.find((variant) => variant.sku === skuB)!;
    const c = updated.variants.find((variant) => variant.sku === skuC)!;
    expect(a.priceInCents).toBe(2000);
    expect(a.inventoryLevel?.totalStock).toBe(4);
    expect(b.isActive).toBe(false);
    expect(c.isActive).toBe(true);
    expect(c.inventoryLevel?.totalStock).toBe(2);
    expect(updated.options[0]?.values.map((value) => value.value)).toEqual(["S", "M", "L"]);
    expect(updated.options[0]?.values.find((value) => value.value === "S")?.priceDeltaInCents).toBe(
      100,
    );
  });

  it("applies a delta stock once per preview and preserves omitted images", async () => {
    const stamp = Date.now();
    const slug = `import-delta-${stamp}`;
    const sku = `DELTA-${stamp}`;
    await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Delta ${stamp}`,
      slug,
      images: [{ url: "https://example.com/delta.png", altText: "Delta", sortOrder: 0 }],
      variants: [
        {
          name: "One",
          sku,
          priceInCents: 1000,
          currency: "USD",
          options: {},
          initialStock: 10,
        },
      ],
    });

    const text = JSON.stringify([
      {
        slug,
        title: `Delta ${stamp}`,
        variants: [
          { sku, name: "One", priceInCents: 1000, currency: "USD", stock: 3, stockMode: "delta" },
        ],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(true);

    const first = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `delta-${stamp}-1`,
      expectedPlanHash: preview.planHash,
    });
    expect(receipt(first)).toMatchObject({ ok: true, stockChanges: 1 });

    const afterFirst = (await catalogService.getProductBySlug(slug))!;
    expect(afterFirst.variants[0]?.inventoryLevel?.totalStock).toBe(13);
    expect(afterFirst.images).toHaveLength(1);

    const replay = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `delta-${stamp}-1`,
      expectedPlanHash: preview.planHash,
    });
    expect(replay.ok && replay.replayed).toBe(true);
    const afterReplay = (await catalogService.getProductBySlug(slug))!;
    expect(afterReplay.variants[0]?.inventoryLevel?.totalStock).toBe(13);

    const freshPreview = await previewCatalogImport({ text, filename: "catalog.json" });
    const fresh = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `delta-${stamp}-2`,
      expectedPlanHash: freshPreview.planHash,
    });
    expect(receipt(fresh).ok).toBe(true);
    const afterFresh = (await catalogService.getProductBySlug(slug))!;
    expect(afterFresh.variants[0]?.inventoryLevel?.totalStock).toBe(16);
  });

  it("rejects a SKU owned by another product without writing the new product", async () => {
    const stamp = Date.now();
    const ownerSlug = `import-owner-${stamp}`;
    const newSlug = `import-new-${stamp}`;
    const sku = `OWNED-${stamp}`;
    await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Owner ${stamp}`,
      slug: ownerSlug,
      variants: [
        { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 1 },
      ],
    });

    const text = JSON.stringify([
      {
        slug: newSlug,
        title: `New ${stamp}`,
        category: "test-category",
        variants: [{ sku, name: "One", priceInCents: 1000, currency: "USD" }],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    expect(preview.issues.some((issue) => issue.code === "sku_conflict")).toBe(true);

    const result = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `conflict-${stamp}`,
      expectedPlanHash: preview.planHash,
    });
    expect(result.ok).toBe(false);
    expect(await catalogService.getProductBySlug(newSlug)).toBeNull();
  });

  it("matches a case-only SKU to the existing variant and preserves the stored SKU", async () => {
    const stamp = Date.now();
    const slug = `import-case-${stamp}`;
    const sku = `Case-SKU-${stamp}`;
    const seed = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Case seed ${stamp}`,
      slug,
      variants: [
        { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 1 },
      ],
    });

    const text = JSON.stringify([
      {
        slug,
        title: `Case updated ${stamp}`,
        variants: [
          {
            sku: sku.toLowerCase(),
            name: "One",
            priceInCents: 1200,
            currency: "USD",
          },
        ],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(true);
    expect(preview.summary).toMatchObject({ create: 0, update: 1 });

    const result = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `case-${stamp}`,
      expectedPlanHash: preview.planHash,
    });
    expect(result.ok).toBe(true);
    const product = (await catalogService.getProductById(seed.id))!;
    expect(product.variants[0]?.sku).toBe(sku);
    expect(product.variants[0]?.priceInCents).toBe(1200);
  });

  it("reports a set-stock target below reserved instead of writing it", async () => {
    const stamp = Date.now();
    const slug = `import-reserved-${stamp}`;
    const sku = `RESERVED-${stamp}`;
    const seed = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Reserved ${stamp}`,
      slug,
      variants: [
        { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 10 },
      ],
    });
    const variant = (await catalogService.getProductById(seed.id))!.variants[0]!;
    await inventoryService.reserveStock([{ variantId: variant.id, quantity: 4 }]);

    const text = JSON.stringify([
      {
        slug,
        title: `Reserved ${stamp}`,
        variants: [
          { sku, name: "One", priceInCents: 1000, currency: "USD", stock: 3, stockMode: "set" },
        ],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    expect(preview.issues.some((issue) => issue.code === "stock_below_reserved")).toBe(true);

    const result = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `reserved-${stamp}`,
      expectedPlanHash: preview.planHash,
    });
    expect(rejectedIssues(result).some((issue) => issue.code === "stock_below_reserved")).toBe(
      true,
    );
    const stock = await inventoryService.getStock(variant.id);
    expect(stock).toMatchObject({ totalStock: 10, reservedStock: 4, availableStock: 6 });
  });

  it("enforces case-insensitive SKU uniqueness under concurrent creates", async () => {
    const stamp = Date.now();
    const results = await Promise.allSettled([
      catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `Case A ${stamp}`,
        slug: `case-a-${stamp}`,
        variants: [
          {
            name: "One",
            sku: `DUP-CASE-${stamp}`,
            priceInCents: 100,
            currency: "USD",
            options: {},
            initialStock: 1,
          },
        ],
      }),
      catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `Case B ${stamp}`,
        slug: `case-b-${stamp}`,
        variants: [
          {
            name: "One",
            sku: `dup-case-${stamp}`,
            priceInCents: 100,
            currency: "USD",
            options: {},
            initialStock: 1,
          },
        ],
      }),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    await db.delete(products).where(inArray(products.slug, [`case-a-${stamp}`, `case-b-${stamp}`]));
  });

  it("rejects stock above the database range and repeated option names in preview", async () => {
    const stamp = Date.now();
    const slug = `import-range-${stamp}`;
    const sku = `RANGE-${stamp}`;
    await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Range ${stamp}`,
      slug,
      variants: [
        { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 1 },
      ],
    });

    const stockText = JSON.stringify([
      {
        slug,
        title: `Range ${stamp}`,
        variants: [
          {
            sku,
            name: "One",
            priceInCents: 1000,
            currency: "USD",
            stock: 2_147_483_648,
            stockMode: "set",
          },
        ],
      },
    ]);
    const stockPreview = await previewCatalogImport({ text: stockText, filename: "catalog.json" });
    expect(stockPreview.ok).toBe(false);
    expect(stockPreview.issues.some((issue) => issue.code === "stock_out_of_range")).toBe(true);

    const duplicateOptionText = JSON.stringify([
      {
        slug: `import-options-${stamp}`,
        title: `Options ${stamp}`,
        category: "test-category",
        variants: [{ sku: `OPT-${stamp}`, name: "One", priceInCents: 1000, currency: "USD" }],
        options: [
          {
            name: "Addon",
            type: "select",
            required: false,
            values: [{ value: "A" }],
          },
          {
            name: "Addon",
            type: "text",
            required: false,
            values: [],
          },
        ],
      },
    ]);
    const optionPreview = await previewCatalogImport({
      text: duplicateOptionText,
      filename: "catalog.json",
    });
    expect(optionPreview.ok).toBe(false);
    expect(optionPreview.issues.some((issue) => issue.code === "option_conflict")).toBe(true);
  });

  it("returns preview_stale when the stored product changes after preview", async () => {
    const stamp = Date.now();
    const slug = `import-stale-${stamp}`;
    const sku = `STALE-${stamp}`;
    await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Stale seed ${stamp}`,
      slug,
      variants: [
        { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 1 },
      ],
    });

    const text = JSON.stringify([
      {
        slug,
        title: `Imported title ${stamp}`,
        variants: [{ sku, name: "One", priceInCents: 1200, currency: "USD" }],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(true);

    await db
      .update(products)
      .set({ title: `Admin title ${stamp}`, updatedAt: new Date() })
      .where(eq(products.slug, slug));

    const result = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `stale-${stamp}`,
      expectedPlanHash: preview.planHash,
    });
    expect(result.ok).toBe(false);
    expect(rejectedIssues(result).some((issue) => issue.code === "preview_stale")).toBe(true);
    const after = (await catalogService.getProductBySlug(slug))!;
    expect(after.title).toBe(`Admin title ${stamp}`);
    expect(after.variants[0]?.priceInCents).toBe(1000);
  });

  it("reports an unknown category slug", async () => {
    const stamp = Date.now();
    const text = JSON.stringify([
      {
        slug: `import-category-${stamp}`,
        title: "Category test",
        categorySlug: `missing-${stamp}`,
        variants: [{ sku: `IMP-CAT-${stamp}`, name: "One", priceInCents: 100 }],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    // The service is transport-agnostic: it reports codes and allowlisted
    // params, and the route renders text (ISS-309 / ADR-046 §3).
    expect(
      preview.issues.some(
        (issue) =>
          issue.code === "unknown_category" &&
          issue.field === "category" &&
          issue.params?.value === `missing-${stamp}`,
      ),
    ).toBe(true);
  });

  it("resolves import categories by slug, canonical/localized name, slugified name, and default", async () => {
    const stamp = Date.now();
    const [category] = await db
      .insert(categories)
      .values({
        name: `Import Match ${stamp}`,
        slug: `import-match-${stamp}`,
        translations: { "es-MX": { name: `Categoría ${stamp}` } },
      })
      .returning({ id: categories.id, name: categories.name, slug: categories.slug });

    const productsToImport = [
      { value: category!.slug },
      { value: category!.name },
      { value: `Categoría ${stamp}` },
      { value: `Import-Match-${stamp}` },
    ];
    const text = JSON.stringify(
      productsToImport.map(({ value }, index) => ({
        slug: `import-resolve-${stamp}-${index}`,
        title: `Resolve ${index}`,
        category: value,
        variants: [
          { sku: `IMP-RES-${stamp}-${index}`, name: "One", priceInCents: 100, currency: "USD" },
        ],
      })),
    );

    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(true);
    expect(preview.summary.create).toBe(4);

    const defaultText = JSON.stringify([
      {
        slug: `import-default-${stamp}`,
        title: "Default category",
        variants: [{ sku: `IMP-DEF-${stamp}`, name: "One", priceInCents: 100, currency: "USD" }],
      },
    ]);
    const defaultPreview = await previewCatalogImport({
      text: defaultText,
      filename: "catalog.json",
      defaultCategoryId: category!.id,
    });
    expect(defaultPreview.ok).toBe(true);
  });

  it("reports unknown, ambiguous, and inactive categories with actionable context", async () => {
    const stamp = Date.now();
    await db.insert(categories).values([
      { name: `Available ${stamp}`, slug: `available-${stamp}` },
      { name: `Inactive ${stamp}`, slug: `inactive-${stamp}`, isActive: false },
      { name: `Ambiguous ${stamp}`, slug: `ambiguous-a-${stamp}` },
      { name: `Ambiguous ${stamp}`, slug: `ambiguous-b-${stamp}` },
    ]);

    const text = JSON.stringify([
      {
        slug: `import-unknown-${stamp}`,
        title: "Unknown",
        category: `Missing ${stamp}`,
        variants: [{ sku: `IMP-UNK-${stamp}`, name: "One", priceInCents: 100, currency: "USD" }],
      },
      {
        slug: `import-inactive-${stamp}`,
        title: "Inactive",
        category: `Inactive ${stamp}`,
        variants: [{ sku: `IMP-INA-${stamp}`, name: "One", priceInCents: 100, currency: "USD" }],
      },
      {
        slug: `import-ambiguous-${stamp}`,
        title: "Ambiguous",
        category: `Ambiguous ${stamp}`,
        variants: [{ sku: `IMP-AMB-${stamp}`, name: "One", priceInCents: 100, currency: "USD" }],
      },
    ]);

    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    expect(preview.issues.some((issue) => issue.code === "unknown_category")).toBe(true);
    expect(preview.issues.some((issue) => issue.code === "ambiguous_category")).toBe(true);
    expect(preview.issues.some((issue) => issue.code === "inactive_category")).toBe(true);
    const unknown = preview.issues.find((issue) => issue.code === "unknown_category");
    // The hint is a comma-joined slug list capped by the classifier, so assert
    // the shape rather than one entry: a long-lived test database has many
    // categories, and this must not depend on insertion order past the cap.
    expect(unknown?.params?.value).toBe(`Missing ${stamp}`);
    const availableHint = unknown?.params?.available;
    if (availableHint !== undefined) {
      expect(String(availableHint).split(", ").length).toBeGreaterThan(0);
      for (const slug of String(availableHint).split(", ")) {
        expect(slug).toMatch(/^[a-z0-9-]+$/);
      }
    }
    expect(preview.categorySelection.unresolved).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ status: "inactive" }),
        expect.objectContaining({ status: "ambiguous" }),
        expect.objectContaining({ status: "unknown" }),
      ]),
    );
  });

  it("maps an unknown import value to a chosen category and commits it", async () => {
    const stamp = Date.now();
    const [category] = await db
      .insert(categories)
      .values({ name: `Mapped ${stamp}`, slug: `mapped-${stamp}` })
      .returning({ id: categories.id });
    const rawValue = `legacy-category-${stamp}`;
    const slug = `import-mapped-${stamp}`;
    const text = JSON.stringify([
      {
        slug,
        title: "Mapped product",
        category: rawValue,
        variants: [{ sku: `IMP-MAP-${stamp}`, name: "One", priceInCents: 100, currency: "USD" }],
      },
    ]);

    const unmapped = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(unmapped.ok).toBe(false);
    expect(unmapped.issues.some((issue) => issue.code === "unknown_category")).toBe(true);

    const categoryMap = { [rawValue]: category!.id };
    const mapped = await previewCatalogImport({ text, filename: "catalog.json", categoryMap });
    expect(mapped.ok).toBe(true);

    const committed = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `mapped-${stamp}`,
      expectedPlanHash: mapped.planHash,
      categoryMap,
    });
    expect(committed.ok).toBe(true);
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    expect(product?.categoryId).toBe(category!.id);
    await db.delete(products).where(eq(products.id, product!.id));
  });

  it("rejects an explicit category clear instead of silently preserving it", async () => {
    const stamp = Date.now();
    const slug = `import-clear-${stamp}`;
    const sku = `IMP-CLEAR-${stamp}`;
    const [category] = await db
      .insert(categories)
      .values({ name: `Clear ${stamp}`, slug: `clear-${stamp}` })
      .returning({ id: categories.id });
    const product = await catalogService.createProduct({
      categoryId: category!.id,
      title: `Clear seed ${stamp}`,
      slug,
      variants: [{ name: "One", sku, priceInCents: 1000, currency: "USD", initialStock: 1 }],
    });

    const text = JSON.stringify([
      {
        slug,
        title: `Clear updated ${stamp}`,
        category: null,
        variants: [{ sku, name: "One", priceInCents: 1200, currency: "USD" }],
      },
    ]);
    const preview = await previewCatalogImport({ text, filename: "catalog.json" });
    expect(preview.ok).toBe(false);
    // An explicit clear is its own diagnostic, not a missing category.
    expect(preview.issues.some((issue) => issue.code === "category_clear_forbidden")).toBe(true);

    await db.delete(products).where(eq(products.id, product.id));
    await db.delete(categories).where(eq(categories.id, category!.id));
  });

  describe("typed outcomes (GH-308)", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("keeps a valid preview with row errors as diagnostics, not a transport failure", async () => {
      // AC-01: a preview that finds fixable rows is a successful read of the file.
      // It keeps ok:false with row/field codes; nothing here may look like a 5xx.
      const stamp = Date.now();
      const text = JSON.stringify([
        {
          slug: `outcome-bad-${stamp}`,
          title: "Bad rows",
          category: "test-category",
          variants: [{ sku: `OUTCOME-BAD-${stamp}`, name: "One", priceInCents: "not-a-price" }],
        },
      ]);
      const preview = await previewCatalogImport({ text, filename: "catalog.json" });
      expect(preview.ok).toBe(false);
      expect(preview.issues.length).toBeGreaterThan(0);
      for (const issue of preview.issues) {
        expect(issue).toMatchObject({ row: expect.anything(), field: expect.anything() });
        expect(typeof issue.message).toBe("string");
      }
    });

    it("returns an invalid outcome with stable codes for an unconfirmed deactivation", async () => {
      const stamp = Date.now();
      const slug = `outcome-deactivate-${stamp}`;
      const sku = `OUTCOME-DEACT-${stamp}`;
      await catalogService.createProduct({
        categoryId: await testCategoryId(),
        title: `Outcome seed ${stamp}`,
        slug,
        variants: [
          { name: "One", sku, priceInCents: 1000, currency: "USD", options: {}, initialStock: 1 },
        ],
      });
      const text = JSON.stringify([
        {
          slug,
          title: `Outcome updated ${stamp}`,
          category: "test-category",
          variants: [{ sku: `${sku}-NEW`, name: "New", priceInCents: 1000 }],
        },
      ]);
      const preview = await previewCatalogImport({ text, filename: "catalog.json" });
      expect(preview.ok).toBe(true);

      const outcome = await commitCatalogImport({
        text,
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-deactivate-${stamp}`,
        expectedPlanHash: preview.planHash,
      });
      // Expected conflict => diagnostics; the transaction wrote nothing.
      expect(outcome).toMatchObject({ ok: false, status: "invalid" });
      expect(rejectedIssues(outcome).map((issue) => issue.code)).toContain(
        "deactivations_unconfirmed",
      );
      expect((await catalogService.getProductBySlug(slug))?.title).toBe(`Outcome seed ${stamp}`);
      await db.delete(products).where(eq(products.slug, slug));
    });

    it("returns a failed outcome, never a receipt, when the commit transaction throws", async () => {
      // AC-02: an unexpected write failure must not be flattened into `200 ok:false`.
      // The transaction is forced to throw after classification but before the audit insert.
      const stamp = Date.now();
      const slug = `outcome-fail-${stamp}`;
      const sku = `OUTCOME-FAIL-${stamp}`;
      const text = jsonCatalog(slug, sku);
      const spy = vi
        .spyOn(catalogService, "createProduct")
        .mockRejectedValueOnce(new Error("simulated persistence outage"));

      const outcome = await commitCatalogImport({
        text,
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-fail-${stamp}`,
      });
      spy.mockRestore();

      expect(outcome).toMatchObject({ ok: false, status: "failed" });
      const failed = failedOutcome(outcome);
      expect(failed.code).toBe("import_commit_failed");
      // Generic copy only: no driver message, SQL, or raw file content.
      expect(failed.message).not.toMatch(/simulated|SQL|insert into|variant/i);
      expect(failed.message).toMatch(/nothing is reported as applied/i);
      // No audit row means nothing can be claimed as committed.
      const audit = await db
        .select({ id: adminAuditLog.id })
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.action, "catalog.import.commit"),
            eq(adminAuditLog.actorUserId, adminId),
            sql`${adminAuditLog.after}->>'previewId' = ${`outcome-fail-${stamp}`}`,
          ),
        );
      expect(audit).toHaveLength(0);
      expect(await db.select().from(products).where(eq(products.slug, slug))).toHaveLength(0);
    });

    it("returns import_commit_conflict for a unique violation instead of a fake success", async () => {
      const stamp = Date.now();
      const outcome = await commitCatalogImport({
        text: jsonCatalog(`outcome-unique-${stamp}`, `OUTCOME-UNIQUE-${stamp}`),
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-unique-${stamp}`,
      });
      // Sanity: the fixture itself commits cleanly first, so a later unique
      // violation is a genuine concurrency signal rather than a fixture error.
      expect(outcome.ok).toBe(true);

      const conflictSpy = vi
        .spyOn(catalogService, "createProduct")
        .mockRejectedValueOnce(Object.assign(new Error("duplicate key value"), { code: "23505" }));
      const conflict = await commitCatalogImport({
        text: jsonCatalog(`outcome-unique-2-${stamp}`, `OUTCOME-UNIQUE-2-${stamp}`),
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-unique-2-${stamp}`,
      });
      conflictSpy.mockRestore();
      expect(failedOutcome(conflict).code).toBe("import_commit_conflict");
    });

    it("returns import_commit_incomplete when the transaction produces no result", async () => {
      // A missing result must be a failure, not a zero-count "success". The fake
      // transaction never inserts the audit row, so the receipt lookup misses.
      const stamp = Date.now();
      const txSpy = vi
        .spyOn(db, "transaction")
        .mockImplementationOnce(async () => undefined as never);
      const outcome = await commitCatalogImport({
        text: jsonCatalog(`outcome-missing-${stamp}`, `OUTCOME-MISSING-${stamp}`),
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-missing-${stamp}`,
      });
      txSpy.mockRestore();
      expect(failedOutcome(outcome).code).toBe("import_commit_incomplete");
    });

    it("replays a committed preview exactly once after a simulated lost response", async () => {
      // AC-02: retrying the same committed preview returns the original receipt
      // once and never duplicates products, stock or commit audit entries.
      const stamp = Date.now();
      const slug = `outcome-replay-${stamp}`;
      const sku = `OUTCOME-REPLAY-${stamp}`;
      const input = {
        text: jsonCatalog(slug, sku),
        filename: "catalog.json",
        actorId: adminId,
        previewId: `outcome-replay-${stamp}`,
      };
      const first = receipt(await commitCatalogImport(input));
      expect(first.createdProducts).toBe(1);

      const countsBefore = await db
        .select({ id: adminAuditLog.id })
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.action, "catalog.import.commit"),
            eq(adminAuditLog.actorUserId, adminId),
            sql`${adminAuditLog.after}->>'previewId' = ${input.previewId}`,
          ),
        );
      expect(countsBefore).toHaveLength(1);

      const replayOutcome = await commitCatalogImport(input);
      expect(replayOutcome).toMatchObject({ ok: true, replayed: true });
      expect(receipt(replayOutcome)).toMatchObject({
        createdProducts: first.createdProducts,
        createdVariants: first.createdVariants,
      });

      // A second retry still replays the same receipt: idempotency does not expire.
      expect(await commitCatalogImport(input)).toMatchObject({ ok: true, replayed: true });

      expect(await db.select().from(products).where(eq(products.slug, slug))).toHaveLength(1);
      const countsAfter = await db
        .select({ id: adminAuditLog.id })
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.action, "catalog.import.commit"),
            eq(adminAuditLog.actorUserId, adminId),
            sql`${adminAuditLog.after}->>'previewId' = ${input.previewId}`,
          ),
        );
      expect(countsAfter).toHaveLength(1);
      const stock = await db
        .select({ total: inventoryLevels.totalStock })
        .from(inventoryLevels)
        .innerJoin(productVariants, eq(productVariants.id, inventoryLevels.variantId))
        .innerJoin(products, eq(products.id, productVariants.productId))
        .where(eq(products.slug, slug));
      expect(stock.map((row) => row.total).sort()).toEqual([3, 7]);
      await db.delete(products).where(eq(products.slug, slug));
    });
  });

  it("records transport and objectKeyHash on commitCatalogImport without leaking the raw key", async () => {
    const stamp = Date.now();
    const slug = `import-transport-${stamp}`;
    const sku = `IMP-TR-${stamp}`;
    const text = jsonCatalog(slug, sku);

    const result = await commitCatalogImport({
      text,
      filename: "catalog.json",
      actorId: adminId,
      previewId: `presigned-${stamp}`,
      transport: "presigned",
      objectKeyHash: "a".repeat(64),
    });

    expect(receipt(result)).toMatchObject({ ok: true, createdProducts: 1, createdVariants: 2 });

    const [audit] = await db
      .select({ after: adminAuditLog.after })
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.action, "catalog.import.commit"),
          eq(adminAuditLog.actorUserId, adminId),
        ),
      )
      .orderBy(adminAuditLog.createdAt);

    const rows = await db
      .select({ after: adminAuditLog.after })
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.action, "catalog.import.commit"),
          eq(adminAuditLog.actorUserId, adminId),
        ),
      );
    const matching = rows.find(
      (row) => (row.after as Record<string, unknown> | null)?.previewId === `presigned-${stamp}`,
    );
    expect(matching?.after).toMatchObject({
      transport: "presigned",
      objectKeyHash: "a".repeat(64),
    });
    expect(audit).toBeTruthy();

    await db.delete(products).where(eq(products.slug, slug));
  });
});
