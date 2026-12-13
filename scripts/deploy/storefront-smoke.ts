import {
  pagePrefix,
  profileKey,
  STOREFRONT_PROFILE_HEADER,
  readLocaleProfile,
  SUPPORTED_LOCALES,
  type Locale,
  type LocaleProfile,
} from "../../src/i18n/profile";
import { storefrontMarkupProblems } from "./storefront-markup";
import type { SmokeCheckResult } from "./state";

// The short privacy notice is governed, but has no separate public page.
const LEGAL_ROUTES = ["/privacy", "/terms", "/cookies", "/shipping", "/refunds", "/accessibility"];

export function legalSmokePaths(profile: LocaleProfile): string[] {
  return profile.locales.flatMap((locale) =>
    LEGAL_ROUTES.map((route) => pagePrefix(profile, locale) + route),
  );
}

/** Compatibility contract: always the twelve paths of the bilingual starter. */
export const LEGAL_SMOKE_PATHS = legalSmokePaths(readLocaleProfile());

/**
 * Detect a localhost *URL*, not the word in operator copy. The old check
 * matched bare `localhost` anywhere in the HTML, so help text such as
 * "localhost endpoints are exempt" failed every page.
 */
export function findLocalhostLeak(html: string): string | null {
  const patterns = [
    /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/i,
    /\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/i,
    /(?:^|[\s"'(=])(?:localhost|127\.0\.0\.1):\d+/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[0];
  }
  return null;
}

/** The contract window must use the same origin rules before migration
 * as public smoke uses afterwards. Never print the unvalidated input. */
export function storefrontOrigin(base: string): string {
  const url = URL.canParse(base) && new URL(base);
  if (
    !url ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Smoke requires an HTTPS origin without a path, credentials or custom port");
  }
  return url.origin;
}

/** A followed redirect is acceptable only if its final host is an assigned host. */
export function responseUsesConfiguredHost(responseUrl: string, allowedHosts: string[]): boolean {
  try {
    const url = new URL(responseUrl);
    return redirectLocationUsesConfiguredHost(url.origin, url.href, allowedHosts);
  } catch {
    return false;
  }
}

/** Validate a manually handled redirect destination, not the original response URL. */
export function redirectLocationUsesConfiguredHost(
  requestUrl: string,
  location: string | null,
  allowedHosts: string[],
): boolean {
  if (!location?.trim()) return false;
  try {
    const destination = new URL(location, requestUrl);
    if (
      destination.protocol !== "https:" ||
      destination.username ||
      destination.password ||
      destination.port
    ) {
      return false;
    }
    const hostname = destination.hostname.toLowerCase().replace(/\.$/, "");
    return allowedHosts.some((allowed) => {
      try {
        const expected = new URL(allowed.includes("://") ? allowed : `https://${allowed}`);
        return (
          expected.protocol === "https:" &&
          !expected.username &&
          !expected.password &&
          !expected.port &&
          expected.hostname.toLowerCase().replace(/\.$/, "") === hostname
        );
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

export type PageResponse = Pick<Response, "url" | "status" | "headers" | "text">;

/** Read the public value compiled into the application, not the operator's
 * declared metadata. Only unmarked bilingual builds may predate this header. */
export async function compiledProfileMatches(
  health: PageResponse,
  baseUrl: string,
  profile: LocaleProfile,
  legacy: boolean,
): Promise<boolean> {
  const compiled = health.headers.get(STOREFRONT_PROFILE_HEADER);
  if (
    health.status !== 200 ||
    health.url !== `${baseUrl}/api/health` ||
    health.headers.has("location") ||
    !/^application\/json(?:\s*;|$)/i.test(health.headers.get("content-type") ?? "")
  )
    return false;
  try {
    const body = JSON.parse(await health.text());
    if (body?.status !== "ok" || body.service !== "commerce-starter") return false;
  } catch {
    return false;
  }
  return (
    compiled === profileKey(profile) ||
    (legacy && profile.locales.length === 2 && compiled === null)
  );
}

/** Reject credentials, paths, unverified suffixes and custom ports before
 * fetching or recording the generated deployment URL. */
export function deploymentBuildOrigin(url: string): string | undefined {
  const host = /^(?:https:\/\/)?([a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.vercel\.app)\/?$/i.exec(
    url,
  )?.[1];
  return host ? `https://${host.toLowerCase()}` : undefined;
}

/** The verified deployment's generated hostname, NOT a movable alias. These
 * public reads must not inherit control-plane credentials or follow redirects. */
export async function verifyStorefrontBuild(url: string, profile: LocaleProfile, legacy: boolean) {
  const baseUrl = deploymentBuildOrigin(url);
  if (!baseUrl) throw new Error("Cannot verify build profile on an invalid deployment origin");
  // Bound the entire precondition, including the legacy page checks, while
  // a rollback holds the delivery fence. Do not log transport details.
  const signal = AbortSignal.timeout(30_000);
  const request = (target: string) =>
    fetch(target, {
      credentials: "omit",
      redirect: "manual",
      cache: "no-store",
      signal,
    }).catch(() => {
      throw new Error("Cannot reach the deployment to verify its build profile");
    });
  const health = await request(`${baseUrl}/api/health`);
  if (!(await compiledProfileMatches(health, baseUrl, profile, legacy))) {
    throw new Error("Cannot verify the compiled storefront build profile");
  }
  if (legacy) {
    // No build declaration. Require real starter behavior on the destination
    // before rollback as well as the full 12 legal paths in public smoke.
    const { checks } = await probeStorefront({
      baseUrl,
      allowedHosts: [new URL(baseUrl).host],
      profile,
      maintenance: false,
      request,
    });
    if (checks.some((row) => !row.ok))
      throw new Error("Cannot verify legacy bilingual build profile");
  }
}

/** Check the Location itself. A locale hop, a loop, another alias or a
 * redirect to some other page on the right host is not a successful check. */
export function matchesRedirect(
  response: Pick<Response, "status" | "headers">,
  requestUrl: string,
  status: 307 | 308,
  destination: string,
  allowedHosts: string[],
): boolean {
  const location = response.headers.get("location");
  return (
    response.status === status &&
    !!location &&
    redirectLocationUsesConfiguredHost(requestUrl, location, allowedHosts) &&
    new URL(location, requestUrl).href === new URL(requestUrl).origin + destination
  );
}

/** No automatic redirects. Check the canonical document independently of
 * every alias. Never copy HTML, raw response headers or arbitrary locations
 * into a release artifact. */
export async function probeStorefront(options: {
  baseUrl: string;
  allowedHosts: string[];
  profile: LocaleProfile;
  maintenance: boolean;
  request: (url: string, init: RequestInit) => Promise<PageResponse>;
}): Promise<{ checks: SmokeCheckResult[]; home: PageResponse }> {
  const { baseUrl, allowedHosts, profile, maintenance, request } = options;
  const checks: SmokeCheckResult[] = [];
  const get = (path: string) => request(baseUrl + path, { redirect: "manual" });
  const onTarget = (response: PageResponse, path: string) =>
    response.url === baseUrl + path && responseUsesConfiguredHost(response.url, allowedHosts);

  async function document(path: string, locale: Locale, kind: "login" | "page" | "legal" = "page") {
    const login = kind === "login";
    const response = await get(path);
    const html = await response.text();
    const expected = maintenance && !login ? 503 : 200;
    const problems: string[] = [];
    if (!onTarget(response, path)) problems.push("unexpected final URL");
    if (response.status !== expected || response.headers.has("location"))
      problems.push("not canonical");
    if (findLocalhostLeak(html)) problems.push("localhost in HTML");
    // The emergency 503 is one static document, independent of next-intl.
    if (expected === 200) {
      if (!/^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") ?? ""))
        problems.push("not HTML");
      problems.push(...storefrontMarkupProblems(html, locale, kind, path));
    }
    checks.push({
      name: login ? "admin-login" : `page:${path}`,
      ok: problems.length === 0,
      detail: [`status ${response.status} (expected ${expected})`, ...problems].join("; "),
    });
    return response;
  }

  const disabled = SUPPORTED_LOCALES.find((locale) => !profile.locales.includes(locale));
  const prefix = pagePrefix(profile);
  const omitted = profile.localePrefix === "never";
  async function aliases(route: string, withSlash = false) {
    if (!disabled) return;
    const canonical = prefix + route || "/";
    const suffix = withSlash ? route.replace(/(?=\?|$)/, "/") : route;
    const alias = omitted ? `/${profile.defaultLocale}${suffix}` : route || "/";
    const inactive = `/${disabled}${suffix}`;
    // Maintenance takes precedence over disabled storefront URLs and over
    // canonicalization. The enabled admin path still bypasses that window.
    const paused = maintenance && route !== "/admin";
    const code = omitted ? 308 : 307;
    const response = await get(alias);
    await response.text();
    const ok = paused
      ? response.status === 503 && !response.headers.has("location")
      : matchesRedirect(response, baseUrl + alias, code, canonical, allowedHosts);
    checks.push({
      name: `alias:${alias}`,
      ok: onTarget(response, alias) && ok,
      detail: `status ${response.status}; expected ${paused ? "503" : `${code} to ${canonical}`}`,
    });
    const blocked = await get(inactive);
    await blocked.text();
    const expected = maintenance ? 503 : 404;
    checks.push({
      name: `disabled:${inactive}`,
      ok:
        onTarget(blocked, inactive) &&
        blocked.status === expected &&
        !blocked.headers.has("location"),
      detail: `status ${blocked.status} (expected ${expected}, no redirect)`,
    });
  }

  let home: PageResponse | undefined;
  for (const locale of profile.locales) {
    const root = pagePrefix(profile, locale);
    const response = await document(root || "/", locale);
    if (locale === profile.defaultLocale) home = response;
    await aliases("");
    for (const route of LEGAL_ROUTES) {
      await document(root + route, locale, "legal");
      await aliases(route);
    }
  }
  if (!home) throw new Error("Missing default storefront home");
  if (disabled) {
    // Interleaved values catch normalization that a single ?q=tv would miss.
    const catalog = "/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o";
    await document(prefix + catalog, profile.defaultLocale);
    await aliases(catalog);
    await aliases("/admin");
    if (omitted) {
      for (const route of ["", catalog, "/admin"]) await aliases(route, true);
    }
  }
  const adminPath = `${prefix}/admin`;
  const loginPath = `${prefix}/login`;
  const admin = await get(adminPath);
  await admin.text();
  checks.push({
    name: "admin-redirect",
    ok:
      onTarget(admin, adminPath) &&
      matchesRedirect(admin, baseUrl + adminPath, 307, loginPath, allowedHosts),
    detail: `status ${admin.status}; expected 307 from ${adminPath} to ${loginPath} on the same verified HTTPS origin`,
  });
  // Never follow an untrusted Location, even for the login-page check.
  await document(loginPath, profile.defaultLocale, "login");
  return { checks, home };
}
