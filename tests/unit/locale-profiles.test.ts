import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

// Reset ESM singletons to exercise the same imports as a fresh build. The
// production matrix also rebuilds; changing a cookie cannot change the profile.
function profile(locales?: string, prefix?: string) {
  vi.resetModules();
  vi.stubEnv("LOCALES", undefined);
  vi.stubEnv("DEFAULT_LOCALE", undefined);
  vi.stubEnv("NEXT_PUBLIC_STOREFRONT_LOCALES", locales);
  vi.stubEnv("NEXT_PUBLIC_LOCALE_PREFIX", prefix);
  vi.stubEnv("APP_URL", "https://shop.test");
  vi.stubEnv("HEADLESS_STOREFRONT_ONLY", "false");
  vi.stubEnv("MAINTENANCE_MODE", "false");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const origin = "https://shop.test";
function request(path: string, preference: string) {
  return new NextRequest(origin + path, {
    headers: { cookie: `NEXT_LOCALE=${preference}`, "accept-language": preference },
  });
}

it.each([
  ["", "always"],
  [" ", "never"],
  ["en,", "always"],
  ["en,en", "never"],
  ["en,es-MX", "never"],
  ["es-MX,en", "never"],
  ["es-MX,en", "always"],
  ["es", "always"],
  ["en,fr", "always"],
  ["en", ""],
  ["en", "as-needed"],
  ["es-MX", "false"],
])("rejects invalid locale/prefix settings %j / %j", async (locales, prefix) => {
  profile(locales, prefix);
  await expect(import("@/i18n/routing")).rejects.toThrow(/NEXT_PUBLIC_/);
});

it("defaults to both prefixed locales, English by default, with negotiation", async () => {
  profile();
  const { routing } = await import("@/i18n/routing");
  expect(routing).toMatchObject({
    locales: ["en", "es-MX"],
    defaultLocale: "en",
    localePrefix: "always",
  });
  const { buildPageMetadata } = await import("@/modules/seo/metadata");
  expect(
    buildPageMetadata({ locale: "es-MX", path: "/", title: "Tienda" }).openGraph,
  ).toMatchObject({
    locale: "es_MX",
    alternateLocale: ["en_US"],
  });
  const { default: middleware } = await import("@/middleware");
  expect(middleware(request("/catalog?q=tv", "es-MX")).headers.get("location")).toBe(
    `${origin}/es-MX/catalog?q=tv`,
  );
});

for (const locale of ["en", "es-MX"] as const) {
  const other = locale === "en" ? "es-MX" : "en";
  for (const mode of ["always", "never"] as const) {
    const prefix = mode === "always" ? `/${locale}` : "";
    describe(`${locale} alone (${mode})`, () => {
      it("uses one canonical public path for metadata, pagination, email and API documentation", async () => {
        profile(locale, mode);
        const { routing } = await import("@/i18n/routing");
        expect(routing).toMatchObject({
          locales: [locale],
          defaultLocale: locale,
          localePrefix: mode,
        });
        const { buildPageMetadata, localePath } = await import("@/modules/seo/metadata");
        const { catalogPageHref, catalogCategoryHref, parseCatalogFilters } =
          await import("@/modules/catalog/browse-filters");
        const { buildUnsubscribeUrl } = await import("@/modules/marketing/unsubscribe-token");
        const { buildAgentSpec } = await import("@/modules/api/agent-spec");
        expect(localePath(locale, "/")).toBe(prefix || "/");
        expect(localePath(other, "/cart/")).toBe(`${prefix}/cart`);
        expect(localePath(locale, "/checkout?payment=payment_failed#message")).toBe(
          `${prefix}/checkout?payment=payment_failed#message`,
        );
        expect(localePath("//elsewhere.test", "/login")).toBe(`${prefix}/login`);
        for (const path of ["https://elsewhere.test/", "//elsewhere.test/", "/\\elsewhere.test/"]) {
          expect(() => localePath(locale, path)).toThrow(/local page path/);
        }
        const canonical = origin + prefix + "/catalog";
        const meta = buildPageMetadata({ locale, path: "/catalog", title: "Catalog" });
        expect(meta.alternates).toEqual({
          canonical,
          languages: { [locale]: canonical, "x-default": canonical },
        });
        expect(meta.openGraph).toMatchObject({
          url: canonical,
          locale: locale === "en" ? "en_US" : "es_MX",
        });
        expect(meta.openGraph).not.toHaveProperty("alternateLocale");
        const page = new URL(
          catalogPageHref(locale, parseCatalogFilters({ q: "libro & té" }), 2),
          origin,
        );
        expect(page.pathname).toBe(`${prefix}/catalog`);
        expect(Object.fromEntries(page.searchParams)).toMatchObject({ q: "libro & té", page: "2" });
        expect(catalogCategoryHref(locale, "a & b")).toBe(`${prefix}/catalog?category=a+%26+b`);
        expect(buildAgentSpec(origin)).toContain(`${origin}${prefix}/admin`);
        const unsubscribe = buildUnsubscribeUrl({
          baseUrl: origin + "/",
          locale,
          email: "subscriber@example.test",
          consentVersion: "test",
          secret: "test-only",
        });
        expect(new URL(unsubscribe!).pathname).toBe(`${prefix}/unsubscribe`);
      });
      it("rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query", async () => {
        profile(locale, mode);
        const { default: middleware } = await import("@/middleware");
        const query = "?q=t%C3%A9+tv&filter=1&filter=2";
        for (const suffix of ["%61pi/health", "spec", "_next", "%2F%2Fother.test", locale, other]) {
          const rejected = middleware(request(`/${locale}/${suffix}`, other));
          expect(rejected.status).toBe(404);
          expect(rejected.headers.has("location")).toBe(false);
        }
        for (const path of [
          "/",
          "/catalog",
          "/products/book",
          "/admin",
          "/account/verify-email",
          "/cart",
          "/checkout",
        ]) {
          const tail = path === "/" ? "" : path;
          const legacy = `/${locale}${tail}`;
          const canonical = prefix + tail || "/";
          const from = mode === "never" ? legacy : path;
          const redirect = middleware(request(from + query, other));
          expect(redirect.status).toBe(mode === "never" ? 308 : 307);
          expect(new URL(redirect.headers.get("location")!, origin).href).toBe(
            origin + canonical + query,
          );
          const rendered = middleware(request(canonical + query, other));
          expect(rendered.status).toBe(200);
          expect(rendered.headers.get("location")).toBeNull();
          expect(rendered.headers.get("x-middleware-request-x-next-intl-locale")).toBe(locale);
          expect(rendered.headers.get("set-cookie")).toBeNull();
          expect(rendered.headers.get("link")).toBeNull();
          if (!prefix)
            expect(new URL(rendered.headers.get("x-middleware-rewrite")!).pathname).toBe(legacy);
          expect(middleware(request(`/${other}${tail}`, other)).status).toBe(404);
          if (mode === "never") {
            for (const alias of [legacy, tail].filter(Boolean)) {
              const withSlash = middleware(request(`${alias}/${query}`, other));
              expect(withSlash.status).toBe(308);
              expect(withSlash.headers.get("location")).toBe(origin + canonical + query);
            }
          }
        }
      });
      it("keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes", async () => {
        profile(locale, mode);
        const { default: middleware } = await import("@/middleware");
        const run = (path: string) => middleware(request(path, other));
        for (const path of ["/api/health", "/api/v1/cart", "/spec", "/spec/agent"]) {
          const response = run(path);
          expect(response.status).toBe(200);
          expect(response.headers.has("location")).toBe(false);
          expect(response.headers.has("x-middleware-rewrite")).toBe(false);
        }
        vi.stubEnv("HEADLESS_STOREFRONT_ONLY", "true");
        expect(run(`${prefix}/catalog`).status).toBe(404);
        expect(run(`/${locale}/catalog/`).status).toBe(404);
        for (const path of ["/login", "/admin", "/account/verify-email"])
          expect(run(prefix + path).status).toBe(200);
        vi.stubEnv("HEADLESS_STOREFRONT_ONLY", "false");
        vi.stubEnv("MAINTENANCE_MODE", "true");
        expect(run(`${prefix}/catalog`).status).toBe(503);
        expect(run(`/${locale}/catalog/`).status).toBe(503);
        expect(run("/api/v1/cart").status).toBe(503);
        for (const path of ["/login", "/admin", "/owner-setup"])
          expect(run(prefix + path).status).toBe(200);
        const status = run(`${prefix}/status`);
        expect(status.status).toBe(200);
        expect(status.headers.get("x-middleware-request-x-status-route")).toBe("1");
        expect(status.headers.get("x-middleware-request-x-nonce")).toBeTruthy();
      });
    });
  }
}

// Legacy page lists remain a build input only until an explicit public list
// is supplied. Neither path ever restricts the API's message catalogs.
async function profileWith(locales: string, defaultLocale: string) {
  profile();
  vi.stubEnv("LOCALES", locales);
  vi.stubEnv("DEFAULT_LOCALE", defaultLocale);
  const { storefront } = await import("@/i18n/paths");
  const localesModule = await import("@/i18n/locales");
  return { storefront, localesModule };
}

describe("Page profiles and message locales (API-I18N-AC-01)", () => {
  it("serves both pages and both catalogs in the bilingual profile", async () => {
    const { storefront, localesModule } = await profileWith("en,es-MX", "en");
    expect(storefront.locales).toEqual(["en", "es-MX"]);
    expect(storefront.defaultLocale).toBe("en");
    expect(localesModule.MESSAGE_LOCALES).toEqual(["en", "es-MX"]);
  });

  it("keeps both message catalogs available in an es-MX-only page profile", async () => {
    const { storefront, localesModule } = await profileWith("es-MX", "es-MX");
    expect(storefront.locales).toEqual(["es-MX"]);
    expect(storefront.defaultLocale).toBe("es-MX");
    // The page profile narrowed, the API contract did not.
    expect(localesModule.MESSAGE_LOCALES).toEqual(["en", "es-MX"]);
  });

  it("keeps both message catalogs available in an en-only page profile", async () => {
    const { storefront, localesModule } = await profileWith("en", "en");
    expect(storefront.locales).toEqual(["en"]);
    expect(localesModule.MESSAGE_LOCALES).toEqual(["en", "es-MX"]);
  });

  it("resolves the request locale independently of the page profile", async () => {
    const { localesModule } = await profileWith("es-MX", "es-MX");
    // An English API client still gets English even though the storefront is
    // Spanish-only: page availability must not decide the response language.
    expect(localesModule.resolveMessageLocale({ acceptLanguage: "en-US,en;q=0.9" })).toBe("en");
    expect(localesModule.resolveMessageLocale({ query: "en" })).toBe("en");
    // Nobody asked: the store default applies, so this Spanish-only shop answers
    // its own language rather than English.
    expect(localesModule.resolveMessageLocale({})).toBe("es-MX");
  });

  it("rejects a page profile that names a locale without a catalog", async () => {
    const { storefront, localesModule } = await profileWith("en,fr", "en");
    expect(storefront.locales).toEqual(["en"]);
    expect(localesModule.MESSAGE_LOCALES).toEqual(["en", "es-MX"]);
  });

  it("falls back to the shipped default when DEFAULT_LOCALE is unknown", async () => {
    const { storefront, localesModule } = await profileWith("en,es-MX", "fr");
    expect(localesModule.resolveMessageLocale({})).toBe("en");
    expect(storefront.defaultLocale).toBe("en");
  });

  it("keeps a single-language default inside its own profile", async () => {
    const { storefront, localesModule } = await profileWith("es-MX", "es-MX");
    expect(storefront.locales).toContain(storefront.defaultLocale);
    expect(localesModule.resolveMessageLocale({})).toBe(storefront.defaultLocale);
  });
});

it.each(["always", "never"])(
  "uses the compiled default but keeps both API catalogs under %s",
  async (prefix) => {
    profile("es-MX", prefix);
    vi.stubEnv("LOCALES", "en");
    vi.stubEnv("DEFAULT_LOCALE", "en");
    const { routing } = await import("@/i18n/routing");
    const { resolveMessageLocale } = await import("@/i18n/locales");
    expect(routing).toMatchObject({
      locales: ["es-MX"],
      defaultLocale: "es-MX",
      localePrefix: prefix,
    });
    expect(resolveMessageLocale({})).toBe("es-MX");
    expect(resolveMessageLocale({ query: "en" })).toBe("en");
  },
);
