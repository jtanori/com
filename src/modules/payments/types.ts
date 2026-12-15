/** A verified webhook with invalid signature or malformed payload, safe to reject. */
export class WebhookValidationError extends Error {
  constructor() {
    super("Invalid webhook");
    this.name = "WebhookValidationError";
  }
}

export type PaymentProviderName = "stripe" | "conekta";

export const PROVIDER_TIMEOUT_MS = 30_000;

/** Enabled provider/currency pairs for this product; unsupported requests fail before order side effects. */
export const PROVIDER_SUPPORTED_CURRENCIES = {
  stripe: ["USD", "MXN"],
  conekta: ["MXN"],
} as const satisfies Record<PaymentProviderName, readonly string[]>;

export function providerSupportsCurrency(provider: PaymentProviderName, currency: string): boolean {
  return (PROVIDER_SUPPORTED_CURRENCIES[provider] as readonly string[]).includes(
    currency.trim().toUpperCase(),
  );
}

export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

/**
 * Required monetary fields on a supported webhook event must be explicit safe
 * integers. Anything else (missing, malformed, contradictory) raises
 * `WebhookValidationError`; values are never inferred from the local order or
 * from another event type (FE-SETTLE AC-02).
 */
export function requireWebhookAmount(value: unknown): number {
  if (!Number.isSafeInteger(value)) throw new WebhookValidationError();
  return value as number;
}

/** Required event currency must be an explicit non-empty code; nothing is inferred. */
export function requireWebhookCurrency(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new WebhookValidationError();
  return value.trim().toUpperCase();
}

export interface ParsedWebhookEvent {
  provider: PaymentProviderName;
  eventId: string;
  eventType: string;
  orderId: string;
  externalPaymentId: string;
  /** Provider IDs explicitly linked by the signed event (Stripe session/intent/charge aliases). */
  externalPaymentAliases?: string[];
  amountInCents: number;
  currency: string;
  /**
   * Settlement verdict derived from explicit, verified evidence.
   * `"succeeded"` is produced **only** by verified settlement evidence (a
   * confirmed PaymentIntent with collected funds, a `paid` completion, async
   * success, Conekta `order.paid`/`charge.paid`, or the documented
   * zero-total `no_payment_required` policy) — never by session completion,
   * refund, or unsupported evidence alone (FE-SETTLE AC-03).
   */
  status: PaymentStatus;
  /** Declines that can be retried on the same order keep its reservation alive. */
  retryableFailure?: boolean;
  rawPayload: Record<string, unknown>;
}

/**
 * Minimal order projection required to open an outbound payment session.
 * Deliberately independent of the database row so adapters can be unit-tested
 * without a database connection.
 */
export interface PaymentOrderInput {
  id: string;
  orderNumber: string;
  totalInCents: number;
  currency: string;
  customerEmail?: string | null;
  customerName?: string | null;
  items?: PaymentOrderItem[];
  /** Provider-hosted success URL (Stripe Checkout / Conekta hosted checkout). */
  successUrl?: string;
  /** Provider-hosted cancel/failure URL. */
  cancelUrl?: string;
}

export interface PaymentOrderItem {
  title: string;
  unitPriceInCents: number;
  quantity: number;
  /** Keeps shipping/tax visible when Stripe product lines need compaction. */
  kind?: "product" | "shipping" | "tax";
}

export interface PaymentSessionCreated {
  status: "created";
  provider: PaymentProviderName;
  /** Provider-side session/order identifier. */
  externalId: string;
  /** Reserved for providers that return a client secret; null for redirect flows. */
  clientSecret: string | null;
  /** Hosted-checkout URL. */
  redirectUrl: string | null;
  amountInCents: number;
  currency: string;
  providerStatus: string;
  raw: Record<string, unknown>;
}

export interface PaymentSessionNotConfigured {
  status: "not_configured";
  provider: PaymentProviderName;
}

export type PaymentSessionResult = PaymentSessionCreated | PaymentSessionNotConfigured;

