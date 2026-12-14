import { DomainError } from "@/infrastructure/errors/domain-error";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { CheckoutPaymentError } from "@/modules/payments/checkout";
import { PaymentProviderError } from "@/modules/payments/types";
import { LegalConsentError } from "@/modules/compliance/consent";
import { InactiveVariantError, InsufficientStockError } from "@/modules/inventory/types";
import { runWithRequestContext } from "@/infrastructure/logging/logger";
import {
  LOCALE_COOKIE_NAME,
  LOCALE_QUERY_PARAM,
  isMessageLocale,
  resolveMessageLocale,
  type MessageLocale,
} from "@/i18n/locales";
import { statusForApiErrorCode, translateApiError } from "@/modules/api/error-codes";
import { API_VARY_HEADER } from "@/config/headless";

export interface ApiRouteContext<TParams extends Record<string, string> = Record<string, string>> {
  params: Promise<TParams>;
}

type ApiHandler<TParams extends Record<string, string>> = (
  request: NextRequest,
  context: ApiRouteContext<TParams>,
) => Promise<Response> | Response;

/** Resolves the request locale from the URL, cookie, then `Accept-Language`. */
export function requestLocale(request: NextRequest): MessageLocale {
  let query: string | null = null;
  try {
    query = new URL(request.url).searchParams.get(LOCALE_QUERY_PARAM);
  } catch {
    query = null;
  }
  return resolveMessageLocale({
    query,
    cookie: request.cookies.get(LOCALE_COOKIE_NAME)?.value ?? null,
    acceptLanguage: request.headers.get("accept-language"),
  });
}

/** Rebuild the response when its headers are immutable (e.g. Response.redirect). */
function withRequestId(response: Response, requestId: string): Response {
  const headers = new Headers(response.headers);
  headers.set("x-request-id", requestId);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly params?: Record<string, string | number | boolean>;

  /**
   * @param status HTTP status. Pass the intended status explicitly; the code's
   *   canonical status is only a fallback for legacy call sites.
   * @param code stable machine code from `src/modules/api/error-codes.ts`
   * @param internalMessage diagnostic text for logs. It is never sent to a
   *   caller: the response message comes from the catalog for `code`.
   * @param details allowlisted structured data (field names, ids, retry hints)
   * @param params allowlisted interpolation values for the catalog message
   */
  constructor(
    status: number,
    code: string,
    internalMessage: string,
    details?: unknown,
    params?: Record<string, string | number | boolean>,
  ) {
    super(internalMessage);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.params = params;
  }
}

export function json(data: unknown, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

/** Unlocalized envelope builder, kept for internal callers and tests. */
export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): NextResponse {
  return NextResponse.json(
    { error: { code, message, ...(details === undefined ? {} : { details }) } },
    { status, headers: { Vary: API_VARY_HEADER } },
  );
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

/**
 * Wraps a route handler so every thrown domain/Zod error becomes a stable JSON
 * error envelope addressed in the request's locale.
 */
export function handleApi<TParams extends Record<string, string> = Record<string, string>>(
  handler: ApiHandler<TParams>,
): (request: NextRequest, context: ApiRouteContext<TParams>) => Promise<Response> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return toErrorResponse(error, requestLocale(request));
    }
  };
}

interface ErrorDescriptor {
  status: number;
  code: string;
  details?: unknown;
  params?: Record<string, string | number | boolean>;
}

/**
 * Maps a thrown value onto the machine contract. Every branch names a code and
 * never forwards `error.message`, so no exception prose, SQL, provider payload
 * or submitted free text can reach a caller.
 */
