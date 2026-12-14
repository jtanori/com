import { test, expect, type Page, type Response } from "@playwright/test";
import postgres from "postgres";
import { assertLocalTestDatabase } from "./helpers/db-target";
import { parseHexColor } from "../../src/themes/color-contrast";
import { BUNDLED_THEME_PRESETS } from "../../src/themes/preset-catalog";
import type { ThemeContextValue } from "../../src/themes/theme-provider";
import { waitForStreamedContent } from "./helpers/streaming";

// There is no public preset switcher in the starter. Observe the real mounted
// provider in this browser only, not a mock setter or a production test hook.
// This small React DevTools adapter is the only part tied to React's tree shape.
type ThemeTestWindow = Window & { observedTheme?: ThemeContextValue };
async function observeTheme(page: Page) {
  await page.addInitScript(() => {
    interface Node {
      memoizedProps?: { value?: ThemeContextValue };
      child?: Node;
      sibling?: Node;
    }
    function find(node?: Node): ThemeContextValue | undefined {
      for (let current = node; current; current = current.sibling) {
        const value = current.memoizedProps?.value;
        if (typeof value?.setThemeId === "function" && typeof value.setMode === "function")
          return value;
        const child = find(current.child);
        if (child) return child;
      }
    }
    Object.assign(window, {
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        supportsFiber: true,
        inject: () => 1,
        onCommitFiberRoot(_id: number, root: { current: Node }) {
          (window as ThemeTestWindow).observedTheme = find(root.current);
        },
      },
    });
  });
}

test("HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled", async ({
  page,
  baseURL,
}) => {
  const packs = process.env.THEME_PACKS?.split(",").map((name) => name.trim()) ?? [];
  const atelier = packs.includes("atelier-sample");
  const screen = packs.includes("editorial-reference");
  // A pack name need not be its preset id. Test imports against an independent
  // expectation, not whatever the server happened to register.
  const expectedPreset = process.env.E2E_EXPECTED_THEME_PRESET?.trim();
  if (expectedPreset) {
    expect(packs.filter(Boolean)).toHaveLength(1);
    expect(screen).toBe(false);
    if (atelier) expect(expectedPreset).toBe("atelier-sample");
    expect(BUNDLED_THEME_PRESETS.map(({ id }) => id)).toContain(expectedPreset);
  }
  const locked = atelier || Boolean(expectedPreset);
  const cookie = locked ? "minimal-mono" : "cyber-modern";
  const initial = expectedPreset || (atelier ? "atelier-sample" : cookie);
  const switched = locked ? initial : "warm-editorial";
  await observeTheme(page);
  async function cookies(theme: string, mode: string, density: string) {
    await page.context().addCookies([
      { name: "commerce_theme", value: theme, url: baseURL },
      { name: "commerce_theme_mode", value: mode, url: baseURL },
      { name: "commerce_theme_density", value: density, url: baseURL },
    ]);
  }
  async function check(
    theme: string,
    mode: "light" | "dark",
    density: string,
    documentResponse?: Response | null,
  ) {
    if (documentResponse !== undefined) {
      if (!documentResponse?.ok()) throw new Error("Expected a successful document response");
      const html = await documentResponse.text();
      const root = html.match(/<html\b[^>]*>/)?.[0];
      for (const [key, value] of Object.entries({ theme, mode, density })) {
        expect(root, "server HTML before hydration").toContain(`data-${key}="${value}"`);
      }
      if (atelier && !screen) expect(html).toContain('data-slot="hero"');
    }
    await waitForStreamedContent(page);
    const colors = BUNDLED_THEME_PRESETS.find((preset) => preset.id === theme)!.tokens.semantic
      .colors[mode];
    await expect
      .poll(() =>
        page.evaluate(() => {
          const current = (window as ThemeTestWindow).observedTheme;
          const root = document.documentElement;
          return {
            theme: root.dataset.theme,
            mode: root.dataset.mode,
            density: root.dataset.density,
            provider: [current?.themeId, current?.mode, current?.density],
            brand: getComputedStyle(root).getPropertyValue("--brand-primary").trim().toLowerCase(),
            background: getComputedStyle(document.body).backgroundColor,
          };
        }),
      )
      .toEqual({
        theme,
        mode,
        density,
        provider: [theme, mode, density],
        brand: colors.brandPrimary.toLowerCase(),
        background: `rgb(${parseHexColor(colors.surfacePage).join(", ")})`,
      });
    if (new URL(page.url()).pathname === "/en") {
      if (screen) await expect(page.locator('[data-screen="landing"]')).toBeVisible();
      else if (atelier) await expect(page.locator('[data-slot="hero"]')).toBeVisible();
    } else if (atelier && !screen) {
      await expect(page.locator('[data-slot="product-card"]')).not.toHaveCount(0);
    }
  }
  await cookies(cookie, "dark", "compact");
  await check(initial, "dark", "compact", await page.goto("/en"));
  // Every preset is bundled. This request would succeed if the provider only
  // validated against that allowlist while the server locked the first paint.
  const options = await page.evaluate(
    (requested) => {
      const theme = (window as ThemeTestWindow).observedTheme!;
      theme.setThemeId(requested);
      theme.setMode("light");
      theme.setDensity("comfortable");
      return theme.availableThemes.map(({ id }) => id);
    },
    locked ? "cyber-modern" : switched,
  );
  await check(switched, "light", "comfortable");
  if (locked) expect(options).toEqual([initial]);
  else expect(options).toContain("warm-editorial");
  expect(
    (await page.context().cookies()).find((item) => item.name === "commerce_theme")?.value,
  ).toBe(locked ? cookie : switched);
  await page.locator('header nav a[href="/en/catalog"]').click();
  await page.waitForURL("**/en/catalog");
  await check(switched, "light", "comfortable");
  await page.locator('header nav a[href="/en"]').click();
  await page.waitForURL("**/en");
  await check(switched, "light", "comfortable");
  await check(switched, "light", "comfortable", await page.reload());
  await cookies("unknown", "invalid", "huge");
  await check(locked ? initial : "minimal-mono", "light", "comfortable", await page.reload());
});

