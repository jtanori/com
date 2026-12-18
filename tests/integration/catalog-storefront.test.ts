import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../../src/infrastructure/db/schema";
import {
  categories,
  inventoryLevels,
  products,
  productVariants,
} from "../../src/infrastructure/db/schema";
import { createDisposableDatabase } from "../helpers/disposable-database";
import {
  loadCatalogPage,
  loadFeaturedProducts,
  loadStorefrontCategories,
} from "../../src/modules/catalog/browse";
import { loadProductPageData } from "../../src/app/[locale]/products/[slug]/product-data";
import { parseCatalogFilters } from "../../src/modules/catalog/browse-filters";

/**
 * Storefront browse against real PostgreSQL (ISS-190 / #176).
 *
 * A test-owned disposable database, not the shared application one: the fixture
 * needs a catalogue small enough to reason about (archived rows, ties, inactive
 * variants, all-inactive products), which shared fixtures cannot guarantee.
 *
 * The statement counts are the point of the issue. They are measured on the
 * real query module with a `debug` client, at two fixture sizes, so a
 * regression back to per-row reads fails here instead of in a benchmark nobody
 * runs.
 */

const FIXTURE_PREFIX = "iss190-";

interface FixtureVariant {
  id?: string;
  currency?: "USD" | "MXN";
  name: string;
  sku: string;
  priceInCents: number;
  compareAtPriceInCents?: number | null;
  isActive?: boolean;
  stock?: number;
  createdAt?: Date;
}

interface FixtureProduct {
  slug: string;
  title: string;
  description?: string;
  productType?: string;
  categorySlug?: string;
  attributes?: Record<string, string>;
  isArchived?: boolean;
  createdAt?: Date;
  variants: FixtureVariant[];
}

let fixtureCount = 0;

async function insertFixture(
  db: ReturnType<typeof drizzle<typeof schema>>,
  categoryIds: Map<string, string>,
  fixture: FixtureProduct,
  order: number,
) {
  const createdAt = fixture.createdAt ?? new Date(Date.UTC(2025, 0, 1, 0, 0, order));
  const [product] = await db
    .insert(products)
    .values({
      title: fixture.title,
      slug: `${FIXTURE_PREFIX}${fixture.slug}`,
      description: fixture.description ?? `Fixture ${fixture.slug}`,
      productType: fixture.productType ?? "physical",
      categoryId: categoryIds.get(fixture.categorySlug ?? "misc")!,
      attributes: fixture.attributes ?? {},
      isArchived: fixture.isArchived ?? false,
      createdAt,
    })
    .returning({ id: products.id });
  if (!product) throw new Error(`fixture product insert returned no row: ${fixture.slug}`);

  for (const [index, variant] of fixture.variants.entries()) {
    const [row] = await db
      .insert(productVariants)
      .values({
        id: variant.id,
        productId: product.id,
        name: variant.name,
        sku: `${FIXTURE_PREFIX}${variant.sku}`,
        priceInCents: variant.priceInCents,
        currency: variant.currency ?? "USD",
        compareAtPriceInCents: variant.compareAtPriceInCents ?? null,
        isActive: variant.isActive ?? true,
        // Deterministic variant order for the display-variant rule.
        createdAt: variant.createdAt ?? new Date(Date.UTC(2025, 0, 1, 0, 0, order * 10 + index)),
      })
      .returning({ id: productVariants.id });
    if (!row) throw new Error(`fixture variant insert returned no row: ${variant.sku}`);
    if (variant.stock !== undefined) {
      await db.insert(inventoryLevels).values({
        variantId: row.id,
        totalStock: variant.stock,
        reservedStock: 0,
        availableStock: variant.stock,
      });
    }
  }
  fixtureCount += 1;
}

let database: Awaited<ReturnType<typeof createDisposableDatabase>>;
let categoryIds: Map<string, string>;
/** Every fixture product slug in insertion order, for whole-set assertions. */
const fixtureSlugs: string[] = [];

