import { catalogFallbackOrder, loadMessageNamespace } from "@/i18n/catalog";
import { isMessageLocale, type MessageLocale } from "@/i18n/locales";

/**
 * The machine-readable code surface of `/api/v1` (ISS-309 / ADR-046).
 *
 * A code is the contract; the message is presentation. Codes here are the ones a
 * caller can branch on, so they must stay stable and must never be renamed.
 */

/** Catalog namespace that holds one human message per code, in every locale. */
export const API_ERROR_NAMESPACE = "ApiErrors";

/** Used when a code has no catalog entry in any locale. */
export const API_ERROR_FALLBACK_CODE = "internal_error";
export const API_ERROR_NEUTRAL_MESSAGE = "The request could not be completed";

const API_ERROR_STATUSES = new Map<string, number>([
  // Transport-level failures raised by the shared HTTP helpers.
  ["internal_error", 500],
  ["unauthorized", 401],
  ["forbidden", 403],
  ["invalid_request", 400],
  ["invalid_json", 400],
  ["payload_too_large", 413],
  ["validation_error", 400],
  ["rate_limited", 429],
  // Auth and account.
  ["invalid_credentials", 401],
  ["mfa_required", 401],
  ["invalid_totp", 401],
  ["email_taken", 409],
  ["reauth_failed", 403],
  ["email_unchanged", 400],
  ["email_unavailable", 503],
  ["account_not_found", 404],
  ["authentication_required", 401],
  // Catalog.
  ["product_not_found", 404],
  ["category_not_found", 404],
  ["category_slug_taken", 409],
  ["category_parent_cycle", 422],
  ["category_in_use", 409],
  ["image_not_found", 404],
  ["image_cleanup_frozen", 503],
  ["image_not_saved", 500],
  ["image_limit_reached", 422],
  ["invalid_category", 422],
  ["invalid_category_map", 400],
  ["invalid_attributes", 400],
  ["invalid_body", 400],
  ["missing_file", 400],
  ["file_too_large", 413],
  ["unsupported_media_type", 422],
  ["content_type_mismatch", 422],
  ["storage_not_configured", 503],
  ["storage_unavailable", 503],
  ["inventory_not_found", 404],
  ["stock_below_reserved", 409],
  ["stock_out_of_range", 409],
  // Catalog import.
  ["confirm_required", 400],
  ["preview_required", 400],
  ["invalid_mode", 400],
  ["file_required", 400],
  ["invalid_encoding", 400],
  ["invalid_content_type", 400],
  ["invalid_filename", 400],
  ["invalid_size", 400],
  ["object_key_required", 400],
  ["invalid_object_key", 400],
  ["object_not_found", 404],
  ["object_too_large", 413],
  // Booking.
  ["booking_not_found", 404],
  ["booking_update_failed", 500],
  ["booking_conflict", 409],
  ["booking_payment_pending", 409],
  ["not_found", 404],
  ["booking_cart_add_failed", 409],
  ["invalid_date_range", 400],
  ["session_not_found", 404],
  ["collaborator_not_found", 404],
  ["invalid_collaborator", 422],
  ["transition_denied", 422],
  // Cart and checkout.
  ["cart_not_found", 404],
  ["cart_item_not_found", 404],
  ["cart_required", 400],
  ["cart_update_failed", 500],
  ["invalid_cart_id", 400],
  ["email_required", 400],
  ["consent_required", 422],
  ["legal_unavailable", 503],
  ["payment_not_configured", 402],
  ["payment_failed", 402],
  ["payment_pending", 409],
  ["payment_provider_error", 502],
  ["insufficient_stock", 409],
  ["cart_changed", 409],
  ["variant_inactive", 409],
  ["checkout_reconciliation_required", 409],
  ["currency_unconfigured", 409],
  ["currency_mismatch", 409],
  ["currency_locked", 409],
  ["currency_conflict", 409],
  ["shipping_unconfigured", 409],
  ["provider_currency_unsupported", 422],
  ["money_out_of_range", 422],
  ["payment_snapshot_conflict", 409],
  ["webhook_amount_mismatch", 409],
  // Account lifecycle and email verification.
  ["expired_token", 410],
  ["invalid_token", 400],
  ["email_changed", 409],
  ["staff_account", 403],
  ["already_scheduled", 409],
  ["confirmation_required", 400],
  ["blocked", 409],
  ["not_cancellable", 409],
  ["not_due", 409],
  // Orders.
  ["order_not_found", 404],
  // Contact, newsletter, deliverables.
  ["contact_unavailable", 503],
  ["newsletter_unavailable", 503],
  ["token_expired", 400],
  ["token_invalid", 400],
  ["invalid_email", 400],
  ["unsubscribe_unavailable", 503],
  ["unsubscribe_failed", 503],
  ["deliverable_not_found", 404],
  ["download_unavailable", 503],
]);