function describeError(error: unknown): ErrorDescriptor {
  if (error instanceof ApiError) {
    return { status: error.status, code: error.code, details: error.details, params: error.params };
  }
  if (error instanceof DomainError) {
    return { status: error.status, code: error.code };
  }
  if (error instanceof LegalConsentError) {
    return { status: error.code === "consent_required" ? 422 : 503, code: error.code };
  }
  if (error instanceof ZodError) {
    return { status: 400, code: "validation_error", details: sanitizeZodIssues(error) };
  }
  if (error instanceof CheckoutPaymentError) {
    return { status: error.code === "payment_pending" ? 409 : 402, code: error.code };
  }
  if (error instanceof PaymentProviderError) {
    return { status: 502, code: "payment_provider_error" };
  }
  if (error instanceof InactiveVariantError) {
    return { status: 409, code: error.code, details: { variantId: error.variantId } };
  }
  if (error instanceof InsufficientStockError) {
    return {
      status: 409,
      code: "insufficient_stock",
      details: {
        variantId: error.variantId,
        requested: error.requested,
        available: error.available,
      },
    };
  }

  // Unknown exceptions are not a domain contract. Their message, stack and
  // causes can contain SQL, credentials, provider output or customer data.
  return { status: 500, code: "internal_error" };
}

/**
 * Validation details keep the field path and the Zod code, and carry no message:
 * Zod's default prose is English, and a custom message could contain the value
 * the caller submitted. `formErrors`/`fieldErrors` from `flatten()` are folded
 * into one list so existing clients keep working.
 */
function sanitizeZodIssues(error: ZodError): {
  issues: Array<{ path: string; code: string }>;
  fields: string[];
} {
  const issues = error.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    code: issue.code,
  }));
  const fields = Array.from(new Set(issues.map((issue) => issue.path).filter(Boolean)));
  return { issues, fields };
}

/**
 * Builds the response for a thrown value in a known locale. Unknown codes (a
 * stale call site, a new code without a catalog entry) still answer with their
 * own machine code and the fallback message rather than leaking the diagnostic.
 */
export async function toErrorResponse(
  error: unknown,
  locale: MessageLocale = "en",
): Promise<NextResponse> {
  const descriptor = describeError(error);
  const status = Number.isInteger(descriptor.status)
    ? descriptor.status
    : (statusForApiErrorCode(descriptor.code) ?? 500);
  const code = descriptor.code;
  // The catalog is the only source of caller-facing text. `internalMessage` on
  // `ApiError` exists for logs and tests and is never read here.
  const message = await translateApiError(code, locale, descriptor.params);

  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(descriptor.details === undefined ? {} : { details: descriptor.details }),
      },
    },
    // The message language depends on the request headers; say so to caches.
    { status, headers: { Vary: API_VARY_HEADER } },
  );
}

/** Generous cap: real API payloads (checkout, product edits) are a few KB. */
const MAX_JSON_BODY_BYTES = 1_000_000;

export async function readJson(request: NextRequest): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_BODY_BYTES) {
    throw new ApiError(
      413,
      "payload_too_large",
      `Request body exceeds the ${MAX_JSON_BODY_BYTES} byte limit`,
      undefined,
      { limit: MAX_JSON_BODY_BYTES },
    );
  }

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > MAX_JSON_BODY_BYTES) {
    throw new ApiError(
      413,
      "payload_too_large",
      `Request body exceeds the ${MAX_JSON_BODY_BYTES} byte limit`,
      undefined,
      { limit: MAX_JSON_BODY_BYTES },
    );
  }
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(400, "invalid_json", "Request body must be valid JSON");
  }
}

export async function parseJsonBody<TSchema extends ZodTypeAny>(
  request: NextRequest,
  schema: TSchema,
): Promise<z.infer<TSchema>> {
  return schema.parse(await readJson(request));
}

export function getBaseUrl(request: NextRequest): string {
  const configured = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/+$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export function requireParam(
  params: Record<string, string | string[] | undefined>,
  name: string,
): string {
  const value = params[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new ApiError(400, "invalid_request", `Missing path parameter '${name}'`, undefined, {
      name,
    });
  }
  return value;
}

export { isMessageLocale };
export type { MessageLocale };