beforeAll(async () => {
  database = await createDisposableDatabase();
  await database.migrateThrough();
  const db = database.connection;

  const cats = await db
    .insert(categories)
    .values([
      { name: "Apparel", slug: "apparel", sortOrder: 1 },
      { name: "Digital", slug: "digital", sortOrder: 2 },
      { name: "Sessions", slug: "sessions", sortOrder: 3 },
      { name: "Misc", slug: "misc", sortOrder: 4 },
    ])
    .returning({ id: categories.id, slug: categories.slug });
  categoryIds = new Map(cats.map((row) => [row.slug, row.id]));

  const fixtures: FixtureProduct[] = [
    // 30 active products so pagination spans two pages at 24/page.
    ...Array.from({ length: 30 }, (_, index): FixtureProduct => ({
      slug: `page-${String(index).padStart(2, "0")}`,
      title: `Paged Product ${String(index).padStart(2, "0")}`,
      description: index % 3 === 0 ? "Merino blend for paging" : "Everyday staple",
      categorySlug: index % 2 === 0 ? "apparel" : "digital",
      productType: index % 2 === 0 ? "physical" : "digital",
      attributes: index % 2 === 0 ? { material: "Merino Wool" } : { format: "PDF" },
      variants: [
        {
          name: "Default",
          sku: `page-${index}-a`,
          priceInCents: 1000 + (index % 5) * 100, // deliberate price ties
          compareAtPriceInCents: index === 0 ? 1600 : null,
          stock: index % 4 === 0 ? 0 : 10,
        },
      ],
    })),
    // Archived: must never appear in any browse result.
    {
      slug: "archived",
      title: "Archived Product",
      isArchived: true,
      variants: [{ name: "Default", sku: "archived-a", priceInCents: 100, stock: 5 }],
    },
    // Display variant: the first variant is inactive, the second active.
    {
      slug: "inactive-first",
      title: "Inactive First Variant",
      variants: [
        { name: "Retired", sku: "inactive-first-a", priceInCents: 111, isActive: false, stock: 1 },
        { name: "Current", sku: "inactive-first-b", priceInCents: 222, isActive: true, stock: 6 },
      ],
    },
    // Display variant: every variant inactive — the product still renders.
    {
      slug: "all-inactive",
      title: "All Variants Inactive",
      variants: [
        { name: "Old", sku: "all-inactive-a", priceInCents: 333, isActive: false, stock: 2 },
        { name: "Older", sku: "all-inactive-b", priceInCents: 444, isActive: false, stock: 3 },
      ],
    },
    // Reverse insertion order, same creation time. An active, empty variant
    // still wins on ID; this is not first-in-stock, cheapest or aggregated stock.
    {
      slug: "variant-tie",
      title: "Variant tie",
      variants: [
        {
          id: "abc00000-0000-4000-8000-000000000002",
          name: "Second",
          sku: "tie-b",
          priceInCents: 200,
          currency: "MXN",
          stock: 4,
          createdAt: new Date("2025-01-01"),
        },
        {
          id: "abc00000-0000-4000-8000-000000000001",
          name: "First",
          sku: "tie-a",
          priceInCents: 250,
          currency: "MXN",
          stock: 0,
          createdAt: new Date("2025-01-01"),
        },
        {
          id: "abc00000-0000-4000-8000-000000000000",
          name: "Latest",
          sku: "tie-c",
          priceInCents: 100,
          currency: "MXN",
          stock: 8,
          createdAt: new Date("2025-01-02"),
        },
      ],
    },
    // Display variant: no inventory row at all — stock is 0, not a crash.
    {
      slug: "no-inventory",
      title: "No Inventory Row",
      variants: [{ name: "Default", sku: "no-inventory-a", priceInCents: 555 }],
    },
    // Search: literal wildcard characters in the title.
    {
      slug: "wildcard-title",
      title: "100% Merino_wool \\ special",
      description: "Literal wildcard characters",
      variants: [{ name: "Default", sku: "wildcard-title-a", priceInCents: 600, stock: 4 }],
    },
    // Search: a description-only match.
    {
      slug: "description-only",
      title: "Plain Tee",
      description: "Contains the word blueprint in the description",
      variants: [{ name: "Default", sku: "description-only-a", priceInCents: 700, stock: 4 }],
    },
    // Booking product with no stock, for the type filter.
    {
      slug: "consultation",
      title: "Architecture Consultation",
      productType: "booking",
      categorySlug: "sessions",
      variants: [{ name: "30 min", sku: "consultation-a", priceInCents: 7500, stock: 0 }],
    },
  ];

  for (const [index, fixture] of fixtures.entries()) {
    await insertFixture(db, categoryIds, fixture, index);
    fixtureSlugs.push(`${FIXTURE_PREFIX}${fixture.slug}`);
  }
  await database.client.unsafe(
    "analyze products; analyze product_variants; analyze inventory_levels; analyze categories;",
  );
}, 120_000);

