import crypto from "node:crypto";
import {
  ParsedWebhookEvent,
  PaymentOrderInput,
  PaymentOrderItem,
  PaymentProviderAdapter,
  PaymentProviderError,
  WebhookValidationError,
  PaymentSessionLookup,
  PaymentSessionPaymentState,
  PaymentSessionResult,
  requireIdempotencyKey,
  requireWebhookAmount,
  requireWebhookCurrency,
  toHttpPaymentError,
  toNetworkPaymentError,
  validatePaymentOrder,
} from "./types";
import { resolveWebhookVerificationSecret } from "./webhook-verification";

const STRIPE_CHECKOUT_SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";
const STRIPE_CHECKOUT_SESSION_URL = "https://api.stripe.com/v1/checkout/sessions/";
const PROVIDER_TIMEOUT_MS = 30_000;

function isSecureProviderUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const STRIPE_MAX_LINE_ITEMS = 100;

/** Keep shipping and tax explicit while compacting oversized product carts. */
function stripeLineItems(order: PaymentOrderInput): PaymentOrderItem[] {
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
  if (items.length <= STRIPE_MAX_LINE_ITEMS) return items;

  const nonProductItems = items.filter((item) => item.kind === "shipping" || item.kind === "tax");
  const productItems = items.filter((item) => item.kind !== "shipping" && item.kind !== "tax");
  const productTotalInCents = productItems.reduce(
    (total, item) => total + item.unitPriceInCents * item.quantity,
    0,
  );
  const compacted: PaymentOrderItem[] = [
    ...(productItems.length > 0
      ? [
          {
            title: `Products (${productItems.length} lines)`,
            unitPriceInCents: productTotalInCents,
            quantity: 1,
            kind: "product" as const,
          },
        ]
      : []),
    ...nonProductItems,
  ];

  if (compacted.length > STRIPE_MAX_LINE_ITEMS) {
    throw new PaymentProviderError({
      provider: "stripe",
      code: "invalid_order_amount",
      message: "Stripe Checkout cannot represent this order within its line-item limit",
    });
  }
  return compacted;
}

interface StripeCheckoutSessionResponse {
  id?: string;
  url?: string | null;
  status?: string;
  amount_total?: number | null;
  currency?: string | null;
  payment_status?: string;
}

/** The provider-object fields the settlement classifier may read. */
interface StripeWebhookObject {
  id: string;
  amount?: number;
  amount_received?: number;
  amount_total?: number | null;
  amount_refunded?: number;
  refunded?: boolean;
  currency?: string;
  payment_status?: string;
  metadata?: Record<string, string>;
  client_reference_id?: string;
  payment_intent?: string | null;
  latest_charge?: string | null;
}

interface StripeEventClassification {
  amountInCents: number;
  currency: string;
  status: ParsedWebhookEvent["status"];
  retryableFailure: boolean;
}

/**
 * Explicit settlement classification (FE-SETTLE AC-02/AC-03).
 *
 * `succeeded` is produced only by verified settlement evidence:
 *
 * - `payment_intent.succeeded` with positive collected funds,
 * - `checkout.session.async_payment_succeeded` with `payment_status: "paid"`,
 * - `checkout.session.completed` with `payment_status: "paid"` and positive
 *   funds, or `payment_status: "no_payment_required"` for the documented
 *   zero-total policy (`amount_total` must be 0, matching a zero-total order).
 *
 * A completed hosted session is a different event from a confirmed payment:
 * `payment_status: "unpaid"` is recorded as `pending` while async settlement is
 * outstanding, and a missing or unknown `payment_status` is contradictory
 * evidence that raises `WebhookValidationError`. Refund events never settle
 * anything — a partial refund keeps whatever status the payment already holds
 * (see `nextPaymentStatus`) and a full refund is terminal.
 *
 * Unsupported event types map to `pending` with best-effort money: they can
 * never produce a success transition, and because failed validation is never
 * recorded in the replay ledger, no rejected or unsupported event can suppress
 * a later valid one.
 */
