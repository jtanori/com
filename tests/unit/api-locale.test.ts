import { afterAll, describe, expect, it, vi } from "vitest";

// These cases assert both languages in the prefixed starter. Pin it before
// importing the profile singleton and release it for the next suite.
vi.hoisted(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_STOREFRONT_LOCALES", "en,es-MX");
  vi.stubEnv("NEXT_PUBLIC_LOCALE_PREFIX", "always");
  vi.stubEnv("DEFAULT_LOCALE", "en");
});
afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
import { NextRequest } from "next/server";
import enMessages from "../../messages/en.json";
import esMxMessages from "../../messages/es-MX.json";
import {
  DEFAULT_MESSAGE_LOCALE,
  LOCALE_COOKIE_NAME,
  MESSAGE_LOCALES,
  defaultMessageLocale,
  negotiateAcceptLanguage,
  parseAcceptLanguage,
  parseExplicitLocale,
  resolveMessageLocale,
} from "@/i18n/locales";
import { readPageProfile } from "@/i18n/profile";
import { storefront } from "@/i18n/paths";
import {
  API_ERROR_CODES,
  API_ERROR_NAMESPACE,
  translateApiError,
  translateApiErrorSync,
} from "@/modules/api/error-codes";
import { requestLocale, toErrorResponse } from "@/app/api/v1/_lib/http";
import { ApiError } from "@/app/api/v1/_lib/http";

const en = enMessages.ApiErrors as Record<string, string>;
const es = esMxMessages.ApiErrors as Record<string, string>;

function request(
  query = "",
  headers: Record<string, string> = {},
  path = "/api/v1/catalog/products",
) {
  return new NextRequest(`https://shop.test${path}${query}`, { headers });
}

describe("API locale precedence (API-I18N-AC-01)", () => {
  it("prefers an explicit supported query value, case-insensitively", () => {
    expect(parseExplicitLocale("es-MX")).toBe("es-MX");
    expect(parseExplicitLocale("ES-mx")).toBe("es-MX");
    expect(parseExplicitLocale(" en ")).toBe("en");
  });

  it("ignores unsupported or malformed explicit values instead of failing", () => {
    for (const value of ["es", "fr", "en-US", "", "  ", "x".repeat(40), null, undefined]) {
      expect(parseExplicitLocale(value), String(value)).toBeNull();
    }
  });

  it("resolves query over cookie over Accept-Language over the default", () => {
    expect(
      resolveMessageLocale({
        query: "es-MX",
        cookie: "en",
        acceptLanguage: "en-US,en;q=0.9",
      }),
    ).toBe("es-MX");

    expect(
      resolveMessageLocale({ query: "fr", cookie: "es-MX", acceptLanguage: "en-US,en;q=0.9" }),
    ).toBe("es-MX");

    expect(
      resolveMessageLocale({ query: null, cookie: null, acceptLanguage: "es-MX,es;q=0.8" }),
    ).toBe("es-MX");

    expect(resolveMessageLocale({})).toBe(DEFAULT_MESSAGE_LOCALE);
  });

  it("negotiates Accept-Language with exact match, then primary subtag, then q order", () => {
    expect(negotiateAcceptLanguage("es-MX")).toBe("es-MX");
    expect(negotiateAcceptLanguage("es")).toBe("es-MX");
    expect(negotiateAcceptLanguage("es-419,es;q=0.8")).toBe("es-MX");
    expect(negotiateAcceptLanguage("en-GB,en;q=0.9,es;q=0.5")).toBe("en");
    // q=0 means "not acceptable" and must never win.
    expect(negotiateAcceptLanguage("es-MX;q=0,en;q=0.4")).toBe("en");
    expect(negotiateAcceptLanguage("*,en;q=0.1")).toBe("en");
    expect(negotiateAcceptLanguage("de-DE,fr;q=0.5")).toBeNull();
    expect(negotiateAcceptLanguage("")).toBeNull();
    expect(negotiateAcceptLanguage(null)).toBeNull();
  });

  it("parses junk quality values without throwing", () => {
    expect(parseAcceptLanguage("en;q=abc,es-MX;q=0.7")).toEqual([
      { tag: "en", quality: 0 },
      { tag: "es-MX", quality: 0.7 },
    ]);
    expect(parseAcceptLanguage(",")).toEqual([]);
  });

  it("reads the same precedence from a real request object", () => {
    expect(requestLocale(request("?locale=es-MX"))).toBe("es-MX");
    expect(requestLocale(request("", { cookie: `${LOCALE_COOKIE_NAME}=es-MX` }))).toBe("es-MX");
    expect(requestLocale(request("", { "accept-language": "es-MX,es;q=0.9" }))).toBe("es-MX");
    expect(requestLocale(request("?locale=fr", { "accept-language": "en-US" }))).toBe("en");
    expect(requestLocale(request("?locale=en", { "accept-language": "es-MX" }))).toBe("en");
  });

  it("keeps the message catalogs independent of the page profile", () => {
    // Both shipped catalogs remain requestable whatever pages the deployment serves.
    expect([...MESSAGE_LOCALES]).toEqual(["en", "es-MX"]);

    // The shipped profile is the bilingual storefront: both pages, both catalogs.
    const profile = readPageProfile();
    expect([...MESSAGE_LOCALES].filter((locale) => profile.locales.includes(locale))).toEqual([
      ...MESSAGE_LOCALES,
    ]);
    expect(profile.defaultLocale).toBe(defaultMessageLocale());
    expect(storefront).toEqual(profile);
  });
});

