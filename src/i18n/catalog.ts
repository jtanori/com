import { isMessageLocale, type MessageLocale, defaultMessageLocale } from "./locales";

/**
 * Server-side access to the message catalogs (ISS-309 / ADR-046).
 *
 * next-intl resolves messages per *page* request. An API request has no page
 * locale, so the API surface reads the same JSON catalogs directly. Nothing here
 * uses `next/headers`, which keeps route handlers directly testable.
 */

type CatalogLoader = (locale: MessageLocale) => Promise<{ default: unknown }>;

const namespaceCache = new Map<string, Record<string, string>>();

let loaderOverride: CatalogLoader | null = null;

/** Tests inject an in-memory catalog; production uses the dynamic import. */
export function setMessageCatalogLoader(loader: CatalogLoader | null): void {
  loaderOverride = loader;
  namespaceCache.clear();
}

export function resetMessageCatalogCache(): void {
  namespaceCache.clear();
}

const defaultLoader: CatalogLoader = (locale) => import(`../../messages/${locale}.json`);

async function loadMessages(locale: MessageLocale): Promise<Record<string, unknown>> {
  const loaded = await (loaderOverride ?? defaultLoader)(locale);
  return ((loaded as { default?: unknown }).default ?? loaded) as Record<string, unknown>;
}

/**
 * Reads one top-level namespace as a flat `key -> template` map.
 *
 * Returns `null` when the namespace is absent, so a caller can implement its own
 * fallback instead of silently rendering an empty string.
 */
export async function loadMessageNamespace(
  locale: string | null | undefined,
  namespace: string,
  options: { required?: boolean } = {},
): Promise<Record<string, string> | null> {
  const resolved: MessageLocale = isMessageLocale(locale) ? locale : defaultMessageLocale();
  const cacheKey = `${resolved}:${namespace}`;
  const cached = namespaceCache.get(cacheKey);
  if (cached) return cached;

  const messages = await loadMessages(resolved);
  const value = messages[namespace];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    if (options.required) {
      throw new Error(`messages/${resolved}.json is missing the ${namespace} namespace`);
    }
    return null;
  }
  const flat: Record<string, string> = {};
  for (const [key, template] of Object.entries(value as Record<string, unknown>)) {
    if (typeof template === "string") flat[key] = template;
  }
  namespaceCache.set(cacheKey, flat);
  return flat;
}

/** Locale order for a request: the requested catalog, then the store default. */
export function catalogFallbackOrder(requested: string | null | undefined): MessageLocale[] {
  const locale: MessageLocale = isMessageLocale(requested) ? requested : defaultMessageLocale();
  const fallback = defaultMessageLocale();
  return locale === fallback ? [locale] : [locale, fallback];
}