function classifyStripeEvent(
  eventType: string,
  obj: StripeWebhookObject,
): StripeEventClassification {
  switch (eventType) {
    case "payment_intent.succeeded": {
      // Positive payment evidence: a confirmed PaymentIntent with funds
      // collected. `amount_received` is authoritative; `amount` is the
      // attempted fallback. Zero collected funds on a succeeded intent is
      // contradictory.
      const amountInCents = requireWebhookAmount(obj.amount_received ?? obj.amount);
      if (amountInCents <= 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "succeeded",
        retryableFailure: false,
      };
    }
    case "payment_intent.payment_failed": {
      // A failed PaymentIntent has amount_received === 0 even though its
      // attempted amount is `amount`. Never validate a failed attempt against
      // zero or borrow the local order total.
      const amountInCents = requireWebhookAmount(obj.amount);
      if (amountInCents <= 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "failed",
        retryableFailure: true,
      };
    }
    case "charge.failed": {
      const amountInCents = requireWebhookAmount(obj.amount);
      if (amountInCents <= 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "failed",
        retryableFailure: true,
      };
    }
    case "charge.refunded": {
      // Stripe emits charge.refunded for partial as well as full refunds. Only
      // an explicit full-refund signal may make this payment terminally
      // refunded; a partial refund is not settlement evidence and must never
      // produce a success transition of its own.
      const amountInCents = requireWebhookAmount(obj.amount);
      const amountRefunded = requireWebhookAmount(obj.amount_refunded);
      if (amountInCents <= 0 || amountRefunded < 0 || amountRefunded > amountInCents) {
        throw new WebhookValidationError();
      }
      const fullRefund = amountRefunded >= amountInCents;
      if (typeof obj.refunded === "boolean" && obj.refunded !== fullRefund) {
        throw new WebhookValidationError();
      }
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: fullRefund ? "refunded" : "pending",
        retryableFailure: false,
      };
    }
    case "checkout.session.completed": {
      // A completed hosted session is not a confirmed payment. Settlement
      // depends on explicit payment evidence in `payment_status`.
      const amountInCents = requireWebhookAmount(obj.amount_total);
      if (amountInCents < 0) throw new WebhookValidationError();
      const currency = requireWebhookCurrency(obj.currency);
      const paymentStatus = typeof obj.payment_status === "string" ? obj.payment_status.trim() : "";
      if (!paymentStatus) throw new WebhookValidationError();
      switch (paymentStatus) {
        case "paid":
          // Positive payment evidence: Stripe reports successful collection of
          // funds. Zero collected funds with a paid status is contradictory.
          if (amountInCents === 0) throw new WebhookValidationError();
          return { amountInCents, currency, status: "succeeded", retryableFailure: false };
        case "no_payment_required":
          // Explicit policy: a zero-total order needs no funds, so a session
          // whose amount_total is 0 settles without payment evidence — but only
          // against a matching zero-total order snapshot. Anything else is
          // contradictory and rejected.
          if (amountInCents !== 0) throw new WebhookValidationError();
          return { amountInCents, currency, status: "succeeded", retryableFailure: false };
        case "unpaid":
          // Completion without settlement: record the attempt and wait for
          // `async_payment_succeeded` / `async_payment_failed`.
          return { amountInCents, currency, status: "pending", retryableFailure: false };
        default:
          // Missing/unknown payment status is unsupported evidence: it cannot
          // produce a success transition and is rejected before any state
          // change so a later valid event is never suppressed.
          throw new WebhookValidationError();
      }
    }
    case "checkout.session.async_payment_succeeded": {
      const amountInCents = requireWebhookAmount(obj.amount_total);
      if (amountInCents <= 0) throw new WebhookValidationError();
      const paymentStatus = typeof obj.payment_status === "string" ? obj.payment_status.trim() : "";
      if (paymentStatus !== "paid") throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "succeeded",
        retryableFailure: false,
      };
    }
    case "checkout.session.async_payment_failed": {
      const amountInCents = requireWebhookAmount(obj.amount_total);
      if (amountInCents < 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "failed",
        retryableFailure: false,
      };
    }
    case "checkout.session.expired": {
      const amountInCents = requireWebhookAmount(obj.amount_total);
      if (amountInCents < 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "failed",
        retryableFailure: false,
      };
    }
    default: {
      // Unsupported evidence: recorded at most as `pending` with best-effort
      // money. The service still reconciles it against the immutable order
      // snapshot, so it can neither settle an order nor suppress a later valid
      // event.
      const rawAmount = obj.amount_received ?? obj.amount ?? obj.amount_total;
      return {
        amountInCents: Number.isSafeInteger(rawAmount) ? (rawAmount as number) : Number.NaN,
        currency: typeof obj.currency === "string" ? obj.currency.trim().toUpperCase() : "",
        status: "pending",
        retryableFailure: false,
      };
    }
  }
}