describe("API error catalog parity (API-I18N-AC-02)", () => {
  it("ships every known code in both languages", () => {
    for (const code of API_ERROR_CODES) {
      expect(en[code], `en.${code}`).toBeTypeOf("string");
      expect(es[code], `es-MX.${code}`).toBeTypeOf("string");
      expect(en[code]!.length, `en.${code} is not empty`).toBeGreaterThan(0);
      expect(es[code]!.trim().length, `es-MX.${code} is not empty`).toBeGreaterThan(0);
    }
  });

  it("has no duplicate or orphan keys between the two catalogs", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("keeps identical interpolation placeholders in both languages", () => {
    const placeholders = (value: string) => (value.match(/\{([A-Za-z0-9_]+)\}/g) ?? []).sort();
    for (const code of Object.keys(en)) {
      expect(placeholders(es[code] ?? ""), code).toEqual(placeholders(en[code] ?? ""));
    }
  });

  it("falls back to the English catalog, then to neutral text, never to exception prose", async () => {
    const unknown = await translateApiError("synthetic_missing_code", "es-MX");
    expect(unknown).toBe(es.internal_error);

    const sync = translateApiErrorSync("synthetic_missing_code", { internal_error: "fallback" });
    expect(sync).toBe("fallback");

    const neutral = translateApiErrorSync("synthetic_missing_code", {});
    expect(neutral).toBe("The request could not be completed");
  });

  it("uses each locale's own message for a known code", async () => {
    expect(await translateApiError("product_not_found", "en")).toBe(en.product_not_found);
    expect(await translateApiError("product_not_found", "es-MX")).toBe(es.product_not_found);
    // An unsupported locale resolves to the default catalog rather than failing.
    expect(await translateApiError("product_not_found", "fr")).toBe(en.product_not_found);
  });

  it("does not interpolate values that are not allowlisted by the template", async () => {
    const message = await translateApiError("product_not_found", "en", {
      id: "person@example.com",
      token: "secret-token",
    });
    expect(message).toBe(en.product_not_found);
    expect(message).not.toContain("person@example.com");
    expect(message).not.toContain("secret-token");
  });

  it("keeps status, code and details identical across languages for one error", async () => {
    const error = new ApiError(422, "consent_required", "internal");
    const english = await toErrorResponse(error, "en");
    const spanish = await toErrorResponse(error, "es-MX");
    expect(english.status).toBe(422);
    expect(spanish.status).toBe(422);
    expect(await english.json()).toMatchObject({
      error: { code: "consent_required", message: en.consent_required },
    });
    expect(await spanish.json()).toMatchObject({
      error: { code: "consent_required", message: es.consent_required },
    });
  });

  it("names the catalog namespace both catalogs actually define", () => {
    expect(API_ERROR_NAMESPACE).toBe("ApiErrors");
    expect(enMessages).toHaveProperty(API_ERROR_NAMESPACE);
    expect(esMxMessages).toHaveProperty(API_ERROR_NAMESPACE);
  });
});
