import crypto from "node:crypto";
import {
  ParsedWebhookEvent,
  PaymentOrderInput,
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

const CONEKTA_ORDERS_URL = "https://api.conekta.io/orders";
const CONEKTA_ACCEPT_HEADER = "application/vnd.conekta-v2.1.0+json";
const PROVIDER_TIMEOUT_MS = 30_000;

function isSecureProviderUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

interface ConektaOrderResponse {
  id?: string;
  amount?: number | null;
  currency?: string | null;
  payment_status?: string;
  checkout?: { url?: string | null } | null;
}

/** The provider-object fields the settlement classifier may read. */
interface ConektaWebhookObject {
  id: string;
  amount?: number;
  currency?: string;
  payment_intent?: string | null;
  latest_charge?: string | null;
  metadata?: Record<string, string>;
}

interface ConektaEventClassification {
  amountInCents: number;
  currency: string;
  status: ParsedWebhookEvent["status"];
  retryableFailure: boolean;
}

/**
 * Explicit settlement classification (FE-SETTLE AC-02/AC-03).
 *
 * `succeeded` is produced only by Conekta's positive payment controls,
 * `order.paid` / `charge.paid`, with explicit positive funds and currency.
 * A paid claim with zero or absent funds is contradictory and rejected.
 * `order.canceled` / `order.expired` are definitive failures (non-retryable).
 * Unsupported event types map to `pending` with best-effort money: they can
 * never produce a success transition nor suppress a later valid event.
 */
function classifyConektaEvent(
  eventType: string,
  obj: ConektaWebhookObject,
): ConektaEventClassification {
  switch (eventType) {
    case "order.paid":
    case "charge.paid": {
      const amountInCents = requireWebhookAmount(obj.amount);
      if (amountInCents <= 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "succeeded",
        retryableFailure: false,
      };
    }
    case "order.canceled":
    case "order.expired": {
      const amountInCents = requireWebhookAmount(obj.amount);
      if (amountInCents < 0) throw new WebhookValidationError();
      return {
        amountInCents,
        currency: requireWebhookCurrency(obj.currency),
        status: "failed",
        retryableFailure: false,
      };
    }
    default: {
      const rawAmount = obj.amount;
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
 * Resolves the Conekta webhook verification secret (ISS-122, FE-SETTLE AC-01).
 *
 * Precedence is owned by `webhook-verification.ts` (shared with the release
 * checks): the documented `CONEKTA_WEBHOOK_SECRET` wins when set,
 * `CONEKTA_SECRET_KEY` remains a legacy fallback for existing deployments, and
 * the development default applies only outside deployed environments when
 * neither is set. In deployed environments missing, blank or development-only
 * material refuses verification instead of accepting the public dev secret.
 */
function resolveWebhookSecret(explicitSecret?: string): string | null {
  const resolution = resolveWebhookVerificationSecret("conekta", process.env, explicitSecret);
  return resolution.status === "resolved" ? resolution.secret : null;
}

/** Normalized reconciliation state for one Conekta order (#296 AC-02). */
function classifyConektaSessionLookup(paymentStatus: string): PaymentSessionPaymentState {
  switch (paymentStatus) {
    case "paid":
      return "paid";
    case "expired":
    case "canceled":
      return "terminal_unpaid";
    // A declined *charge attempt* is not proof that the hosted order can no
    // longer be paid: the buyer can retry another card on the same checkout page.
    // Until the provider confirms the order state, a decline is `unknown`, which
    // can never justify releasing a hold (CODE-REVIEW #353).
    case "declined":
      return "unknown";
    case "pending_payment":
    case "pre_authorized":
      return "open";
    default:
      return "unknown";
  }
}

export class ConektaAdapter implements PaymentProviderAdapter {
  readonly name = "conekta" as const;

  isConfigured(): boolean {
    return Boolean(process.env.CONEKTA_PRIVATE_KEY?.trim());
  }

  /**
   * Generates a Conekta digest signature for testing.
   */
  static generateSignatureHeader(rawBody: string, secret: string): string {
    return crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  }

  /**
   * Validates Conekta webhook digest or header signature.
   *
   * The verification secret is resolved through the shared fail-closed policy
   * (see `webhook-verification.ts`): in deployed environments missing, blank or
   * development-only material refuses verification. An explicit `secret`
   * argument (isolated fixtures) wins over environment resolution everywhere
   * except when it is development-only material in a deployed environment.
   */
  verifyWebhookSignature(rawBody: string, signatureHeader: string, secret?: string): boolean {
    if (!signatureHeader || !rawBody) return false;

    const resolvedSecret = resolveWebhookSecret(secret);
    if (!resolvedSecret) return false;

    const computed = crypto
      .createHmac("sha256", resolvedSecret)
      .update(rawBody, "utf8")
      .digest("hex");

    try {
      return crypto.timingSafeEqual(
        Buffer.from(computed, "hex"),
        Buffer.from(signatureHeader.trim(), "hex"),
      );
    } catch {
      return false;
    }
  }

  /**
   * Parses a signed Conekta event. The raw body is verified before parsing
   * (FE-SETTLE AC-02); supported event types are classified by explicit
   * settlement evidence (`order.paid` / `charge.paid` are positive controls),
   * and every supported type requires its monetary fields. Missing, malformed
   * or contradictory evidence raises `WebhookValidationError` before any state
   * change.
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
        object: ConektaWebhookObject;
      };
    };

    const obj = event.data.object;
    const orderId = obj.metadata?.orderId || obj.metadata?.order_id;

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

    // Conekta event types require explicit monetary fields and settlement
    // evidence: `order.paid` / `charge.paid` are positive controls, and
    // nothing may borrow a value from the local order (FE-SETTLE AC-02).
    const classification = classifyConektaEvent(event.type, obj);

    return {
      provider: "conekta",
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
   * #296 AC-02 — read one Conekta order's current state.
   *
   * Only explicit Conekta fields are classified. Conekta exposes a single
   * `payment_status` per order, so `expired` / `canceled` are terminal
   * no-payment evidence for that order. `declined` is deliberately **not**:
   * a declined charge attempt leaves the hosted order payable with another
   * card, so it stays `unknown`. Anything unrecognized stays `unknown` too and
   * can never justify releasing a reservation.
   */
  async retrievePaymentSession(externalId: string): Promise<PaymentSessionLookup> {
    const id = externalId.trim();
    if (!id) {
      throw new PaymentProviderError({
        provider: "conekta",
        code: "invalid_request",
        message: "Conekta order lookup requires a non-empty order id",
        dispatched: false,
      });
    }
    const apiKey = process.env.CONEKTA_PRIVATE_KEY?.trim();
    if (!apiKey) return { status: "unavailable", provider: "conekta" };

    let response: Response;
    try {
      response = await fetch(`${CONEKTA_ORDERS_URL}/${encodeURIComponent(id)}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: CONEKTA_ACCEPT_HEADER,
          "Accept-Language": "en",
        },
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });
    } catch (error) {
      throw toNetworkPaymentError("conekta", error);
    }

    if (response.status === 404) {
      return { status: "not_found", provider: "conekta", externalId: id };
    }
    if (!response.ok) {
      throw await toHttpPaymentError("conekta", response);
    }

    let body: ConektaOrderResponse;
    try {
      body = (await response.json()) as ConektaOrderResponse;
    } catch (error) {
      throw new PaymentProviderError({
        provider: "conekta",
        code: "invalid_response",
        message: "Conekta returned an order lookup that was not valid JSON",
        retryable: true,
        cause: error,
      });
    }
    if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.id !== "string") {
      throw new PaymentProviderError({
        provider: "conekta",
        code: "invalid_response",
        message: "Conekta order lookup did not include a usable order id",
        retryable: true,
      });
    }

    const paymentStatus = typeof body.payment_status === "string" ? body.payment_status.trim() : "";

    return {
      status: "found",
      provider: "conekta",
      externalId: body.id.trim(),
      paymentState: classifyConektaSessionLookup(paymentStatus),
      providerStatus: paymentStatus || "unknown",
      amountInCents: Number.isSafeInteger(body.amount) ? (body.amount as number) : null,
      currency:
        typeof body.currency === "string" && body.currency.trim()
          ? body.currency.trim().toUpperCase()
          : null,
      redirectUrl:
        typeof body.checkout?.url === "string" && isSecureProviderUrl(body.checkout.url)
          ? body.checkout.url
          : null,
      raw: body as unknown as Record<string, unknown>,
    };
  }

  /**
   * Creates a Conekta order with a hosted-payment checkout through the REST API.
   * Missing credentials report `not_configured`; configured providers fail
   * closed with a structured PaymentProviderError on transport/HTTP errors.
   */
  async createPaymentSession(
    order: PaymentOrderInput,
    idempotencyKey: string,
  ): Promise<PaymentSessionResult> {
    validatePaymentOrder("conekta", order);
    const apiKey = process.env.CONEKTA_PRIVATE_KEY?.trim();
    if (!apiKey) {
      return { status: "not_configured", provider: "conekta" };
    }

    requireIdempotencyKey("conekta", idempotencyKey);

    const lineItems =
      order.items && order.items.length > 0
        ? order.items.map((item) => ({
            name: item.title,
            unit_price: item.unitPriceInCents,
            quantity: item.quantity,
          }))
        : [
            {
              name: `Order ${order.orderNumber}`,
              unit_price: order.totalInCents,
              quantity: 1,
            },
          ];

    const customerInfo: Record<string, string> = {
      name: order.customerName?.trim() || "Customer",
    };
    if (order.customerEmail) customerInfo.email = order.customerEmail;

    const payload = {
      currency: order.currency.trim().toUpperCase(),
      customer_info: customerInfo,
      line_items: lineItems,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
      checkout: {
        type: "HostedPayment",
        allowed_payment_methods: ["card", "cash", "bank_transfer"],
        ...(order.successUrl ? { success_url: order.successUrl } : {}),
        ...(order.cancelUrl ? { failure_url: order.cancelUrl } : {}),
      },
    };

    let response: Response;
    try {
      response = await fetch(CONEKTA_ORDERS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/vnd.conekta-v2.1.0+json",
          "Content-Type": "application/json",
          "Accept-Language": "en",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });
    } catch (error) {
      throw toNetworkPaymentError("conekta", error);
    }

    if (!response.ok) {
      throw await toHttpPaymentError("conekta", response);
    }

    let body: ConektaOrderResponse;
    try {
      body = (await response.json()) as ConektaOrderResponse;
    } catch (error) {
      throw new PaymentProviderError({
        provider: "conekta",
        code: "invalid_response",
        message: "Conekta returned a response that was not valid JSON",
        retryable: true,
        cause: error,
      });
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.id !== "string" ||
      !body.id.trim() ||
      !Number.isSafeInteger(body.amount) ||
      typeof body.currency !== "string" ||
      !body.currency.trim() ||
      typeof body.checkout?.url !== "string" ||
      !isSecureProviderUrl(body.checkout.url)
    ) {
      throw new PaymentProviderError({
        provider: "conekta",
        code: "invalid_response",
        message:
          "Conekta order response did not include a usable id, amount, currency, and HTTPS checkout URL",
        retryable: true,
      });
    }

    return {
      status: "created",
      provider: "conekta",
      externalId: body.id.trim(),
      clientSecret: null,
      redirectUrl: body.checkout?.url ?? null,
      amountInCents: body.amount as number,
      currency: body.currency.trim().toUpperCase(),
      providerStatus: body.payment_status ?? "unknown",
      raw: body as Record<string, unknown>,
    };
  }
}

export const conektaAdapter = new ConektaAdapter();
