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
    defaultLocale: single ?? "en",
    localePrefix,
  };
}

export const STOREFRONT_PROFILE_HEADER = "x-commerce-storefront";

/** Public build identity, also used for the expected deployment metadata. */
export function profileKey(profile: LocaleProfile): string {
  return `${profile.locales.join(",")}:${profile.localePrefix}`;
}

/** The empty root is intentional: append /catalog, or use / for home. */
export function pagePrefix(profile: LocaleProfile, locale: Locale = profile.defaultLocale): string {
  return profile.localePrefix === "never" ? "" : `/${locale}`;
}
