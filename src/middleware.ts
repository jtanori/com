import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { SUPPORTED_LOCALES } from "./i18n/profile";
import { localePath } from "./i18n/paths";
import {
  corsPreflightHeaders,
  corsResponseHeaders,
  isApiOrSpecPath,
  isCorsAllowlistConfigured,
  isCorsOriginAllowed,
  isHeadlessStorefrontOnly,
  isStorefrontPath,
} from "./config/headless";
import {
  isDatabaseFreeStatusPath,
  isMaintenanceBypassedPath,
  isMaintenanceMode,
  isMaintenancePausedPath,
  MAINTENANCE_HTML,
} from "./config/maintenance";
import {
  buildContentSecurityPolicy,
  createNonce,
  type CspPolicy,
} from "@/infrastructure/security/csp";

const intlMiddleware = createMiddleware(routing);

const MAINTENANCE_HEADERS = {
  "Retry-After": "3600",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

interface SecurityContext {
  nonce: string;
  policy: CspPolicy;
}

function securityContext(): SecurityContext {
  const nonce = createNonce();
  const policy = buildContentSecurityPolicy({
    nonce,
    production: process.env.NODE_ENV === "production",
    development: process.env.NODE_ENV === "development",
    reportOnly: process.env.CSP_REPORT_ONLY === "true",
    reportUri: process.env.CSP_REPORT_URI,
    jitsiBaseUrl: process.env.JITSI_BASE_URL,
    s3Endpoint: process.env.S3_ENDPOINT,
    s3BucketName: process.env.S3_BUCKET_NAME,
    s3ForcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
  });
  return { nonce, policy };
}

function requestIdFor(request: NextRequest): string {
  return request.headers.get("x-request-id")?.trim() || crypto.randomUUID();
}

function withSecurityHeaders(
  response: NextResponse,
  requestId: string,
  security: SecurityContext,
): NextResponse {
  response.headers.set("x-request-id", requestId);
  response.headers.set(security.policy.headerName, security.policy.value);
  return response;
}

/**
 * Marks the status route so the locale layout can skip its database reads.
 *
 * This is the only way to signal a layout from the edge without moving ~30 route
 * directories into a route group: a nested layout always runs the parent layout
 * too, so the status page cannot opt out on its own.
 */
const STATUS_LAYOUT_HEADER = "x-status-route";

function forwardedRequestHeaders(
  request: NextRequest,
  requestId: string,
  security: SecurityContext,
): Headers {
  const headers = new Headers(request.headers);
  headers.set("x-request-id", requestId);
  headers.set("x-nonce", security.nonce);
  if (isDatabaseFreeStatusPath(request.nextUrl.pathname)) {
    headers.set(STATUS_LAYOUT_HEADER, "1");
  } else {
    // Never trust an inbound value: a client must not be able to turn off the
    // session lookup for other pages by sending their own header.
    headers.delete(STATUS_LAYOUT_HEADER);
  }
  // Next.js reads the nonce from the enforcing request header to stamp its own
  // scripts, even while the response is report-only.
  headers.set("Content-Security-Policy", security.policy.value);
  return headers;
}

function maintenancePageResponse(): NextResponse {
  return new NextResponse(MAINTENANCE_HTML, {
    status: 503,
    headers: { ...MAINTENANCE_HEADERS, "Content-Type": "text/html; charset=utf-8" },
  });
}

function maintenanceApiResponse(code: string): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message: "Service temporarily unavailable for maintenance",
      },
    },
    { status: 503, headers: { ...MAINTENANCE_HEADERS, Vary: "Accept-Language" } },
  );
}

function corsDeniedResponse(): NextResponse {
  return NextResponse.json(
    { error: { code: "cors_origin_denied", message: "Origin is not allowlisted" } },
    { status: 403, headers: { Vary: "Origin, Accept-Language" } },
  );
}

function handleApiCors(
  request: NextRequest,
  requestId: string,
  security: SecurityContext,
): NextResponse {
  const origin = request.headers.get("origin");
  const allowlistConfigured = isCorsAllowlistConfigured();
  const originDenied = Boolean(origin) && allowlistConfigured && !isCorsOriginAllowed(origin);

  if (request.method === "OPTIONS") {
    if (originDenied) return withSecurityHeaders(corsDeniedResponse(), requestId, security);
    const headers =
      origin && isCorsOriginAllowed(origin)
        ? corsPreflightHeaders(origin)
        : { Vary: corsResponseHeaders(null).Vary! };
    return withSecurityHeaders(
      new NextResponse(null, { status: 204, headers }),
      requestId,
      security,
    );
  }

  if (originDenied) return withSecurityHeaders(corsDeniedResponse(), requestId, security);

  const response = NextResponse.next({
    request: { headers: forwardedRequestHeaders(request, requestId, security) },
  });
  for (const [key, value] of Object.entries(corsResponseHeaders(origin))) {
    response.headers.set(key, value);
  }
  return withSecurityHeaders(response, requestId, security);
}