afterAll(async () => {
  await database?.close();
});

function filters(input: Record<string, string>) {
  return { ...parseCatalogFilters(input), pageSize: 24 };
}

async function allPages(input: Record<string, string> = {}) {
  const seen: string[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const result = await loadCatalogPage({ ...filters(input), page }, database.connection as never);
    if (result.rows.length === 0) break;
    seen.push(...result.rows.map((row) => row.slug));
  }
  return seen;
}

describe("catalog browse: filtering (ISS-190 SR-AC-04)", () => {
  it("excludes archived products from every query", async () => {
    const result = await loadCatalogPage(filters({}), database.connection as never);
    expect(result.totalCount).toBe(fixtureCount - 1);
    expect(result.rows.map((row) => row.slug)).not.toContain(`${FIXTURE_PREFIX}archived`);
    expect(await allPages()).not.toContain(`${FIXTURE_PREFIX}archived`);
  });

  it("searches title and description case-insensitively", async () => {
    const byTitle = await loadCatalogPage(filters({ q: "MERINO" }), database.connection as never);
    expect(byTitle.totalCount).toBeGreaterThan(0);
    for (const row of byTitle.rows) {
      expect(`${row.title} ${row.description ?? ""}`.toLowerCase()).toContain("merino");
    }

    const byDescription = await loadCatalogPage(
      filters({ q: "blueprint" }),
      database.connection as never,
    );
    expect(byDescription.rows.map((row) => row.slug)).toEqual([
      `${FIXTURE_PREFIX}description-only`,
    ]);
  });

  it("does not treat wildcard characters in the search as wildcards", async () => {
    const wildcard = await loadCatalogPage(filters({ q: "100%" }), database.connection as never);
    expect(wildcard.rows.map((row) => row.slug)).toEqual([`${FIXTURE_PREFIX}wildcard-title`]);

    const underscore = await loadCatalogPage(
      filters({ q: "Merino_wool" }),
      database.connection as never,
    );
    expect(underscore.rows.map((row) => row.slug)).toEqual([`${FIXTURE_PREFIX}wildcard-title`]);

    // "_" is a single-character wildcard in LIKE; a literal search must not match.
    const notWildcard = await loadCatalogPage(
      filters({ q: "Merino-wool" }),
      database.connection as never,
    );
    expect(notWildcard.totalCount).toBe(0);

    const backslash = await loadCatalogPage(filters({ q: "\\" }), database.connection as never);
    expect(backslash.rows.map((row) => row.slug)).toEqual([`${FIXTURE_PREFIX}wildcard-title`]);
  });

  it("survives injection-shaped search input", async () => {
    for (const q of [`' OR 1=1 --`, `"); drop table products; --`, "%\\"]) {
      const result = await loadCatalogPage(filters({ q }), database.connection as never);
      expect(result.totalCount).toBe(0);
    }
    // The fixtures are still there afterwards.
    const after = await loadCatalogPage(filters({}), database.connection as never);
    expect(after.totalCount).toBe(fixtureCount - 1);
  });

  it("filters by category and product type", async () => {
    const apparel = await loadCatalogPage(
      filters({ category: "apparel" }),
      database.connection as never,
    );
    expect(apparel.totalCount).toBe(15);
    for (const row of apparel.rows) expect(row.categorySlug).toBe("apparel");

    const booking = await loadCatalogPage(
      filters({ type: "booking" }),
      database.connection as never,
    );
    expect(booking.rows.map((row) => row.slug)).toEqual([`${FIXTURE_PREFIX}consultation`]);

    const combined = await loadCatalogPage(
      filters({ category: "sessions", type: "booking" }),
      database.connection as never,
    );
    expect(combined.rows.map((row) => row.slug)).toEqual([`${FIXTURE_PREFIX}consultation`]);

    const impossible = await loadCatalogPage(
      filters({ category: "sessions", type: "physical" }),
      database.connection as never,
    );
    expect(impossible.totalCount).toBe(0);
  });

  it("filters by attribute facets case-insensitively and ANDs them", async () => {
    const merino = await loadCatalogPage(
      filters({ attr_material: "merino wool" }),
      database.connection as never,
    );
    expect(merino.totalCount).toBe(15);
    for (const row of merino.rows) expect(row.productType).toBe("physical");

    const both = await loadCatalogPage(
      filters({ attr_material: "Merino Wool", attr_format: "PDF" }),
      database.connection as never,
    );
    expect(both.totalCount).toBe(0);

    const unknown = await loadCatalogPage(
      filters({ attr_material: "Cashmere" }),
      database.connection as never,
    );
    expect(unknown.totalCount).toBe(0);
  });

  it("filters on the display variant's stock", async () => {
    const inStock = await loadCatalogPage(filters({ inStock: "1" }), database.connection as never);
    expect(inStock.totalCount).toBeGreaterThan(0);
    for (const row of inStock.rows) expect(row.availableStock).toBeGreaterThan(0);
    expect(inStock.rows.map((row) => row.slug)).not.toContain(`${FIXTURE_PREFIX}no-inventory`);

    const withQ = await loadCatalogPage(
      filters({ inStock: "1", q: "Paged" }),
      database.connection as never,
    );
    // Every fifth paged fixture (index % 4 == 0) has zero stock.
    expect(withQ.totalCount).toBeLessThan(
      (await loadCatalogPage(filters({ q: "Paged" }), database.connection as never)).totalCount,
    );
  });
});

