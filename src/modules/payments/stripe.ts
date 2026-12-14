import crypto from "node:crypto";
import {
  ParsedWebhookEvent,
  PaymentOrderInput,
  PaymentOrderItem,
  PaymentProviderAdapter,
  PaymentProviderError,
  WebhookValidationError,
  PaymentSessionResult,
  requireIdempotencyKey,
  toHttpPaymentError,
  toNetworkPaymentError,
  validatePaymentOrder,
} from "./types";

const STRIPE_CHECKOUT_SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";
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
   */
  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string,
    secret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_default_dev_secret",
    toleranceSeconds = 300,
  ): boolean {
    if (!signatureHeader || !rawBody) return false;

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
      .createHmac("sha256", secret)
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
   */
  parseWebhookEvent(
    rawBody: string,
    signatureHeader: string,
    secret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_default_dev_secret",
  ): ParsedWebhookEvent {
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
        object: {
          id: string;
          amount?: number;
          amount_received?: number;
          amount_total?: number;
          amount_refunded?: number;
          refunded?: boolean;
          currency?: string;
          payment_status?: string;
          metadata?: Record<string, string>;
          client_reference_id?: string;
          payment_intent?: string | null;
          latest_charge?: string | null;
        };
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

    // Stripe event objects carry different monetary fields. A failed
    // PaymentIntent has amount_received === 0 even though its attempted amount
    // is `amount`; Checkout Sessions use amount_total. Never validate a failed
    // attempt against zero or borrow the local order total.
    const amountInCents = event.type.startsWith("checkout.session.")
      ? obj.amount_total
      : event.type === "payment_intent.succeeded"
        ? (obj.amount_received ?? obj.amount)
        : event.type === "payment_intent.payment_failed" || event.type.startsWith("charge.")
          ? obj.amount
          : (obj.amount_received ?? obj.amount ?? obj.amount_total);
    let status: ParsedWebhookEvent["status"] = "pending";
    if (
      event.type === "payment_intent.succeeded" ||
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      status = "succeeded";
    } else if (
      event.type === "payment_intent.payment_failed" ||
      event.type === "charge.failed" ||
      event.type === "checkout.session.async_payment_failed" ||
      event.type === "checkout.session.expired"
    ) {
      status = "failed";
    } else if (event.type === "charge.refunded") {
      // Stripe emits charge.refunded for partial as well as full refunds.
      // Preserve the settled status after a partial refund; only an explicit
      // full-refund signal may make this payment terminally refunded.
      const fullRefund =
        obj.refunded === true ||
        (Number.isSafeInteger(obj.amount) &&
          Number.isSafeInteger(obj.amount_refunded) &&
          (obj.amount_refunded as number) >= (obj.amount as number));
      status = fullRefund ? "refunded" : "succeeded";
    }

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
      amountInCents: Number.isSafeInteger(amountInCents) ? (amountInCents as number) : Number.NaN,
      currency: typeof obj.currency === "string" ? obj.currency.trim().toUpperCase() : "",
      status,
      retryableFailure:
        event.type === "payment_intent.payment_failed" || event.type === "charge.failed",
      rawPayload: event as unknown as Record<string, unknown>,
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