export function isApiErrorCode(value: string): value is string {
  return API_ERROR_STATUSES.has(value);
}

/** Canonical status for a code; `null` when the code is not part of the contract. */
export function statusForApiErrorCode(code: string): number | null {
  return API_ERROR_STATUSES.get(code) ?? null;
}

export const API_ERROR_CODES: readonly string[] = [...API_ERROR_STATUSES.keys()];

/**
 * Interpolation values are sanitized here and allowlisted per key in the
 * catalogs. Only scalars, and only values a caller could already see (an id it
 * sent, a capability it holds, a numeric cap) are ever placed in a message.
 * Exception text, tokens, addresses and submitted free text are never passed in.
 */
export type ErrorMessageParams = Record<string, string | number | boolean | null | undefined>;

const SAFE_PARAM = /^[A-Za-z0-9 ._:/@+-]{1,120}$/;

function sanitize(value: string | number | boolean | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const text = typeof value === "string" ? value.trim() : String(value);
  if (!SAFE_PARAM.test(text)) return null;
  return text;
}

export function sanitizeErrorMessageParams(
  params: ErrorMessageParams | undefined,
): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    const clean = sanitize(value);
    if (clean !== null && clean.length > 0) output[key] = clean;
  }
  return output;
}

export function interpolateMessage(template: string, params: Record<string, string>): string {
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? params[name]! : whole,
  );
}

/**
 * Renders the message for a stable code in the requested locale.
 *
 * Fallback chain: requested catalog → store-default catalog → the neutral
 * message. A missing key can therefore never degrade into raw exception prose.
 */
export async function translateApiError(
  code: string,
  locale: string | null | undefined,
  params?: ErrorMessageParams,
): Promise<string> {
  const safe = sanitizeErrorMessageParams(params);
  const resolvedCode = isApiErrorCode(code) ? code : API_ERROR_FALLBACK_CODE;

  for (const candidate of catalogFallbackOrder(locale)) {
    const catalog = await loadMessageNamespace(candidate, API_ERROR_NAMESPACE);
    if (!catalog) continue;
    const template =
      catalog[resolvedCode] ?? catalog[code] ?? catalog[API_ERROR_FALLBACK_CODE] ?? null;
    if (template) return interpolateMessage(template, safe);
  }
  return API_ERROR_NEUTRAL_MESSAGE;
}

/**
 * Synchronous variant for callers that already hold a catalog (unit tests, the
 * import renderer). Same precedence, no dynamic import.
 */
export function translateApiErrorSync(
  code: string,
  catalog: Record<string, string>,
  fallbackCatalog: Record<string, string> = catalog,
  params?: ErrorMessageParams,
): string {
  const template =
    catalog[code] ?? fallbackCatalog[code] ?? catalog[API_ERROR_FALLBACK_CODE] ?? null;
  if (!template) return API_ERROR_NEUTRAL_MESSAGE;
  return interpolateMessage(template, sanitizeErrorMessageParams(params));
}

export type { MessageLocale };
export { isMessageLocale };