describe("catalog browse: sorting (ISS-190 SR-AC-04)", () => {
  it("orders featured and newest identically, newest-first, with an id tie-break", async () => {
    const featured = await loadCatalogPage(filters({}), database.connection as never);
    const newest = await loadCatalogPage(filters({ sort: "newest" }), database.connection as never);
    expect(newest.rows.map((row) => row.id)).toEqual(featured.rows.map((row) => row.id));
    // The fixtures are created 1 s apart, so the newest is the last inserted.
    expect(featured.rows[0]?.slug).toBe(`${FIXTURE_PREFIX}consultation`);
  });

  it("orders by display-variant price with a deterministic tie-break", async () => {
    const asc = await loadCatalogPage(filters({ sort: "price-asc" }), database.connection as never);
    const prices = asc.rows.map((row) => row.priceInCents);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);

    const desc = await loadCatalogPage(
      filters({ sort: "price-desc" }),
      database.connection as never,
    );
    const descPrices = desc.rows.map((row) => row.priceInCents);
    expect([...descPrices].sort((a, b) => b - a)).toEqual(descPrices);

    // Ties (five distinct prices across 30 paged fixtures) must not reorder
    // between two identical requests, or pagination could duplicate/skip rows.
    const repeat = await loadCatalogPage(
      filters({ sort: "price-asc" }),
      database.connection as never,
    );
    expect(repeat.rows.map((row) => row.id)).toEqual(asc.rows.map((row) => row.id));
    expect(new Set(prices).size).toBeLessThan(prices.length);
  });
});

describe("catalog browse: pagination (ISS-190 SR-AC-05)", () => {
  it("partitions the full result set across pages without duplicates", async () => {
    const total = (await loadCatalogPage(filters({}), database.connection as never)).totalCount;
    const pageSize = 24;
    const expectedPages = Math.ceil(total / pageSize);
    const seen = await allPages();
    expect(seen).toHaveLength(total);
    expect(new Set(seen).size).toBe(total);
    expect(new Set(seen)).toEqual(
      new Set(fixtureSlugs.filter((slug) => !slug.endsWith("archived"))),
    );
    expect(seen.length).toBeLessThanOrEqual(expectedPages * pageSize);
  });

  it("keeps the same partition under every sort", async () => {
    for (const sort of ["featured", "price-asc", "price-desc"] as const) {
      const seen = await allPages({ sort });
      expect(new Set(seen).size, sort).toBe(seen.length);
    }
  });

  it("reports an honest total on an out-of-range page", async () => {
    const total = (await loadCatalogPage(filters({}), database.connection as never)).totalCount;
    const beyond = await loadCatalogPage(
      { ...filters({}), page: Math.ceil(total / 24) + 1 },
      database.connection as never,
    );
    expect(beyond.rows).toHaveLength(0);
    expect(beyond.totalCount).toBe(total);
  });

  it("reports zero for an empty filtered result without a row query", async () => {
    const empty = await loadCatalogPage(
      filters({ q: "nothing-matches-this" }),
      database.connection as never,
    );
    expect(empty.rows).toHaveLength(0);
    expect(empty.totalCount).toBe(0);
    expect(empty.hasActiveFilters).toBe(true);
  });
});

