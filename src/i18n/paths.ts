import { readLocaleProfile, type Locale } from "./profile";

// Static property reads are intentional: Next inlines the same profile in the
// browser, middleware and server. Changing the deployment requires a rebuild.
export const storefront = readLocaleProfile(
  process.env.NEXT_PUBLIC_STOREFRONT_LOCALES,
  process.env.NEXT_PUBLIC_LOCALE_PREFIX,
);

/** Never interpolate a form field, cookie or disabled locale as a path segment. */
export function storefrontLocale(requested: unknown): Locale {
  return storefront.locales.find((locale) => locale === requested) ?? storefront.defaultLocale;
}

/** A public page path, NOT an API/asset URL or an internal revalidatePath key.
 * Callers supply a locale-less path and encode dynamic values at the source.
 * Only normalize the pathname; never re-encode search params or a fragment. */
export function localePath(locale: string, path = "/"): string {
  const boundary = path.search(/[?#]/);
  const pathname = boundary < 0 ? path : path.slice(0, boundary);
  const suffix = boundary < 0 ? "" : path.slice(boundary);
  if (/^\/\/|\\|^[a-z][a-z\d+.-]*:|[\r\n\t]/i.test(pathname)) {
    throw new Error("Expected a local page path");
  }
  const route = pathname.replace(/^\/|\/+$/g, "");
  const prefix = storefront.localePrefix === "never" ? "" : `/${storefrontLocale(locale)}`;
  return ((route ? `${prefix}/${route}` : prefix) || "/") + suffix;
}
