import type { NextRequest } from "next/server";
import { loadMessageNamespace } from "@/i18n/catalog";
import { MESSAGE_LOCALES, type MessageLocale } from "@/i18n/locales";
import {
  API_ERROR_CODES,
  API_ERROR_NAMESPACE,
  API_ERROR_FALLBACK_CODE,
  interpolateMessage,
  interpolateMessage as render,
  sanitizeErrorMessageParams,
} from "@/modules/api/error-codes";

/**
 * `/api/v1/errors` — the machine-readable error catalog (ISS-309 / ADR-046).
 *
 * `GET` lists the whole contract, `GET ?code=…` one entry, `GET ?format=flat`
 * a `code -> message` map. It exists so a client never has to scrape prose:
 * the docs, the SDKs and the OpenAPI examples can all point at one URL that
 * always matches the shipped catalogs.
 */

export interface ErrorCatalogEntry {
  code: string;
  status: number;
  messages: Record<MessageLocale, string>;
}

export interface ErrorCatalogResponse {
  locale: MessageLocale;
  codes: ErrorCatalogEntry[];
}

const CODE_LIST = [...API_ERROR_CODES].sort();

async function catalogs(): Promise<Record<MessageLocale, Record<string, string>>> {
  const entries = await Promise.all(
    MESSAGE_LOCALES.map(async (locale) => {
      const catalog = await loadMessageNamespace(locale, API_ERROR_NAMESPACE);
      return [locale, catalog ?? {}] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<MessageLocale, Record<string, string>>;
}

function messageFor(
  catalog: Record<string, string>,
  code: string,
  fallback: Record<string, string>,
): string {
  const template = catalog[code] ?? fallback[code] ?? catalog[API_ERROR_FALLBACK_CODE] ?? "";
  return template ? render(template, sanitizeErrorMessageParams({})) : "";
}

/** Stable, documented, and safe to cache: it changes only when a catalog does. */
export async function buildErrorCatalog(
  request: NextRequest,
  statusFor: (code: string) => number | null,
): Promise<{ body: unknown; cacheable: boolean }> {
  const url = new URL(request.url);
  const requested = url.searchParams.get("code");
  const flat = url.searchParams.get("format") === "flat";
  const all = await catalogs();

  const codes = requested ? (CODE_LIST.includes(requested) ? [requested] : []) : CODE_LIST;

  if (flat) {
    const body: Record<string, Record<string, string>> = {};
    for (const locale of MESSAGE_LOCALES) {
      body[locale] = Object.fromEntries(
        codes.map((code) => [code, messageFor(all[locale], code, all.en)]),
      );
    }
    return { body, cacheable: true };
  }

  return {
    body: {
      locales: [...MESSAGE_LOCALES],
      codes: codes.map((code) => ({
        code,
        status: statusFor(code) ?? 500,
        messages: Object.fromEntries(
          MESSAGE_LOCALES.map((locale) => [locale, messageFor(all[locale], code, all.en)]),
        ),
      })),
    },
    cacheable: true,
  };
}

export { interpolateMessage };