/** next-intl knows only enabled languages. Do not let it treat a disabled
 * language as an ordinary page name or redirect a legacy URL through a second
 * locale. API/spec routes and assets are never locale aliases. */
function singleLanguagePage(request: NextRequest): NextResponse | null {
  if (routing.locales.length !== 1) return null;
  const { pathname } = request.nextUrl;
  const first = pathname.split("/", 2)[1] ?? "";
  const rest = pathname.slice(first.length + 1) || "/";
  let segment: string;
  let target: string;
  try {
    segment = decodeURIComponent(first).toLowerCase();
    target = decodeURIComponent(rest.split("/", 2)[1] ?? "").toLowerCase();
  } catch {
    return new NextResponse("Bad Request", { status: 400 });
  }
  const locale = SUPPORTED_LOCALES.find((value) => value.toLowerCase() === segment);
  if (!locale) {
    if (pathname === "/" || !pathname.endsWith("/")) return null;
  } else if (
    locale !== routing.defaultLocale ||
    rest.startsWith("//") ||
    /[\\/]/.test(target) ||
    SUPPORTED_LOCALES.some((value) => value.toLowerCase() === target) ||
    ["api", "spec", "_next", "_vercel"].includes(target)
  ) {
    return new NextResponse("Not Found", { status: 404 });
  }
  if (routing.localePrefix !== "never") return null;

  // Assign only the pathname. Never resolve an untrusted suffix as a URL or
  // copy an origin from headers. Retain duplicate and encoded query values.
  const url = new URL(request.url);
  url.pathname = localePath(routing.defaultLocale, locale ? rest : pathname);
  return NextResponse.redirect(url, 308);
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestId = requestIdFor(request);
  const security = securityContext();

  // Maintenance window: storefront + storefront APIs return 503; admin,
  // login, health, readiness, spec, internals, and static assets stay up.
  if (isMaintenanceMode()) {
    if (isMaintenancePausedPath(pathname)) {
      return withSecurityHeaders(maintenanceApiResponse("jobs_paused"), requestId, security);
    }
    if (!isMaintenanceBypassedPath(pathname)) {
      return pathname.startsWith("/api/")
        ? withSecurityHeaders(maintenanceApiResponse("maintenance_mode"), requestId, security)
        : withSecurityHeaders(maintenancePageResponse(), requestId, security);
    }
  }

  // API + spec surface: CORS, never the locale middleware.
  if (pathname.startsWith("/api") || pathname === "/spec" || pathname.startsWith("/spec/")) {
    return isApiOrSpecPath(pathname)
      ? handleApiCors(request, requestId, security)
      : withSecurityHeaders(
          NextResponse.next({
            request: { headers: forwardedRequestHeaders(request, requestId, security) },
          }),
          requestId,
          security,
        );
  }

  // Optional API-only deployment: storefront pages 404, admin/login/API/spec stay.
  if (isHeadlessStorefrontOnly() && isStorefrontPath(pathname)) {
    return withSecurityHeaders(new NextResponse("Not Found", { status: 404 }), requestId, security);
  }

  const pageResponse = singleLanguagePage(request);
  if (pageResponse) return withSecurityHeaders(pageResponse, requestId, security);

  // Pages: next-intl runs on a request whose headers carry the nonce/CSP so the
  // rendered document (including rewrites) can stamp inline scripts.
  const localizedRequest = new NextRequest(request, {
    headers: forwardedRequestHeaders(request, requestId, security),
  });
  return withSecurityHeaders(intlMiddleware(localizedRequest), requestId, security);
}

export const config = {
  // Include /api so the CORS branch runs; /_next, /_vercel and static files are
  // skipped. Prefetches are deliberately NOT excluded here: the matcher applies
  // to every method, so a header-only exclusion would let a crafted POST skip
  // maintenance mode and CORS. Prefetch responses are still safe to stamp.
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
