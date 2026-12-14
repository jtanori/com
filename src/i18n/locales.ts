import { storefront } from "./paths";
import { SUPPORTED_LOCALES } from "./profile";

/**
 * Message locales and request-locale negotiation (ISS-309 / ADR-046).
 *
 * Two different questions must stay separate:
 *
 * 1. **Which message catalogs exist.** Both languages always ship, so a headless
 *    client may ask for either one regardless of the storefront's page profile.
 * 2. **Which page prefix a visitor sees.** That is a deployment decision owned by
 *    the compiled storefront profile.
 *
 * API error localization answers question 1. If page availability were allowed to
 * narrow it, an `es-MX`-only storefront would silently answer English requests in
 * Spanish (and vice versa) for no reason a caller could observe.
 */
export const MESSAGE_LOCALES = SUPPORTED_LOCALES;
export type MessageLocale = (typeof MESSAGE_LOCALES)[number];

export const DEFAULT_MESSAGE_LOCALE: MessageLocale = "en";

/** The storefront cookie next-intl writes; an API caller may legitimately send it. */
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

/** Explicit query parameter documented for headless clients. */
export const LOCALE_QUERY_PARAM = "locale";

export function isMessageLocale(value: unknown): value is MessageLocale {
  return typeof value === "string" && (MESSAGE_LOCALES as readonly string[]).includes(value);
}

/**
 * Normalizes an explicitly supplied tag. Exact, case-insensitive match only:
 * `es-MX` and `es-mx` are accepted, `es` is not. A caller that writes the
 * parameter is asking for one specific catalog, so silently upgrading `es` to
 * `es-MX` would hide its typo. Header negotiation is the forgiving path.
 */
export function parseExplicitLocale(value: string | null | undefined): MessageLocale | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length === 0 || trimmed.length > 35) return null;
  const match = MESSAGE_LOCALES.find((locale) => locale.toLowerCase() === trimmed);
  return match ?? null;
}

interface LanguageRange {
  tag: string;
  quality: number;
}

/** RFC 4647 `Accept-Language` parsing, tolerant of junk (B2B clients send junk). */
export function parseAcceptLanguage(header: string | null | undefined): LanguageRange[] {
  if (!header) return [];
  const ranges: LanguageRange[] = [];
  for (const part of header.split(",")) {
    const [rawTag, ...params] = part.split(";");
    const tag = (rawTag ?? "").trim();
    if (!tag || tag.length > 35) continue;
    let quality = 1;
    for (const param of params) {
      const [name, rawValue] = param.split("=");
      if ((name ?? "").trim().toLowerCase() !== "q") continue;
      const parsed = Number.parseFloat((rawValue ?? "").trim());
      quality = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 0;
    }
    ranges.push({ tag, quality });
  }
  return ranges;
}

/**
 * Negotiates a catalog locale from an `Accept-Language` header.
 *
 * Matching is exact first, then by primary language subtag, because both
 * available catalogs are the only variants this store has: `es`, `es-MX` and
 * `es-419` all resolve to `es-MX`, and any `en-*` resolves to `en`. `*` and
 * unparseable ranges are ignored so the store default applies. `q=0` means "not
 * acceptable" and never wins.
 */
export function negotiateAcceptLanguage(header: string | null | undefined): MessageLocale | null {
  const candidates = parseAcceptLanguage(header)
    .filter((range) => range.quality > 0 && range.tag !== "*")
    .sort((left, right) => right.quality - left.quality);
  if (candidates.length === 0) return null;

  for (const { tag } of candidates) {
    const exact = parseExplicitLocale(tag);
    if (exact) return exact;
  }
  for (const { tag } of candidates) {
    const primary = tag.split("-")[0]?.trim().toLowerCase();
    if (!primary) continue;
    const match = MESSAGE_LOCALES.find((locale) => locale.split("-")[0]!.toLowerCase() === primary);
    if (match) return match;
  }
  return null;
}

/** The API fallback follows the compiled page default, not a second
 * runtime configuration. Explicit API preferences can still name either catalog. */
export function defaultMessageLocale(): MessageLocale {
  return storefront.defaultLocale;
}

export interface LocaleSources {
  /** Raw `?locale=` value. */
  query?: string | null;
  /** Raw `NEXT_LOCALE` cookie value. */
  cookie?: string | null;
  /** Raw `Accept-Language` header. */
  acceptLanguage?: string | null;
}

/**
 * Documented precedence (ADR-046 §1):
 *
 * 1. `?locale=` — an explicit choice, validated exactly; an unsupported or
 *    malformed value is *ignored* rather than rejected, so a typo never turns a
 *    readable error into a `400`.
 * 2. `NEXT_LOCALE` cookie — the storefront choice the same browser already made.
 * 3. `Accept-Language` — negotiated with primary-subtag fallback.
 * 4. The storefront default locale.
 *
 * Resolution reads only the URL and headers. It never touches the request body,
 * so it cannot reorder consent checks or add work before them.
 */
export function resolveMessageLocale(sources: LocaleSources): MessageLocale {
  return (
    parseExplicitLocale(sources.query) ??
    parseExplicitLocale(sources.cookie) ??
    negotiateAcceptLanguage(sources.acceptLanguage) ??
    defaultMessageLocale()
  );
}

/**
 * Locales a caller may request for messages: every shipped catalog, independent
 * of which page prefixes this deployment serves.
 */
export const MESSAGE_LOCALE_SET: readonly MessageLocale[] = MESSAGE_LOCALES;