/**
 * Normalized reconciliation state for one Stripe Checkout Session.
 *
 * `complete` + `unpaid` is *not* terminal: Stripe uses it while an asynchronous
 * payment method settles. Only explicit `expired` without collected funds is
 * terminal no-payment evidence.
 */
function classifyStripeSessionLookup(
  providerStatus: string,
  paymentStatus: string,
): PaymentSessionPaymentState {
  const collected = paymentStatus === "paid" || paymentStatus === "no_payment_required";
  switch (providerStatus) {
    case "open":
      return "open";
    case "complete":
      return collected ? "paid" : "open";
    case "expired":
      return collected ? "paid" : "terminal_unpaid";
    default:
      return "unknown";
  }
}

export function isRetryableStripeDecline(type: unknown) {
  return type === "payment_intent.payment_failed" || type === "charge.failed";
}

export class StripeAdapter implements PaymentProviderAdapter {
  readonly name = "stripe" as const;

  isConfigured(): boolean {
    return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  }

  /**
   * Generates a valid Stripe signature header for testing and validation.
   */
  static generateSignatureHeader(rawBody: string, secret: string, timestamp?: number): string {
    const t = timestamp ?? Math.floor(Date.now() / 1000);
    const payload = `${t}.${rawBody}`;
    const signature = crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
    return `t=${t},v1=${signature}`;
  }

