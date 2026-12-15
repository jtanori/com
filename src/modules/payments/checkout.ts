import { createHash } from "node:crypto";
import {
  PaymentProviderError,
  providerSupportsCurrency,
  type PaymentOrderInput,
  type PaymentProviderName,
} from "./types";

export type CheckoutPaymentErrorCode =
  "payment_not_configured" | "payment_failed" | "payment_pending";

const CHECKOUT_MESSAGE_KEYS: Record<CheckoutPaymentErrorCode, string> = {
  payment_not_configured: "Checkout.paymentNotConfigured",
  payment_failed: "Checkout.paymentFailed",
  payment_pending: "Checkout.paymentPending",
};

/**
 * Checkout-facing payment failure. The message key is resolved by the UI layer;
 * catalogs are intentionally not edited by the payments module.
 */
export class CheckoutPaymentError extends Error {
  readonly code: CheckoutPaymentErrorCode;
  readonly messageKey: string;
  readonly provider: PaymentProviderName | undefined;
  readonly retryable: boolean;

  constructor(code: CheckoutPaymentErrorCode, provider?: PaymentProviderName, cause?: unknown) {
    const messageKey = CHECKOUT_MESSAGE_KEYS[code];
    super(messageKey, cause !== undefined ? { cause } : undefined);
    this.name = "CheckoutPaymentError";
    this.code = code;
    this.messageKey = messageKey;
    this.provider = provider;
    this.retryable = code === "payment_pending";
  }
}

const PROVIDER_PRIORITY: readonly PaymentProviderName[] = ["stripe", "conekta"];

/** Choose a configured provider that can process the order denomination. */
export function selectConfiguredProvider(
  preferred: PaymentProviderName | undefined,
  currency: string,
  configuredProviders: readonly PaymentProviderName[],
): PaymentProviderName | null {
  const configured = new Set(configuredProviders);
  const candidates = preferred
    ? [preferred, ...PROVIDER_PRIORITY.filter((provider) => provider !== preferred)]
    : PROVIDER_PRIORITY;
  return (
    candidates.find(
      (provider) => configured.has(provider) && providerSupportsCurrency(provider, currency),
    ) ?? null
  );
}

/**
 * Stable across retries for the same cart contents. Changing a line quantity or
 * adding/removing an item produces a new key, not permission to reserve a
 * line still claimed by another non-cancelled order.
 *
 * This key identifies one checkout *attempt*. It is deliberately not reused as
 * the provider idempotency key: a definitive failure needs a fresh attempt,
 * while an ambiguous failure must keep reusing the same provider session.
 */
export function stableCheckoutIdempotencyKey(
  cartId: string,
  items: Array<{ id: string; quantity: number }>,
): string {
  const state = items
    .map((item) => `${item.id}:${item.quantity}`)
    .sort()
    .join("|");
  return `checkout_${createHash("sha256").update(`${cartId}|${state}`).digest("hex")}`;
}

/**
 * Provider idempotency is scoped per order, so retrying a `pending_payment`
 * order reuses its original Stripe session/Conekta order. A fresh order after a
 * definitive failure gets a fresh provider key.
 */
export function providerIdempotencyKey(orderId: string): string {
  return `checkout_${orderId}`;
}

/**
 * #296 — stable fingerprint of the exact projection sent to the provider.
 *
 * Recovery replays a `dispatching` attempt with its original idempotency key.
 * A provider rejection only says something about the *original* dispatch when
 * the replay is byte-identical, so the sweep compares this fingerprint with the
 * one recorded before the first request and refuses to treat a rejection of a
 * diverged replay as evidence. Fields excluded here (`raw`, provider extras) are
 * never part of the outbound request body.
 */
