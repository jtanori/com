import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Page profile vs message catalogs (ISS-309 / ADR-046 §1).
 *
 * The API must answer in either shipped language no matter which page prefixes a
 * deployment serves. To prove that without shipping a second build, each test
 * re-imports the profile module with `LOCALES`/`DEFAULT_LOCALE` stubbed.
 */

/**
 * Re-imports the profile module under a stubbed deployment configuration. The
 * stubs stay active for the rest of the test (resolution is lazy) and are
 * released in `afterEach`.
 */
async function profileWith(locales: string, defaultLocale: string) {
  vi.resetModules();
  vi.stubEnv("LOCALES", locales);
  vi.stubEnv("DEFAULT_LOCALE", defaultLocale);
  const profile = await import("@/i18n/profile");
  const localesModule = await import("@/i18n/locales");
  return { profile, localesModule };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Page profiles and message locales (API-I18N-AC-01)", () => {
  it("serves both pages and both catalogs in the bilingual profile", async () => {
    const { profile } = await profileWith("en,es-MX", "en");
    expect(profile.pageProfile.locales).toEqual(["en", "es-MX"]);
    expect(profile.pageProfile.defaultLocale).toBe("en");
    expect(profile.apiMessageLocales()).toEqual(["en", "es-MX"]);
  });

  it("keeps both message catalogs available in an es-MX-only page profile", async () => {
    const { profile } = await profileWith("es-MX", "es-MX");
    expect(profile.pageProfile.locales).toEqual(["es-MX"]);
    expect(profile.pageProfile.defaultLocale).toBe("es-MX");
    // The page profile narrowed, the API contract did not.
    expect(profile.apiMessageLocales()).toEqual(["en", "es-MX"]);
  });

  it("keeps both message catalogs available in an en-only page profile", async () => {
    const { profile } = await profileWith("en", "en");
    expect(profile.pageProfile.locales).toEqual(["en"]);
    expect(profile.apiMessageLocales()).toEqual(["en", "es-MX"]);
  });

  it("resolves the request locale independently of the page profile", async () => {
    const { profile, localesModule } = await profileWith("es-MX", "es-MX");
    // An English API client still gets English even though the storefront is
    // Spanish-only: page availability must not decide the response language.
    expect(localesModule.resolveMessageLocale({ acceptLanguage: "en-US,en;q=0.9" })).toBe("en");
    expect(localesModule.resolveMessageLocale({ query: "en" })).toBe("en");
    // Nobody asked: the store default applies, so this Spanish-only shop answers
    // its own language rather than English.
    expect(localesModule.resolveMessageLocale({})).toBe("es-MX");
  });

  it("rejects a page profile that names a locale without a catalog", async () => {
    const { profile } = await profileWith("en,fr", "en");
    expect(profile.pageProfile.locales).toEqual(["en"]);
    expect(profile.apiMessageLocales()).toEqual(["en", "es-MX"]);
  });

  it("falls back to the shipped default when DEFAULT_LOCALE is unknown", async () => {
    const { profile } = await profileWith("en,es-MX", "fr");
    expect(profile.pageProfile.defaultLocale).toBe("en");
  });

  it("keeps a single-language default inside its own profile", async () => {
    const { profile } = await profileWith("es-MX", "es-MX");
    expect(profile.pageProfile.locales).toContain(profile.pageProfile.defaultLocale);
  });
});