/**
 * Structured provider failure. Configured providers fail closed: callers get a
 * typed error instead of a silent fallback to a test/deterministic provider.
 */
export class PaymentProviderError extends Error {
  readonly provider: PaymentProviderName;
  readonly code: string;
  readonly statusCode: number | undefined;
  readonly retryable: boolean;
  /**
   * #296 / PAY-SESSION AC-01 — whether the request can be proven never to have
   * left this process.
   *
   * `false` is only set at sites that fail *before* `fetch` is called (order
   * validation, a blank idempotency key, missing hosted URLs). A transport
   * error, a timeout, a 5xx and a malformed 2xx reply do **not** prove the
   * provider did not receive the request, so they keep the conservative
   * default of `true`: "a request may have been accepted".
   */
  readonly dispatched: boolean;

  constructor(params: {
    message: string;
    provider: PaymentProviderName;
    code: string;
    statusCode?: number;
    retryable?: boolean;
    dispatched?: boolean;
    cause?: unknown;
  }) {
    super(params.message, params.cause !== undefined ? { cause: params.cause } : undefined);
    this.name = "PaymentProviderError";
    this.provider = params.provider;
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.retryable = params.retryable ?? false;
    this.dispatched = params.dispatched ?? true;
  }
}

/**
 * Normalized provider-session payment state for reconciliation (#296).
 *
 * `paid` is positive payment evidence read from the provider record; the
 * reconciliation sweep never settles an order from it (settlement stays on the
 * signed-webhook path), it only refuses to release reservations.
 * `terminal_unpaid` is the only state that can justify releasing a hold, and
 * only after the documented quiet window.
 */
export type PaymentSessionPaymentState = "open" | "paid" | "terminal_unpaid" | "unknown";

export interface PaymentSessionFound {
  status: "found";
  provider: PaymentProviderName;
  externalId: string;
  paymentState: PaymentSessionPaymentState;
  providerStatus: string;
  amountInCents: number | null;
  currency: string | null;
  redirectUrl: string | null;
  raw: Record<string, unknown>;
}

export interface PaymentSessionNotFound {
  status: "not_found";
  provider: PaymentProviderName;
  externalId: string;
}

export interface PaymentSessionLookupUnavailable {
  status: "unavailable";
  provider: PaymentProviderName;
}

/**
 * A provider-state lookup. `not_found` means the provider answered and holds no
 * such session; `unavailable` means the provider could not be asked (missing
 * configuration). A transport/HTTP failure throws a `PaymentProviderError`
 * instead of inventing either answer — an unanswered question must never be
 * read as "no payment".
 */
export type PaymentSessionLookup =
  PaymentSessionFound | PaymentSessionNotFound | PaymentSessionLookupUnavailable;

/** Validate that one provider request expresses exactly one supported, explicit order amount. */
export function validatePaymentOrder(
  provider: PaymentProviderName,
  order: PaymentOrderInput,
): void {
  if (!providerSupportsCurrency(provider, order.currency)) {
    throw new PaymentProviderError({
      provider,
      code: "unsupported_currency",
      message: `${provider} does not support ${order.currency} for this order`,
      dispatched: false,
    });
  }

  if (!Number.isSafeInteger(order.totalInCents) || order.totalInCents < 0) {
    throw new PaymentProviderError({
      provider,
      code: "invalid_order_amount",
      message: "Payment order total must be a non-negative integer number of minor units",
      dispatched: false,
    });
  }

  const items =
    order.items && order.items.length > 0
      ? order.items
      : [
          {
            title: `Order ${order.orderNumber}`,
            unitPriceInCents: order.totalInCents,
            quantity: 1,
          },
        ];
  let lineTotal = 0;
  for (const item of items) {
    if (
      !Number.isSafeInteger(item.unitPriceInCents) ||
      item.unitPriceInCents < 0 ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_order_amount",
        message:
          "Payment line items must use non-negative integer prices and positive integer quantities",
        dispatched: false,
      });
    }
    lineTotal += item.unitPriceInCents * item.quantity;
    if (!Number.isSafeInteger(lineTotal)) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_order_amount",
        message: "Payment line-item total is outside the supported integer range",
      });
    }
  }

  if (lineTotal !== order.totalInCents) {
    throw new PaymentProviderError({
      provider,
      code: "invalid_order_amount",
      message: "Payment line items must add up to the immutable order total",
      dispatched: false,
    });
  }
}