export function paymentRequestFingerprint(order: PaymentOrderInput): string {
  const canonical = JSON.stringify({
    id: order.id,
    orderNumber: order.orderNumber,
    totalInCents: order.totalInCents,
    currency: order.currency,
    customerEmail: order.customerEmail ?? null,
    customerName: order.customerName ?? null,
    successUrl: order.successUrl ?? null,
    cancelUrl: order.cancelUrl ?? null,
    items: (order.items ?? []).map((item) => ({
      title: item.title,
      unitPriceInCents: item.unitPriceInCents,
      quantity: item.quantity,
      kind: item.kind ?? "product",
    })),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

/**
 * Derives the next order attempt key after a cancelled order. Keying off the
 * cancelled order id keeps concurrent retries idempotent: both derive the same
 * next key. Checkout checks that key again under the cart lock; the UNIQUE
 * `orders.idempotency_key` constraint is the final database backstop.
 */
export function nextOrderAttemptKey(baseKey: string, cancelledOrderId: string): string {
  return `${baseKey}_r_${cancelledOrderId}`;
}

export type CheckoutReplayAction = "settled" | "refunded" | "create_session" | "retry_new_order";

/**
 * A cancelled order is a failed checkout attempt, not a settled one. It must not
 * be replayed forever: clearing the cart and retrying should create a new order.
 * A `refunded` order is terminal and never reopened, but it is also never
 * presented as paid: callers get a distinct `refunded` outcome.
 */
export function planCheckoutReplay(status: string): CheckoutReplayAction {
  if (status === "cancelled") return "retry_new_order";
  if (status === "pending_payment") return "create_session";
  if (status === "refunded") return "refunded";
  return "settled";
}

export type PaymentFailureDisposition = "cancel_and_release" | "keep_pending";

/**
 * #296 PAY-SESSION AC-01 — what a provider failure *proves* about the request.
 *
 * - `no_request_sent`: the adapter failed before its network call, so the
 *   provider cannot hold a session for this attempt.
 * - `definitive_rejection`: the provider answered and refused, so no session was
 *   created (a declined/expired/refunded session arrives later as a signed
 *   event, not as an outbound error).
 * - `unknown_outcome`: a transport error, timeout, 5xx or malformed 2xx reply.
 *   The request may have been accepted; nothing may be released on the
 *   assumption that it was not.
 */
export type PaymentFailureEvidence = "no_request_sent" | "definitive_rejection" | "unknown_outcome";

export function classifyPaymentFailureEvidence(
  error: PaymentProviderError,
): PaymentFailureEvidence {
  if (!error.dispatched) return "no_request_sent";
  if (!error.retryable) return "definitive_rejection";
  return "unknown_outcome";
}

/**
 * Ambiguous provider outcomes keep the order, inventory reservation and booking
 * holds intact so a signed event or an idempotent replay can resolve them. Only
 * proven pre-send failures and definitive rejections cancel the order and
 * release what it reserved.
 */
export function paymentFailureDisposition(error: PaymentProviderError): PaymentFailureDisposition {
  return classifyPaymentFailureEvidence(error) === "unknown_outcome"
    ? "keep_pending"
    : "cancel_and_release";
}

export function checkoutErrorForPaymentFailure(error: PaymentProviderError): CheckoutPaymentError {
  return new CheckoutPaymentError(
    error.retryable ? "payment_pending" : "payment_failed",
    error.provider,
    error,
  );
}

/**
 * Translation-key suffixes (within the `Checkout` catalog namespace) for each
 * checkout payment failure code. The catalogs themselves stay owned by the UI
 * layer; this map pins the code→key contract so unit tests can verify the keys
 * exist in every message catalog.
 */
export const CHECKOUT_FAILURE_TRANSLATION_KEYS: Record<CheckoutPaymentErrorCode, string> = {
  payment_not_configured: "paymentNotConfigured",
  payment_failed: "paymentFailed",
  payment_pending: "paymentPending",
};

/**
 * A terminal order outcome that routes to the order page without a placed
 * confirmation: an order that was fully refunded before it settled is never
 * presented as paid.
 */
export type CheckoutOrderNotice = CheckoutPaymentErrorCode | "payment_refunded";

/** Structural subset of `CheckoutActionResult` the navigation planner consumes. */
export interface CheckoutNavigationResult {
  orderNumber: string;
  redirectUrl: string | null;
  paymentStatus: "session_created" | "already_settled" | "refunded";
}

export type CheckoutNavigationPlan =
  | { kind: "provider_redirect"; url: string }
  | {
      kind: "order_confirmation";
      orderNumber: string;
      placed: boolean;
      notice: CheckoutOrderNotice | null;
    }
  | { kind: "payment_error"; code: CheckoutPaymentErrorCode }
  | { kind: "rethrow"; error: unknown };

/**
 * Resolves a checkout outcome — the returned `CheckoutActionResult` or a thrown
 * error — into a single navigation decision (ISS-105 client half). Pure: the
 * page performs the redirects.
 *
 * - `CheckoutPaymentError` → re-render `/checkout?payment=<code>` so the page
 *   shows the translated `Checkout.payment*` error state.
 * - Created provider session with a `redirectUrl` → hand the buyer to the
 *   Stripe/Conekta hosted payment page.
 * - `session_created` **without** a `redirectUrl` (degenerate provider response):
 *   the order exists but the buyer could not be sent for payment, so it routes
 *   to order confirmation *without* `placed=1` — never a claimed payment
 *   hand-off.
 * - `already_settled` → plain placed confirmation.
 * - `refunded` → the order page *without* `placed=1` and with the
 *   `Checkout.paymentRefunded` notice: a fully refunded order is terminal and is
 *   never presented as a placed/paid checkout.
 * - `payment_not_configured` is a thrown CheckoutPaymentError and therefore
 *   returns the buyer to checkout without creating an order or clearing the cart.
 * - Non-payment errors are rethrown unchanged for the framework error boundary.
 */
export function planCheckoutNavigation(
  outcome: { result: CheckoutNavigationResult } | { error: unknown },
): CheckoutNavigationPlan {
  if ("error" in outcome) {
    if (outcome.error instanceof CheckoutPaymentError) {
      return { kind: "payment_error", code: outcome.error.code };
    }
    return { kind: "rethrow", error: outcome.error };
  }

  const { result } = outcome;
  if (result.redirectUrl) {
    return { kind: "provider_redirect", url: result.redirectUrl };
  }
  if (result.paymentStatus === "refunded") {
    return {
      kind: "order_confirmation",
      orderNumber: result.orderNumber,
      placed: false,
      notice: "payment_refunded",
    };
  }
  if (result.paymentStatus === "session_created") {
    return {
      kind: "order_confirmation",
      orderNumber: result.orderNumber,
      placed: false,
      notice: null,
    };
  }
  return {
    kind: "order_confirmation",
    orderNumber: result.orderNumber,
    placed: true,
    notice: null,
  };
}