/**
 * Theming override (THEME_PACKS active).
 *
 * These cases require a pack at server start. Only the screens pack
 * exercises the `children`-ignoring path: a full-screen pack
 * may draw its own CatalogScreen from `props.products` and drop the route body
 * entirely.
 */

const PREFIX = "e2e-theme-paging-";

test.describe("Theming override (THEME_PACKS active)", () => {
  test.skip(!process.env.THEME_PACKS, "requires THEME_PACKS=<pack> at server start");

  test("renders the registered hero slot override", async ({ page }) => {
    // Hero slots come from slot packs; a screens pack replaces whole screens
    // and registers no slots. This case is about the pack that ships a hero.
    test.skip(
      Boolean(process.env.THEME_PACKS?.includes("editorial")),
      "a screens pack supplies no hero slot",
    );
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-slot="hero"]')).toBeVisible();
  });

  test.describe("catalog paging survives a screen override", () => {
    // Only a screens pack replaces CatalogScreen and can discard the route
    // body. These skip under the slot pack (still the default for
    // `test:e2e:theme`) and run under `npm run test:e2e:theme:screens`, which
    // re-execs this spec with THEME_PACKS=editorial-reference and a runtime
    // pack, so no rebuild is needed — packs are registered from the
    // environment at server start, not baked in at build time.
    const screensPack = Boolean(process.env.THEME_PACKS?.includes("editorial"));
    test.skip(!screensPack, "requires a screens pack (npm run test:e2e:theme:screens)");

    // 30 products seeded behind a unique prefix, browsed through `?q=` so the
    // assertions do not depend on the rest of the shared database.
    const sql = postgres(assertLocalTestDatabase("theme-override.spec.ts"), {
      max: 2,
      onnotice: () => {},
    });

    test.beforeAll(async () => {
      await cleanup();
      const [category] = await sql`
        insert into categories (name, slug)
        values (${`${PREFIX}category`}, ${`${PREFIX}category`})
        on conflict (slug) do update set name = excluded.name
        returning id`;
      for (let index = 0; index < 30; index += 1) {
        const suffix = String(index).padStart(2, "0");
        const [product] = await sql`
          insert into products (
            title, slug, description, product_type, category_id, created_at, updated_at
          )
          values (
            ${`${PREFIX}${suffix} Fixture`},
            ${`${PREFIX}${suffix}`},
            ${"Seeded by tests/e2e/theme-override.spec.ts"},
            ${"physical"},
            ${category!.id},
            ${sql`now() + (${index} || ' seconds')::interval`},
            now()
          )
          returning id`;
        if (!product) throw new Error("Missing inserted theme paging fixture");
        await sql`
          insert into product_variants (product_id, sku, name, price_in_cents, currency, is_active)
          values (${product.id}, ${`${PREFIX}sku-${suffix}`}, 'Default', 1000, 'USD', true)`;
      }
    });

    test.afterAll(async () => {
      await cleanup();
      await sql.end();
    });

    test("page 1 keeps the footer and reaches the products past the window", async ({ page }) => {
      await page.goto(`/en/catalog?q=${PREFIX}`, { waitUntil: "domcontentloaded" });

      // The override really is in charge: it draws its own catalog markup.
      // `.first()` because the route body is still in the DOM as the
      // (hidden) fallback the override discarded.
      await expect(page.locator('[data-screen="catalog"]').first()).toBeVisible();

      // ...and the route's footer is still there, as a sibling of the screen.
      // `.filter({ visible: true })` skips the copy the discarded fallback
      // still contributes to the DOM.
      const footer = page.getByTestId("catalog-pagination").filter({ visible: true });
      await expect(footer).toBeVisible();
      await expect(footer.getByRole("link", { name: "Next page" })).toBeVisible();

      await footer.getByRole("link", { name: "Next page" }).click();
      await page.waitForURL((url) => url.searchParams.get("page") === "2");

      // The last six products are reachable — the exact failure mode of
      // dropping the footer: 30 products, a 24-row page, and no way to page.
      await expect(page.locator(`text=${PREFIX}05 Fixture`)).toBeVisible();
      await expect(page.locator(`text=${PREFIX}00 Fixture`)).toBeVisible();
      await expect(page.getByTestId("catalog-pagination").filter({ visible: true })).toBeVisible();
    });

    test("an out-of-range page still offers a way back", async ({ page }) => {
      await page.goto(`/en/catalog?q=${PREFIX}&page=9`, { waitUntil: "domcontentloaded" });

      await expect(page.locator('[data-screen="catalog"]').first()).toBeVisible();

      // The recovery EmptyState lives in the route body, which the override
      // discards — so the footer must carry the return trip on its own.
      const footer = page.getByTestId("catalog-pagination").filter({ visible: true });
      await expect(footer).toBeVisible();

      // Page 1, not page 8: `?page=` is capped coerced input, so no product
      // exists at 8 either and stepping down one page at a time would walk
      // thousands of empty pages.
      const recovery = footer.getByTestId("catalog-recovery");
      await expect(recovery).toBeVisible();
      await expect(recovery).toHaveAttribute("href", `/en/catalog?q=${PREFIX}`);

      await recovery.click();
      await page.waitForURL((url) => !url.searchParams.has("page"));
      await expect(page.locator(`text=${PREFIX}29 Fixture`)).toBeVisible();
    });

    async function cleanup() {
      await sql`delete from products where slug like ${`${PREFIX}%`}`;
    }
  });
});
