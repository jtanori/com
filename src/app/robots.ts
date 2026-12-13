import { localePath } from "@/i18n/paths";
import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/modules/seo/site-url";

/**
 * Runtime robots.txt (ISS-114, SEO-AC-04).
 *
 * Preserve the existing unprefixed fallback and each routed prefix. In
 * prefixless mode canonical paths and the fallback coincide.
 */
export default function robots(): MetadataRoute.Robots {
  const sensitiveRoutes = [
    "/admin",
    "/api",
    "/checkout",
    "/login",
    "/account",
    "/orders",
    "/cart",
    "/register",
  ];

  const disallow = sensitiveRoutes.flatMap((route) => [
    ...new Set([...routing.locales.map((locale) => localePath(locale, route)), route]),
  ]);

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow,
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    // Host is a Yandex-only directive and this store does not target Yandex.
    // Do not re-add it without a target market that needs it.
  };
}
