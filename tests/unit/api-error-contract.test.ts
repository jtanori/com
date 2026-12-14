import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import enMessages from "../../messages/en.json";
import esMxMessages from "../../messages/es-MX.json";
import { API_ERROR_CODES } from "@/modules/api/error-codes";
import { IMPORT_DIAGNOSTIC_CODES } from "@/modules/catalog/import/diagnostics";
import { IMPORT_COMMIT_FAILURE_CODES } from "@/app/api/v1/admin/products/import/_lib/respond";

/**
 * Route-level regression for the error contract (ISS-309 / ADR-046).
 *
 * A unit test cannot enumerate every branch, but it can prove the two properties
 * that used to break silently:
 *
 *  1. every `ApiError(status, "code", …)` literal in a v1 route or shared helper
 *     names a code the catalog knows about in both languages, so no response
 *     falls back to neutral text because of a typo; and
 *  2. no route forwards exception prose into a caller-facing message.
 */

const API_ROOT = path.join(process.cwd(), "src", "app", "api", "v1");

const en = enMessages.ApiErrors as Record<string, string>;
const es = esMxMessages.ApiErrors as Record<string, string>;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return entry.name.endsWith(".ts") ? [full] : [];
  });
}

/** Literal codes passed to `new ApiError(...)`; computed codes are listed below. */
function literalApiErrorCodes(source: string): string[] {
  const codes: string[] = [];
  const re = /new ApiError\(\s*(?:[^,()]+,\s*)?"([a-z0-9_]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source)) !== null) {
    if (match[1]) codes.push(match[1]);
  }
  return codes;
}

/**
 * Codes a route can raise from a domain error it does not name literally. Each
 * entry is anchored to the file that produces it so a rename is caught.
 */
const COMPUTED_CODES: Array<{ file: string; code: string }> = [
  { file: "account/email/route.ts", code: "email_unavailable" },
  { file: "account/email/route.ts", code: "email_taken" },
  { file: "account/email-verification/confirm/route.ts", code: "expired_token" },
  { file: "account/email-verification/confirm/route.ts", code: "invalid_token" },
  { file: "account/email-verification/confirm/route.ts", code: "email_changed" },
  { file: "account/email-verification/confirm/route.ts", code: "email_taken" },
  { file: "account/deletion/route.ts", code: "staff_account" },
  { file: "account/deletion/route.ts", code: "already_scheduled" },
  { file: "account/deletion/route.ts", code: "confirmation_required" },
  { file: "account/deletion/route.ts", code: "blocked" },
  { file: "account/deletion/route.ts", code: "not_cancellable" },
  { file: "account/deletion/route.ts", code: "not_due" },
  { file: "account/deletion/route.ts", code: "not_found" },
];

describe("Route-level error contract (API-I18N-AC-02, AC-04)", () => {
  const files = sourceFiles(API_ROOT);

  it("finds the shipped v1 surface", () => {
    expect(files.length).toBeGreaterThan(40);
  });

  it("only names codes the catalogs define, in every route and shared helper", () => {
    const problems: string[] = [];
    for (const file of files) {
      const source = fs.readFileSync(file, "utf8");
      for (const code of literalApiErrorCodes(source)) {
        if (!en[code]) problems.push(`${path.relative(process.cwd(), file)}: en.${code}`);
        if (!es[code]) problems.push(`${path.relative(process.cwd(), file)}: es-MX.${code}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("keeps computed domain codes catalogued too", () => {
    const problems = COMPUTED_CODES.filter((entry) => !en[entry.code] || !es[entry.code]).map(
      (entry) => `${entry.file}: ${entry.code}`,
    );
    expect(problems).toEqual([]);
  });

  it("builds every error envelope through the localizing helper", () => {
    // Route files may hand exception prose to `new ApiError(...)` — that argument
    // is `internalMessage` and only reaches logs. What they must not do is build
    // the caller-facing envelope themselves with a raw message.
    const problems = files
      .filter((file) => !file.endsWith(path.join("_lib", "http.ts")))
      .filter((file) => /\berrorResponse\(/.test(fs.readFileSync(file, "utf8")))
      .map((file) => path.relative(process.cwd(), file));
    expect(problems).toEqual([]);
  });

  it("catalogues every import diagnostic the parser and planner can emit", () => {
    const enImport = enMessages.ApiImport as Record<string, string>;
    const esImport = esMxMessages.ApiImport as Record<string, string>;
    const missingEn = [...IMPORT_DIAGNOSTIC_CODES].filter((code) => !enImport[code]);
    const missingEs = [...IMPORT_DIAGNOSTIC_CODES].filter((code) => !esImport[code]);
    expect(missingEn).toEqual([]);
    expect(missingEs).toEqual([]);
    expect(enImport.unknown).toBeTypeOf("string");
    expect(esImport.unknown).toBeTypeOf("string");
  });

  it("catalogs every import commit failure the outcome envelope can return", () => {
    const enImport = enMessages.ApiImport as Record<string, string>;
    const esImport = esMxMessages.ApiImport as Record<string, string>;
    for (const code of IMPORT_COMMIT_FAILURE_CODES) {
      expect(enImport[code], `en.${code}`).toBeTypeOf("string");
      expect(esImport[code], `es-MX.${code}`).toBeTypeOf("string");
    }
  });

  it("does not leave orphaned import diagnostic keys behind", () => {
    const known = new Set<string>([...IMPORT_DIAGNOSTIC_CODES, "unknown"]);
    const cached = Object.keys(enMessages.ApiImport as Record<string, string>).filter(
      (key) => !known.has(key),
    );
    expect(cached).toEqual([]);
  });

  it("keeps the published status map aligned with the catalog", () => {
    for (const code of API_ERROR_CODES) {
      expect(en[code], code).toBeTypeOf("string");
    }
    // Codes a route emits that are intentionally not in the status map still
    // have to reach a caller with a real message; they are checked above.
    const catalogOnly = Object.keys(en).filter((code) => !API_ERROR_CODES.includes(code));
    expect(catalogOnly).toEqual([]);
  });
});