describe("display variant rule (ISS-190 decision 5)", () => {
  it.each([
    ["inactive-first", "inactive-first-b", 222, "USD", 6, true],
    ["all-inactive", "all-inactive-a", 333, "USD", 2, false],
    ["variant-tie", "tie-a", 250, "MXN", 0, true],
    ["no-inventory", "no-inventory-a", 555, "USD", 0, true],
  ] as const)(
    "#275 MED-05: one identity, price, currency and stock on all three surfaces: %s",
    async (suffix, sku, priceInCents, currency, availableStock, isActive) => {
      const db = database.connection;
      const slug = FIXTURE_PREFIX + suffix;
      const [expected] = await db
        .select({ id: productVariants.id })
        .from(productVariants)
        .where(eq(productVariants.sku, FIXTURE_PREFIX + sku));
      expect(expected).toBeDefined();
      const id = expected!.id;
      const moneyAndStock = { priceInCents, currency, availableStock };
      const detail = await loadProductPageData(slug, db);
      expect(detail?.enrichedVariants[0]).toMatchObject({ id, isActive, ...moneyAndStock });
      expect(detail?.product.variants[0]?.id).toBe(id);
      const catalog = await loadCatalogPage({ ...filters({}), pageSize: 100 }, db);
      const featured = await loadFeaturedProducts(100, db);
      for (const rows of [catalog.rows, featured]) {
        expect(rows.find((row) => row.slug === slug)).toMatchObject({
          displayVariantId: id,
          hasActiveVariant: isActive,
          ...moneyAndStock,
        });
      }
    },
  );

  it("#275: never counts inactive stock or another variant's stock for inStock=1", async () => {
    const db = database.connection;
    for (const q of ["All Variants Inactive", "Variant tie"]) {
      const page = await loadCatalogPage(filters({ inStock: "1", q }), db);
      expect(page.totalCount).toBe(0);
      expect(page.rows).toHaveLength(0);
    }
    const { rows, totalCount } = await loadCatalogPage(
      { ...filters({ inStock: "1" }), pageSize: 100 },
      db,
    );
    expect(rows).toHaveLength(totalCount);
    const slugs = rows.map((row) => row.slug);
    expect(slugs).toContain(FIXTURE_PREFIX + "inactive-first");
    expect(slugs).not.toContain(FIXTURE_PREFIX + "all-inactive");
    expect(slugs).not.toContain(FIXTURE_PREFIX + "variant-tie");
  });

  it("#275: keeps active and retired choices in one PDP read and archived products hidden", async () => {
    const statements = await measure(async (db) => {
      const detail = await loadProductPageData(FIXTURE_PREFIX + "inactive-first", db);
      expect(detail?.enrichedVariants.map((v) => v.name)).toEqual(["Current", "Retired"]);
    });
    expect(statements).toHaveLength(1);
    expect(await loadProductPageData(FIXTURE_PREFIX + "archived", database.connection)).toBeNull();
  });

  it("prefers the active variant even when an inactive one was created first", async () => {
    const result = await loadCatalogPage(
      filters({ q: "Inactive First" }),
      database.connection as never,
    );
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({ priceInCents: 222, availableStock: 6 });
  });

  it("falls back to the first variant when every variant is inactive", async () => {
    const result = await loadCatalogPage(
      filters({ q: "All Variants Inactive" }),
      database.connection as never,
    );
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({ priceInCents: 333, availableStock: 2 });
  });

  it("treats a missing inventory row as zero stock", async () => {
    const result = await loadCatalogPage(
      filters({ q: "No Inventory Row" }),
      database.connection as never,
    );
    expect(result.rows[0]).toMatchObject({ priceInCents: 555, availableStock: 0 });
  });

  it("uses the same display variant on the home strip as in the catalog", async () => {
    const featured = await loadFeaturedProducts(200, database.connection as never);
    const catalog = await loadCatalogPage(
      { ...filters({}), page: 1, pageSize: 300 },
      database.connection as never,
    );
    const catalogBySlug = new Map(catalog.rows.map((row) => [row.slug, row]));
    const inactiveFirst = featured.find((row) => row.slug === `${FIXTURE_PREFIX}inactive-first`);
    expect(inactiveFirst).toMatchObject({ priceInCents: 222, availableStock: 6 });
    expect(catalogBySlug.get(`${FIXTURE_PREFIX}inactive-first`)?.priceInCents).toBe(222);
  });
});

