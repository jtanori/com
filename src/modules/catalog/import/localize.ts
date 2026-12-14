import type { ImportIssue } from "./contract";
import { isImportDiagnosticCode } from "./diagnostics";

/**
 * Renders import diagnostics for display (ISS-309 / ADR-046 §3).
 *
 * The parser, the classifier and the commit path only ever produce a code, a
 * row, a field and allowlisted parameters. Text is added here, once, in the
 * caller's locale: wording can no longer drift between formats, and a code with
 * no catalog entry degrades to a neutral sentence instead of vanishing.
 */
export const IMPORT_DIAGNOSTIC_NAMESPACE = "ApiImport";

export type ImportDiagnosticCatalog = Record<string, string>;

function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : whole,
  );
}

/**
 * Localizes every issue. `catalog` is the `ApiImport` namespace for the chosen
 * locale, `fallbackCatalog` the store-default one. An unknown or missing code
 * resolves to `unknown`, never to nothing.
 */
export function localizeImportIssues(
  issues: ImportIssue[],
  catalog: ImportDiagnosticCatalog,
  fallbackCatalog: ImportDiagnosticCatalog = catalog,
): ImportIssue[] {
  return issues.map((issue) => {
    const params = issue.params ?? {};
    const known = issue.code !== undefined && isImportDiagnosticCode(issue.code);
    const key = known ? issue.code! : "unknown";
    const template =
      catalog[key] ?? fallbackCatalog[key] ?? catalog.unknown ?? fallbackCatalog.unknown ?? "";
    return { ...issue, message: interpolate(template, params) };
  });
}
