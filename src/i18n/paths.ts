import { pagePrefix, readPageProfile, type Locale } from "./profile";

export const storefront = readPageProfile();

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
  const prefix = pagePrefix(storefront, storefrontLocale(locale));
  return ((route ? `${prefix}/${route}` : prefix) || "/") + suffix;
}
