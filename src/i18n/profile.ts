/** Locale identifiers supported by the message catalogs and headless contracts.
 * Public page availability is a separate, narrower deployment decision. */
export const SUPPORTED_LOCALES = ["en", "es-MX"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export interface LocaleProfile {
  locales: readonly Locale[];
  defaultLocale: Locale;
  localePrefix: "always" | "never";
}

/** Shared by the build, runtime and deployment checks. Only absence selects a
 * default: a blank, duplicate, misspelt or unsupported value is a build error. */
export function readLocaleProfile(
  languages = SUPPORTED_LOCALES.join(","),
  prefix = "always",
  preferredDefault?: string,
): LocaleProfile {
  const requested = languages.split(",").map((entry) => entry.trim());
  const single = SUPPORTED_LOCALES.find(
    (value) => requested.length === 1 && requested[0] === value,
  );
  if (!single && requested.join(",") !== SUPPORTED_LOCALES.join(",")) {
    throw new Error("NEXT_PUBLIC_STOREFRONT_LOCALES must be en, es-MX or en,es-MX");
  }
  const localePrefix = prefix.trim();
  if (localePrefix !== "always" && localePrefix !== "never") {
    throw new Error("NEXT_PUBLIC_LOCALE_PREFIX must be always or never");
  }
  if (localePrefix === "never" && !single) {
    throw new Error("NEXT_PUBLIC_LOCALE_PREFIX=never requires exactly one storefront locale");
  }
  return {
    locales: single ? [single] : SUPPORTED_LOCALES,
    defaultLocale: single ?? (preferredDefault?.trim() === "es-MX" ? "es-MX" : "en"),
    localePrefix,
  };
}

/** Resolve the page profile once per build. Keep #309's legacy list filtering
 * only for deployments without an explicit #275 list. In particular, never
 * silently turn a blank or invalid public setting into a bilingual storefront.
 * Use static property reads so Next can inline the normalized settings. */
export function readPageProfile(
  env: Readonly<Record<string, string | undefined>> = {
    NEXT_PUBLIC_STOREFRONT_LOCALES: process.env.NEXT_PUBLIC_STOREFRONT_LOCALES,
    NEXT_PUBLIC_LOCALE_PREFIX: process.env.NEXT_PUBLIC_LOCALE_PREFIX,
    LOCALES: process.env.LOCALES,
    DEFAULT_LOCALE: process.env.DEFAULT_LOCALE,
  },
): LocaleProfile {
  const legacy = env.LOCALES?.split(",").map((entry) => entry.trim());
  const supported = SUPPORTED_LOCALES.filter((locale) => legacy?.includes(locale));
  return readLocaleProfile(
    env.NEXT_PUBLIC_STOREFRONT_LOCALES ?? (supported.join(",") || undefined),
    env.NEXT_PUBLIC_LOCALE_PREFIX,
    env.DEFAULT_LOCALE,
  );
}

export const STOREFRONT_PROFILE_HEADER = "x-commerce-storefront";

/** Public build identity, also used for the expected deployment metadata. */
export function profileKey(profile: LocaleProfile): string {
  // Keep the five standard markers stable; a non-first bilingual default
  // must not verify against a build with different redirect destinations.
  const override = profile.defaultLocale === profile.locales[0] ? "" : `:${profile.defaultLocale}`;
  return `${profile.locales.join(",")}:${profile.localePrefix}${override}`;
}

/** The empty root is intentional: append /catalog, or use / for home. */
export function pagePrefix(profile: LocaleProfile, locale: Locale = profile.defaultLocale): string {
  return profile.localePrefix === "never" ? "" : `/${locale}`;
}