export function requireIdempotencyKey(provider: PaymentProviderName, idempotencyKey: string): void {
  if (!idempotencyKey.trim()) {
    throw new PaymentProviderError({
      provider,
      code: "invalid_idempotency_key",
      message: `${provider} createPaymentSession requires a non-empty idempotency key`,
      dispatched: false,
    });
  }
}

export function isSecureProviderUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** A 2xx reply can still be empty, truncated or a JSON scalar. The provider
 * may already have opened a session. Never treat these as a decline. */
export async function readSessionResponse(
  provider: PaymentProviderName,
  response: Response,
): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new PaymentProviderError({
      provider,
      code: "invalid_response",
      message: "Payment session response must be a JSON object",
      retryable: true,
    });
  }
  return value as Record<string, unknown>;
}

export function toNetworkPaymentError(
  provider: PaymentProviderName,
  error: unknown,
): PaymentProviderError {
  const name =
    error && typeof error === "object" && "name" in error
      ? String((error as { name?: unknown }).name ?? "")
      : "";
  const timedOut = name === "TimeoutError" || name === "AbortError";

  return new PaymentProviderError({
    provider,
    code: timedOut ? "timeout" : "network_error",
    message: timedOut
      ? `${provider} request timed out before a response was received`
      : `${provider} request failed before a response was received`,
    retryable: true,
    // A transport failure/timeout may still have reached the provider.
    dispatched: true,
    cause: error,
  });
}

function extractErrorMessage(payload: unknown): string | null {
  if (typeof payload === "string") return payload.trim() || null;
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  for (const key of ["message", "error_description", "detail"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }

  if (record.error) {
    const nested = extractErrorMessage(record.error);
    if (nested) return nested;
  }

  if (Array.isArray(record.details)) {
    for (const detail of record.details) {
      const nested = extractErrorMessage(detail);
      if (nested) return nested;
    }
  }

  return null;
}

export async function toHttpPaymentError(
  provider: PaymentProviderName,
  response: Response,
): Promise<PaymentProviderError> {
  const bodyText = await response.text().catch(() => "");
  let detail: string | null = null;

  if (bodyText) {
    try {
      detail = extractErrorMessage(JSON.parse(bodyText));
    } catch {
      detail = bodyText.slice(0, 500);
    }
  }

  return new PaymentProviderError({
    provider,
    code: `http_${response.status}`,
    statusCode: response.status,
    retryable: response.status >= 500 || response.status === 429,
    // The provider answered, so it received the request.
    dispatched: true,
    message: `${provider} request failed with HTTP ${response.status}${detail ? `: ${detail}` : ""}`,
  });
}

export interface PaymentProviderAdapter {
  readonly name: PaymentProviderName;
  isConfigured(): boolean;
  verifyWebhookSignature(rawBody: string, signatureHeader: string, secret?: string): boolean;
  parseWebhookEvent(rawBody: string, signatureHeader: string, secret?: string): ParsedWebhookEvent;
  createPaymentSession(
    order: PaymentOrderInput,
    idempotencyKey: string,
  ): Promise<PaymentSessionResult>;
  /**
   * Reads the current provider-side state of one session (#296 AC-02). Recovery
   * uses it to distinguish "the session exists but was never stored locally"
   * from "no payment was ever started", instead of inferring either from a
   * missing local row.
   */
  retrievePaymentSession(externalId: string): Promise<PaymentSessionLookup>;
}
