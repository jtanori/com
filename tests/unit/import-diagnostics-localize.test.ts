import { describe, expect, it } from "vitest";
import enMessages from "../../messages/en.json";
import esMxMessages from "../../messages/es-MX.json";
import type { ImportIssue } from "@/modules/catalog/import/contract";
import {
  IMPORT_DIAGNOSTIC_NAMESPACE,
  localizeImportIssues,
} from "@/modules/catalog/import/localize";
import { IMPORT_DIAGNOSTIC_CODES } from "@/modules/catalog/import/diagnostics";

const en = enMessages.ApiImport as Record<string, string>;
const es = esMxMessages.ApiImport as Record<string, string>;

const issue = (overrides: Partial<ImportIssue>): ImportIssue => ({
  row: 2,
  field: "price",
  code: "field_invalid",
  message: "",
  ...overrides,
});

describe("Import diagnostic localization (API-I18N-AC-03)", () => {
  it("renders the catalog sentence for the requested locale", () => {
    const [english] = localizeImportIssues([issue({ params: { value: "abc" } })], en, es);
    const [spanish] = localizeImportIssues([issue({ params: { value: "abc" } })], es, en);
    expect(english!.message).toBe(en.field_invalid!.replace("{value}", "abc"));
    expect(spanish!.message).toBe(es.field_invalid!.replace("{value}", "abc"));
    expect(english!.message).not.toBe(spanish!.message);
  });

  it("keeps row, field, code and params untouched", () => {
    const [localized] = localizeImportIssues(
      [issue({ row: 7, field: "variants.price", code: "price_invalid", params: { value: "x" } })],
      es,
      en,
    );
    expect(localized).toMatchObject({
      row: 7,
      field: "variants.price",
      code: "price_invalid",
      params: { value: "x" },
    });
    expect(localized!.message.length).toBeGreaterThan(0);
  });

  it("degrades an unknown or missing code to the neutral diagnostic", () => {
    const [unknownCode] = localizeImportIssues(
      [issue({ code: "code_from_a_newer_parser", message: "" })],
      en,
      es,
    );
    expect(unknownCode!.message).toBe(en.unknown);

    // No params and no code at all — still never an empty string.
    const [bare] = localizeImportIssues([issue({ code: undefined })], es, en);
    expect(bare!.message).toBe(es.unknown);
  });

  it("falls back to the store-default catalog when the locale has no entry", async () => {
    const missingInSpanish = Object.fromEntries(
      Object.entries(es).filter(([key]) => key !== "field_required"),
    );
    const [localized] = localizeImportIssues(
      [issue({ code: "field_required", field: "title" })],
      missingInSpanish,
      en,
    );
    expect(localized!.message).toBe(en.field_required);
  });

  it("never renders a parameter that the template does not declare", () => {
    const [localized] = localizeImportIssues(
      [
        issue({
          code: "field_required",
          params: {
            email: "buyer@example.com",
            message: "internal stack trace",
            token: "preview-token-value",
          },
        }),
      ],
      en,
      es,
    );
    expect(localized!.message).toBe(en.field_required);
    expect(localized!.message).not.toContain("buyer@example.com");
    expect(localized!.message).not.toContain("internal stack trace");
    expect(localized!.message).not.toContain("preview-token-value");
  });

  it("leaves an undeclared run of braces alone rather than dropping text", () => {
    const catalog = { ...en, field_required: "Title is required {notAValue}" };
    const [localized] = localizeImportIssues([issue({ code: "field_required" })], catalog, en);
    expect(localized!.message).toBe("Title is required {notAValue}");
  });

  it("renders every shipped diagnostic code in both languages", () => {
    for (const code of IMPORT_DIAGNOSTIC_CODES) {
      const [english] = localizeImportIssues([issue({ code })], en, es);
      const [spanish] = localizeImportIssues([issue({ code })], es, en);
      expect(english!.message, code).not.toBe("");
      expect(english!.message, code).not.toBe(en.unknown);
      expect(spanish!.message, code).not.toBe("");
      expect(spanish!.message, code).not.toBe(es.unknown);
    }
  });

  it("names the namespace the catalogs define", () => {
    expect(IMPORT_DIAGNOSTIC_NAMESPACE).toBe("ApiImport");
    expect(enMessages).toHaveProperty(IMPORT_DIAGNOSTIC_NAMESPACE);
    expect(esMxMessages).toHaveProperty(IMPORT_DIAGNOSTIC_NAMESPACE);
  });

  it("keeps placeholders identical across languages", () => {
    const placeholders = (value: string) => (value.match(/\{[A-Za-z0-9_]+\}/g) ?? []).sort();
    for (const code of IMPORT_DIAGNOSTIC_CODES) {
      expect(placeholders(en[code] ?? ""), code).toEqual(placeholders(es[code] ?? ""));
    }
  });
});