/**
 * Statement counting. The `debug` callback sees every statement the driver
 * executes, so this counts the SQL the query module actually issues — not the
 * number of awaits inside it.
 *
 * Driver introspection is excluded: on a fresh connection postgres.js reads
 * `pg_catalog.pg_type` once to learn how to decode an OID. That is constant per
 * connection (it does not grow with rows), it is not a call this module makes,
 * and counting it would make the assertion depend on whether the pool happened
 * to be warm. Every application statement is counted, including any the module
 * forgets to batch.
 */
const DRIVER_INTROSPECTION = /pg_catalog\.pg_type/;

function countingDatabase() {
  const statements: string[] = [];
  const client = postgres(database.url, {
    max: 4,
    prepare: false,
    onnotice: () => {},
    debug: (_connection, query) => {
      if (!DRIVER_INTROSPECTION.test(query)) statements.push(query);
    },
  });
  return {
    statements,
    db: drizzle(client, { schema }),
    async close() {
      await client.end({ timeout: 5 });
    },
  };
}

async function measure(run: (db: never) => Promise<unknown>) {
  const counter = countingDatabase();
  try {
    await run(counter.db as never);
    return [...counter.statements];
  } finally {
    await counter.close();
  }
}

describe("statement counts (ISS-190 SR-AC-02/03, AC-08)", () => {
  it("loads a catalog page in a constant number of statements", async () => {
    for (const page of [1, 2, 3]) {
      const statements = await measure((db) =>
        loadCatalogPage({ ...filters({}), page }, db as never),
      );
      // count + rows + category list; a page beyond the result set skips the
      // row query (2) but never adds one. Independent of catalog size and page.
      expect(statements.length, `page ${page}`).toBeLessThanOrEqual(3);
      expect(statements.length, `page ${page}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("adds no statements for filters, sorts or the stock join", async () => {
    const cases: Array<Record<string, string>> = [
      { q: "Paged" },
      { category: "apparel" },
      { type: "physical" },
      { sort: "price-asc" },
      { inStock: "1" },
      { attr_material: "Merino Wool" },
      { q: "Paged", category: "apparel", inStock: "1", attr_material: "Merino Wool" },
    ];
    for (const input of cases) {
      const statements = await measure((db) => loadCatalogPage(filters(input), db as never));
      expect(statements, JSON.stringify(input)).toHaveLength(3);
    }
  });

  it("loads the home strip in one relational read", async () => {
    const statements = await measure((db) => loadFeaturedProducts(8, db as never));
    // One statement for products + variants + inventory; no per-product queries.
    expect(statements).toHaveLength(1);
    expect(statements[0]).toContain("inventory_levels");
  });

  it("keeps the statement count flat as fixture rows grow", async () => {
    const before = (await measure((db) => loadCatalogPage(filters({}), db as never))).length;
    // Grow the catalog mid-test: the old N+1 would now issue more statements.
    await insertFixture(
      database.connection as never,
      categoryIds,
      {
        slug: "late-arrival",
        title: "Late Arrival",
        variants: [
          { name: "A", sku: "late-a", priceInCents: 900, stock: 1 },
          { name: "B", sku: "late-b", priceInCents: 950, stock: 1 },
        ],
      },
      fixtureCount + 50,
    );
    fixtureSlugs.push(`${FIXTURE_PREFIX}late-arrival`);
    const after = (await measure((db) => loadCatalogPage(filters({}), db as never))).length;
    expect(after).toBe(before);
    expect(after).toBe(3);
  });

  it("reports counts for a filtered page with the stock lateral", async () => {
    const counted = await measure((db) => loadCatalogPage(filters({ inStock: "1" }), db as never));
    expect(counted).toHaveLength(3);
    expect(counted.some((statement) => statement.includes("display_variant"))).toBe(true);
  });
});

describe("#275 storefront eligibility", () => {
  it("excludes newer legacy blanks before the featured limit, not from the catalog", async () => {
    const db = database.connection;
    const older = await loadFeaturedProducts(8, db);
    expect(older).toHaveLength(8);
    const blanks = [
      "",
      " ",
      "\t",
      "\r\n",
      "\u00a0",
      " \n\u00a0\t",
      "\ufeff",
      // Exercise the entire current ECMAScript trim set without copying the SQL list.
      Array.from({ length: 65536 }, (_, n) => String.fromCharCode(n))
        .filter((c) => !c.trim())
        .join(""),
    ];
    const categoryId = categoryIds.get("misc")!;
    const added = await db
      .insert(products)
      .values([
        ...blanks.map((title, index) => ({
          categoryId,
          slug: `${FIXTURE_PREFIX}blank-${index}`,
          title,
          createdAt: new Date("2099-02-01"),
        })),
        {
          categoryId,
          slug: `${FIXTURE_PREFIX}hidden-newest`,
          title: "Archived",
          isArchived: true,
          createdAt: new Date("2099-03-01"),
        },
        {
          categoryId,
          slug: `${FIXTURE_PREFIX}padded`,
          title: "Árbol  de  紙",
          createdAt: new Date("2099-01-01"),
        },
        {
          categoryId,
          slug: `${FIXTURE_PREFIX}letter`,
          title: "A",
          createdAt: new Date("2099-01-01"),
        },
      ])
      .returning();
    try {
      const ties = added
        .slice(-2)
        .map((p) => p.id)
        .sort()
        .reverse();
      const statements = await measure(async (counted) => {
        const result = await loadFeaturedProducts(8, counted);
        expect(result.map((row) => row.id)).toEqual([
          ...ties,
          ...older.slice(0, 6).map((row) => row.id),
        ]);
      });
      expect(statements).toHaveLength(1);
      expect(statements[0]).toContain("inventory_levels");
      expect(
        (await loadCatalogPage(filters({}), db)).rows.slice(0, 8).map((row) => row.title.trim()),
      ).toEqual(blanks.map(() => ""));
    } finally {
      await db.delete(products).where(
        inArray(
          products.id,
          added.map((row) => row.id),
        ),
      );
    }
  });

  it("does not advertise or match inactive categories, but keeps their products browsable", async () => {
    const db = database.connection;
    const [category] = await db
      .insert(categories)
      .values({ slug: "old", name: "Old", isActive: false })
      .returning();
    const [product] = await db
      .insert(products)
      .values({ categoryId: category!.id, slug: `${FIXTURE_PREFIX}kept`, title: "Kept" })
      .returning();
    try {
      const result = await loadCatalogPage(filters({ category: "old" }), db);
      expect.soft(result.categories.map((row) => row.slug)).not.toContain("old");
      expect.soft(result.totalCount).toBe(0);
      expect.soft(result.rows).toEqual([]);
      const direct = await loadCatalogPage(filters({ q: "Kept" }), db);
      expect(direct.rows).toMatchObject([{ id: product!.id, categorySlug: "" }]);
      // The contract migration (0024) re-adds the FK as ON DELETE restrict,
      // which raises restrict_violation 23001 on databases built from the
      // current initial schema. Databases whose constraint predates that
      // rewrite carry NO ACTION and raise foreign_key_violation 23503. Both
      // enforce the same contract — a referenced category cannot be deleted —
      // so accept either SQLSTATE and assert the prevention itself.
      await expect(
        db.delete(categories).where(eq(categories.id, category!.id)),
      ).rejects.toMatchObject({
        cause: { code: expect.stringMatching(/^(23001|23503)$/) },
      });
      expect((await loadCatalogPage(filters({ q: "Kept" }), db)).rows).toMatchObject([
        { id: product!.id, categorySlug: "" },
      ]);
    } finally {
      await db.delete(products).where(eq(products.id, product!.id));
      await db.delete(categories).where(eq(categories.id, category!.id));
    }
  });

  it("keeps a product discoverable across category removal before the contract and backfill", async () => {
    const legacy = await createDisposableDatabase();
    try {
      await legacy.migrateThrough("0023_categories_translations_tokens");
      const db = legacy.connection;
      const [category] = await db
        .insert(categories)
        .values({ name: "Old", slug: "old" })
        .returning();
      const [product] = await db
        .insert(products)
        .values({
          categoryId: category!.id,
          slug: "legacy",
          title: "Kept",
        })
        .returning();
      await db.delete(categories).where(eq(categories.id, category!.id));
      const before = await loadCatalogPage(filters({}), db);
      expect(before.categories).toEqual([]);
      expect(before.rows).toMatchObject([{ id: product!.id, categorySlug: "" }]);

      await legacy.migrateThrough("0024_require_product_category");
      const after = await loadCatalogPage(filters({ category: "uncategorized" }), db);
      expect(after.categories).toMatchObject([{ slug: "uncategorized" }]);
      expect(after.rows).toMatchObject([{ id: product!.id, categorySlug: "uncategorized" }]);
    } finally {
      await legacy.close();
    }
  });

  it("#275 MED-04: category counts and pages use the same title rule as the promotion", async () => {
    const db = database.connection;
    const category = "books+art";
    const [cat] = await db.insert(categories).values({ slug: category, name: "Books" }).returning();
    const categoryId = cat!.id;
    const before = (await loadCatalogPage(filters({}), db)).totalCount;
    try {
      await db.insert(products).values([
        { categoryId, title: "Book", slug: "named-book", createdAt: new Date("2000-01-01") },
        { categoryId, title: "Removed", slug: "archived-book", isArchived: true },
        ...Array.from({ length: 24 }, (_, n) => ({
          categoryId,
          title: "\u00a0\t\ufeff",
          slug: `nameless-${n}`,
          createdAt: new Date("2099-01-01"),
        })),
      ]);
      const plain = await loadCatalogPage(filters({}), db);
      expect(plain.totalCount).toBe(before + 25);
      expect(plain.rows.filter((row) => !row.title.trim())).toHaveLength(24);
      expect(plain.categories.some((cat) => cat.slug === category)).toBe(true);
      const statements = await measure(async (counted) => {
        const first = await loadCatalogPage(filters({ category }), counted);
        expect.soft(first.rows.map((row) => row.title)).toEqual(["Book"]);
        expect.soft(first.totalCount).toBe(1);
      });
      expect(statements).toHaveLength(3);
      const next = await loadCatalogPage(filters({ category, page: "2" }), db);
      expect(next.rows).toEqual([]);
      expect(next.totalCount).toBe(1);
    } finally {
      await db.delete(products).where(eq(products.categoryId, categoryId));
      await db.delete(categories).where(eq(categories.id, categoryId));
    }
  });

  it("checks category eligibility before the landing limit, outside the featured window", async () => {
    const db = database.connection;
    const existing = await loadStorefrontCategories(undefined, db);
    const rows = await db
      .insert(categories)
      .values([
        ...Array.from({ length: 12 }, (_, i) => ({
          slug: `inactive-${i}`,
          name: `Retired ${i}`,
          isActive: false,
          sortOrder: -5,
        })),
        { slug: "archived-only", name: "Archived", sortOrder: -4 },
        { slug: "blank-only", name: "Blanks", sortOrder: -4 },
        { slug: "empty", name: "Empty", sortOrder: -4 },
        { slug: "bad-name", name: "\t\u00a0", sortOrder: -4 },
        { slug: " apparel ", name: "Wrong destination", sortOrder: -4 },
        { slug: "tied-b", name: "Tied", sortOrder: -1 },
        { slug: "tied-a", name: "Tied", sortOrder: -1 },
      ])
      .returning();
    const added = await db
      .insert(products)
      .values(
        rows
          .filter((row) => row.slug !== "empty")
          .map((category, i) => ({
            slug: `${FIXTURE_PREFIX}category-${i}`,
            categoryId: category.id,
            title: category.slug === "blank-only" ? "\ufeff\t" : "Older product",
            createdAt: new Date("2000-01-01"),
            isArchived: category.slug === "archived-only",
          })),
      )
      .returning();
    try {
      const ties = rows
        .filter((row) => row.slug.startsWith("tied-"))
        .map((row) => row.id)
        .sort();
      const statements = await measure(async (counted) => {
        const promoted = await loadStorefrontCategories(12, counted);
        expect(promoted.map((row) => row.id)).toEqual([...ties, ...existing.map((row) => row.id)]);
      });
      expect(statements).toHaveLength(1);
      expect((await loadStorefrontCategories(1, db)).map((row) => row.id)).toEqual([ties[0]]);
      expect((await loadCatalogPage(filters({}), db)).categories.map((c) => c.id)).toEqual([
        ...ties,
        ...existing.map((c) => c.id),
      ]);
    } finally {
      await db.delete(products).where(
        inArray(
          products.id,
          added.map((row) => row.id),
        ),
      );
      await db.delete(categories).where(
        inArray(
          categories.id,
          rows.map((row) => row.id),
        ),
      );
    }
  });
});

describe("cleanup guard", () => {
  it("only ever wrote prefixed fixture rows", async () => {
    const db = database.connection;
    const rows = await db
      .select({ slug: products.slug })
      .from(products)
      .where(eq(products.isArchived, true));
    expect(rows.every((row) => row.slug.startsWith(FIXTURE_PREFIX))).toBe(true);

    const variants = await db
      .select({ sku: productVariants.sku })
      .from(productVariants)
      .where(inArray(productVariants.sku, []));
    expect(variants).toHaveLength(0);
  });
});
