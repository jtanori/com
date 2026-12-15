import { localePath, storefrontLocale } from "@/i18n/paths";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { brandConfig } from "@/config/brand";
import { absoluteUrl, siteUrl } from "./site-url";

/**
 * Locale-aware page metadata builder (ISS-114, SEO-AC-03).
 *
 * Pure + deterministic: given a locale, a locale-less path, and page copy, it
 * produces Next `Metadata` with canonical URL, per-locale hreflang alternates,
 * OpenGraph, and Twitter card fields. No DB or Next runtime imports (only the
 * `Metadata` type), so it is unit-testable in isolation.
 *
 * `path` is the locale-less, root-relative path (e.g. `/`, `/catalog`,
 * `/products/foo`); the deployment profile decides whether to add a prefix.
 */
export interface PageMetadataInput {
  /** Routed locale, e.g. "en" or "es-MX". */
  locale: string;
  /** Locale-less root-relative path, e.g. "/products/foo". */
  path: string;
  /** Fully-composed page title (store name is appended by the title template). */
  title: string;
  description?: string | null;
  /** Image URLs (root-relative or absolute); absolutized here. */
  images?: string[];
  /** OG type; defaults to "website". */
  type?: "website" | "article";
}

// Preserve the existing export for metadata callers; all links now use it.
export { localePath };

/**
 * "es-MX" -> "es_MX" (og:locale uses underscores). A locale without a region
 * falls back to its conventional market (`en` -> `en_US`) — `en_EN` would be
 * an invalid territory code.
 */
function toOgLocale(locale: string): string {
  const [lang, region] = locale.split("-");
  if (!lang) return locale;
  if (region) return `${lang}_${region}`;
  return lang === "en" ? "en_US" : lang;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const locale = storefrontLocale(input.locale);
  const alternates = routing.locales.filter((l) => l !== locale).map(toOgLocale);
  const canonical = absoluteUrl(localePath(locale, input.path));

  // hreflang alternates: one entry per routed locale + x-default.
  const languages: Record<string, string> = {};
  for (const l of routing.locales) {
    languages[l] = absoluteUrl(localePath(l, input.path));
  }
  languages["x-default"] = languages[routing.defaultLocale] ?? canonical;

  const ogImages = (input.images ?? []).map(absoluteUrl);
  const description = input.description?.trim() ? input.description : undefined;

  return {
    title: input.title,
    ...(description ? { description } : {}),
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      type: input.type ?? "website",
      url: canonical,
      siteName: brandConfig.name,
      title: input.title,
      ...(description ? { description } : {}),
      locale: toOgLocale(locale),
      ...(alternates.length ? { alternateLocale: alternates } : {}),
      ...(ogImages.length > 0
        ? {
            images: ogImages.map((url) => ({
              url,
              alt: input.title,
            })),
          }
        : {}),
    },
    twitter: {
      card: ogImages.length > 0 ? "summary_large_image" : "summary",
      title: input.title,
      ...(description ? { description } : {}),
      ...(ogImages.length > 0 ? { images: ogImages } : {}),
    },
  };
}

/** Re-export for callers that need the base origin (e.g. robots). */
export { siteUrl };
