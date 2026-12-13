import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { readLocaleProfile } from "./src/i18n/profile";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Validate before compiling and inline the defaults too: the server must not
// pick up a runtime-only value different from the browser or Edge bundle.
const profile = readLocaleProfile(
  process.env.NEXT_PUBLIC_STOREFRONT_LOCALES,
  process.env.NEXT_PUBLIC_LOCALE_PREFIX,
);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_STOREFRONT_LOCALES: profile.locales.join(","),
    NEXT_PUBLIC_LOCALE_PREFIX: profile.localePrefix,
  },
  // `next start` reads this switch again. Keep it independent of the runtime
  // profile or a rollback can regroup interleaved query keys before the
  // compiled middleware receives the URL. Page redirects need the raw query.
  skipProxyUrlNormalize: true,
  // The built-in slash redirect runs *before* middleware. In bare mode the
  // middleware must remove a page prefix and slash together, with the raw
  // query intact. Keep the old 308 for non-pages (including static files).
  skipTrailingSlashRedirect: profile.localePrefix === "never",
  async redirects() {
    if (profile.localePrefix !== "never") return [];
    return [
      {
        source: "/:path((?:api|spec|_next|_vercel)(?:/.*)?|.*\\..*)/",
        destination: "/:path",
        permanent: true,
      },
    ];
  },
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // CSP is built per request in `src/middleware.ts` (ISS-161): it needs a
          // nonce and the configured storage/Jitsi origins, which static headers
          // cannot express.
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9002",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9002",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
