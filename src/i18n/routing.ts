import { defineRouting } from "next-intl/routing";
import { storefront } from "./paths";

export const routing = defineRouting({
  ...storefront,
  // A cookie or Accept-Language can only choose between enabled languages.
  ...(storefront.locales.length === 1
    ? { localeDetection: false, localeCookie: false, alternateLinks: false }
    : {}),
});

export type { Locale } from "./profile";
