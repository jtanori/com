import { defineRouting } from "next-intl/routing";
import { MESSAGE_LOCALES, configuredPageLocales, defaultMessageLocale } from "./locales";

/**
 * Page profile versus message catalog (ISS-309 / ADR-046 §1).
 *
 * A deployment serves one or two **page** locales — its URL prefixes, its switcher
 * and its metadata alternates. The **message** catalogs always ship in both
 * languages, because an API caller's `locale` is a presentation choice for one
 * response, not a routing decision. The two were conflated in the audit's
 * `src/i18n/profile.ts`; here they are one routing profile plus a statement that
 * API messages are not narrowed by it.
 */

/**
 * Single source of truth for the page profile. The bilingual default matches the
 * shipped storefront; an API-only deployment can set one language later without
 * touching the message-locale negotiation.
 */
export interface PageProfile {
  locales: readonly string[];
  defaultLocale: string;
  localePrefix: "always" | "as-needed" | "never";
}

export function readPageProfile(): PageProfile {
  return {
    locales: configuredPageLocales(),
    defaultLocale: defaultMessageLocale(),
    localePrefix: "always",
  };
}

export const pageProfile = readPageProfile();

/** Page profile for `next-intl`'s client/routing helpers. */
export const routing = defineRouting(pageProfile);

export type PageLocale = (typeof MESSAGE_LOCALES)[number];

/**
 * Locales an API response may be rendered in. Deliberately not filtered by the
 * page profile: a single-language storefront must still answer `?locale=es-MX`
 * for a Spanish-speaking API client, and vice versa.
 */
export function apiMessageLocales(): readonly string[] {
  return MESSAGE_LOCALES;
}