  /**
   * Validates Stripe-Signature header using HMAC-SHA256 and constant-time comparison.
   *
   * The verification secret is resolved through the shared fail-closed policy
   * (see `webhook-verification.ts`): in deployed environments missing, blank or
   * development-only material refuses verification instead of falling back to
   * the public development default. An explicit `secret` argument (isolated
   * fixtures) wins over environment resolution everywhere except when it is
   * development-only material in a deployed environment.
   */
  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string,
    secret?: string,
    toleranceSeconds = 300,
  ): boolean {
    if (!signatureHeader || !rawBody) return false;

    const resolution = resolveWebhookVerificationSecret("stripe", process.env, secret);
    if (resolution.status !== "resolved") return false;

    const parts = signatureHeader.split(",").reduce(
      (acc, item) => {
        const [key, val] = item.trim().split("=");
        if (key && val) acc[key] = val;
        return acc;
      },
      {} as Record<string, string>,
    );

    const timestampStr = parts["t"];
    const expectedSignature = parts["v1"];

    if (!timestampStr || !expectedSignature) return false;

    const timestamp = parseInt(timestampStr, 10);
    if (Number.isNaN(timestamp)) return false;

    // Guard against timestamp replay attacks
    const current = Math.floor(Date.now() / 1000);
    if (Math.abs(current - timestamp) > toleranceSeconds) {
      return false;
    }

    const payload = `${timestamp}.${rawBody}`;
    const computedSignature = crypto
      .createHmac("sha256", resolution.secret)
      .update(payload, "utf8")
      .digest("hex");

    try {
      return crypto.timingSafeEqual(
        Buffer.from(computedSignature, "hex"),
        Buffer.from(expectedSignature, "hex"),
      );
    } catch {
      return false;
    }
  }

  /**
   * Parses Stripe webhook event payload and extracts domain identifiers.
   *
   * The raw body is verified before any parsing (AC-02), and every supported
   * event is classified by explicit settlement evidence (AC-03):
   * `checkout.session.completed` alone never settles an order — only `paid`
   * with positive funds, the documented `no_payment_required` zero-total
   * policy, a confirmed PaymentIntent, or `async_payment_succeeded` may produce
   * a `succeeded` status. Missing, malformed, contradictory or unknown
   * evidence raises `WebhookValidationError` before any state change, so it can
   * neither settle an order nor suppress a later valid event.
   */
  parseWebhookEvent(rawBody: string, signatureHeader: string, secret?: string): ParsedWebhookEvent {
    if (!this.verifyWebhookSignature(rawBody, signatureHeader, secret)) {
      throw new WebhookValidationError();
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      throw new WebhookValidationError();
    }
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("data" in parsed) ||
      !parsed.data ||
      typeof parsed.data !== "object" ||
      !("object" in parsed.data) ||
      !parsed.data.object ||
      typeof parsed.data.object !== "object"
    ) {
      throw new WebhookValidationError();
    }
    const event = parsed as {
      id: string;
      type: string;
      data: {
        object: StripeWebhookObject;
      };
    };

    const obj = event.data.object;
    const orderId = obj.metadata?.orderId || obj.metadata?.order_id || obj.client_reference_id;

    if (
      typeof event.id !== "string" ||
      !event.id.trim() ||
      typeof event.type !== "string" ||
      !event.type.trim() ||
      typeof obj.id !== "string" ||
      !obj.id.trim() ||
      typeof orderId !== "string" ||
      !orderId.trim()
    ) {
      throw new WebhookValidationError();
    }

    // Stripe event objects carry different monetary fields per event type, and
    // settlement requires explicit positive evidence. The classifier validates
    // each supported event's required monetary fields and payment status and
    // never borrows a value from the local order or from another event type.
    const classification = classifyStripeEvent(event.type, obj);

    return {
      provider: "stripe",
      eventId: event.id,
      eventType: event.type,
      orderId,
      externalPaymentId: obj.id,
      externalPaymentAliases: [
        ...new Set(
          [obj.payment_intent, obj.latest_charge].filter(
            (value): value is string =>
              typeof value === "string" && Boolean(value.trim()) && value !== obj.id,
          ),
        ),
      ],
      amountInCents: classification.amountInCents,
      currency: classification.currency,
      status: classification.status,
      retryableFailure: classification.retryableFailure,
      rawPayload: event as unknown as Record<string, unknown>,
    };
  }

  /**
   * #296 AC-02 — read one Checkout Session's current state.
   *
   * Only explicit Stripe fields are classified; nothing is inferred from the
   * local order. `expired` with an unpaid session is terminal *evidence*, but
   * an asynchronous payment method can still complete afterwards, so callers
   * must still honour their quiet window before releasing reservations.
   */
  async retrievePaymentSession(externalId: string): Promise<PaymentSessionLookup> {
    const id = externalId.trim();
    if (!id) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_request",
        message: "Stripe session lookup requires a non-empty session id",
        dispatched: false,
      });
    }
    if (!this.isConfigured()) return { status: "unavailable", provider: "stripe" };

    let response: Response;
    try {
      response = await fetch(`${STRIPE_CHECKOUT_SESSION_URL}${encodeURIComponent(id)}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}` },
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });
    } catch (error) {
      throw toNetworkPaymentError("stripe", error);
    }

    if (response.status === 404) {
      return { status: "not_found", provider: "stripe", externalId: id };
    }
    if (!response.ok) {
      throw await toHttpPaymentError("stripe", response);
    }

    let payload: StripeCheckoutSessionResponse;
    try {
      payload = (await response.json()) as StripeCheckoutSessionResponse;
    } catch (error) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_response",
        message: "Stripe returned a session lookup that was not valid JSON",
        retryable: true,
        cause: error,
      });
    }
    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      typeof payload.id !== "string" ||
      !payload.id.trim()
    ) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_response",
        message: "Stripe session lookup did not include a usable session id",
        retryable: true,
      });
    }

    const providerStatus = typeof payload.status === "string" ? payload.status.trim() : "";
    const paymentStatus =
      typeof payload.payment_status === "string" ? payload.payment_status.trim() : "";

    return {
      status: "found",
      provider: "stripe",
      externalId: payload.id.trim(),
      paymentState: classifyStripeSessionLookup(providerStatus, paymentStatus),
      providerStatus: providerStatus || "unknown",
      amountInCents: Number.isSafeInteger(payload.amount_total)
        ? (payload.amount_total as number)
        : null,
      currency:
        typeof payload.currency === "string" && payload.currency.trim()
          ? payload.currency.trim().toUpperCase()
          : null,
      redirectUrl:
        typeof payload.url === "string" && isSecureProviderUrl(payload.url) ? payload.url : null,
      raw: payload as unknown as Record<string, unknown>,
    };
  }

  /**
   * Creates a Stripe Checkout Session through the REST API using native fetch.
   * Missing credentials report `not_configured`; configured providers fail
   * closed with a structured PaymentProviderError on transport/HTTP errors.
   */
  async createPaymentSession(
    order: PaymentOrderInput,
    idempotencyKey: string,
  ): Promise<PaymentSessionResult> {
    validatePaymentOrder("stripe", order);
    if (!this.isConfigured()) {
      return { status: "not_configured", provider: "stripe" };
    }

    requireIdempotencyKey("stripe", idempotencyKey);

    if (!order.successUrl || !order.cancelUrl) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_request",
        message: "Stripe Checkout Sessions require successUrl and cancelUrl",
        // Rejected before the request is built, so nothing reached the provider.
        dispatched: false,
      });
    }

    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("success_url", order.successUrl);
    form.set("cancel_url", order.cancelUrl);
    form.set("client_reference_id", order.id);
    form.set("metadata[orderId]", order.id);
    form.set("metadata[orderNumber]", order.orderNumber);
    form.set("payment_intent_data[metadata][orderId]", order.id);
    form.set("payment_intent_data[metadata][orderNumber]", order.orderNumber);
    if (order.customerEmail) form.set("customer_email", order.customerEmail);

    const items = stripeLineItems(order);

    items.forEach((item, index) => {
      form.set(`line_items[${index}][price_data][currency]`, order.currency.trim().toLowerCase());
      form.set(`line_items[${index}][price_data][product_data][name]`, item.title);
      form.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitPriceInCents));
      form.set(`line_items[${index}][quantity]`, String(item.quantity));
    });

    let response: Response;
    try {
      response = await fetch(STRIPE_CHECKOUT_SESSIONS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Idempotency-Key": idempotencyKey,
        },
        body: form.toString(),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });
    } catch (error) {
      throw toNetworkPaymentError("stripe", error);
    }

    if (!response.ok) {
      throw await toHttpPaymentError("stripe", response);
    }

    let payload: StripeCheckoutSessionResponse;
    try {
      payload = (await response.json()) as StripeCheckoutSessionResponse;
    } catch (error) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_response",
        message: "Stripe returned a response that was not valid JSON",
        retryable: true,
        cause: error,
      });
    }

    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      typeof payload.id !== "string" ||
      !payload.id.trim() ||
      !Number.isSafeInteger(payload.amount_total) ||
      typeof payload.currency !== "string" ||
      !payload.currency.trim() ||
      typeof payload.url !== "string" ||
      !isSecureProviderUrl(payload.url)
    ) {
      throw new PaymentProviderError({
        provider: "stripe",
        code: "invalid_response",
        message:
          "Stripe Checkout Session response did not include a usable id, amount, currency, and HTTPS URL",
        retryable: true,
      });
    }

    return {
      status: "created",
      provider: "stripe",
      externalId: payload.id.trim(),
      clientSecret: null,
      redirectUrl: payload.url ?? null,
      amountInCents: payload.amount_total as number,
      currency: payload.currency.trim().toUpperCase(),
      providerStatus: payload.status ?? payload.payment_status ?? "unknown",
      raw: payload as Record<string, unknown>,
    };
  }
}

export const stripeAdapter = new StripeAdapter();
