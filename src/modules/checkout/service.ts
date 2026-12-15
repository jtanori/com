import { DomainError } from "@/infrastructure/errors/domain-error";
import { z } from "zod";
import { cartService } from "@/modules/cart/service";
import { orderService } from "@/modules/orders/service";
import { paymentService } from "@/modules/payments/service";
import {
  beginPaymentDispatch,
  markPaymentAttemptFailure,
  markPaymentSessionCreated,
} from "@/modules/payments/attempts";
import {
  CheckoutPaymentError,
  checkoutErrorForPaymentFailure,
  nextOrderAttemptKey,
  paymentFailureDisposition,
  planCheckoutReplay,
  paymentRequestFingerprint,
  providerIdempotencyKey,
  selectConfiguredProvider,
  stableCheckoutIdempotencyKey,
} from "@/modules/payments/checkout";
import {
  PaymentProviderError,
  type PaymentOrderInput,
  type PaymentProviderName,
  type PaymentSessionResult,
} from "@/modules/payments/types";
import { AddressSchema, CheckoutInputSchema, type AddressInput } from "@/modules/orders/types";
import { routing } from "@/i18n/routing";
import {
  CheckoutConsentSchema,
  requireCheckoutConsent,
  resolveCheckoutConsent,
} from "@/modules/compliance/consent";
import { readLegalBundle } from "@/modules/compliance/repository";
import { StoreCurrencySchema } from "@/modules/store-currency/types";

/** Fresh order attempts allowed for one submit after cancelled replays. */
const MAX_CHECKOUT_ATTEMPTS = 3;

/**
 * Server-side checkout pricing policy (single source of truth for both the
 * storefront action and the headless API). These values are never client input:
 * an API caller must not be able to zero out tax or shipping by omitting or
 * overriding them in the request body. Shipping is computed from the cart
 * subtotal by `shippingForSubtotal` so the promo, drawer, and checkout agree.
 */
export const CHECKOUT_TAX_RATE_BPS = 1600;

export const ApiCheckoutSchema = CheckoutConsentSchema.extend({
  guestEmail: z.string().email().optional(),
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema.optional(),
  paymentProvider: z.enum(["stripe", "conekta"]).optional(),
  // Shipping and tax are server-side policy (CHECKOUT_* constants above); they
  // are deliberately NOT part of the request contract.
  locale: z
    .string()
    .min(2)
    .max(10)
    .refine(
      (value) => (routing.locales as readonly string[]).includes(value),
      `Unsupported locale; expected one of: ${routing.locales.join(", ")}`,
    )
    .default("en"),
});

export type ApiCheckoutRequest = z.infer<typeof ApiCheckoutSchema>;

export interface CheckoutSessionInput extends ApiCheckoutRequest {
  cartId: string;
  userId?: string;
  baseUrl: string;
}

export type CheckoutSessionStatus = "session_created" | "already_settled" | "refunded";

export interface CheckoutSessionResult {
  orderNumber: string;
  orderId: string;
  redirectUrl: string | null;
  paymentStatus: CheckoutSessionStatus;
  provider: PaymentProviderName;
}

function configuredProviders(): PaymentProviderName[] {
  return (["stripe", "conekta"] as const).filter((provider) =>
    paymentService.isConfigured(provider),
  );
}

function requireConfiguredProvider(
  requested: PaymentProviderName | undefined,
  currency: string,
): PaymentProviderName {
  const configured = configuredProviders();
  const selected = selectConfiguredProvider(requested, currency, configured);
  if (selected) return selected;
  if (configured.length > 0) {
    throw new DomainError(
      "provider_currency_unsupported",
      "No configured payment provider supports the store currency.",
    );
  }
  throw new CheckoutPaymentError("payment_not_configured", requested ?? "stripe");
}

/** Shared by the web action and headless API: consent, server pricing,
 * idempotency, payment compensation and deferred cart clearing. */
export async function createCheckoutSession(
  input: CheckoutSessionInput,
): Promise<CheckoutSessionResult> {
  requireCheckoutConsent(input);
  // Audit G-C05: read the bundle exactly once, up front, so cancelled retries
  // cannot re-read it per attempt. readLegalBundle never throws (an outage
  // returns databaseAvailable:false), so hoisting the read is safe; the
  // *resolution* stays lazy below, because a settled replay must never be
  // blocked by a policy edit or outage that happened after the customer paid.
  const legalBundle = await readLegalBundle(input.locale);
  const cart = await cartService.getCart(input.cartId);
  if (!cart || cart.items.length === 0) {
    throw new DomainError("not_found", "Cart is empty or not found.");
  }

  const cartCurrency = StoreCurrencySchema.safeParse(cart.currency);
  if (!cartCurrency.success) {
    throw new DomainError("currency_unconfigured", "The cart has no validated store currency.");
  }
  // The requested provider is a preference. New attempts may use another
  // configured provider that supports the store currency; existing pending
  // orders always keep their stored provider binding.
  let provider: PaymentProviderName = input.paymentProvider ?? "stripe";
  const checkoutCartSnapshot = cart.items.map((item) => ({ id: item.id, quantity: item.quantity }));
  const baseKey = stableCheckoutIdempotencyKey(input.cartId, checkoutCartSnapshot);

  const shippingAddress: AddressInput = input.shippingAddress;
  const billingAddress: AddressInput = input.billingAddress ?? shippingAddress;

  // Preserve all order-input validation even when a replay avoids order creation.
  const checkoutInput = CheckoutInputSchema.parse({
    idempotencyKey: baseKey,
    cartId: input.cartId,
    paymentProvider: input.paymentProvider,
    userId: input.userId,
    guestEmail: input.guestEmail,
    shippingAddress,
    billingAddress,
    // The order transaction resolves shipping from the locked per-currency
    // profile; neither browser nor headless callers can choose an amount.
    taxRateBps: CHECKOUT_TAX_RATE_BPS,
    // Clearing is deferred until a provider session is persisted. Failed or
    // ambiguous attempts always leave the buyer's cart available.
    clearCart: false,
  });
  if (!checkoutInput.userId && !checkoutInput.guestEmail) {
    throw new Error("Checkout requires either an authenticated userId or a guestEmail.");
  }

  // Only new attempts need current readiness and a fresh acceptance snapshot.
  // Existing orders (including pending retries) keep their stored shipping,
  // consent and provider snapshots; current policy edits cannot rewrite them.
  const createOrder = async (
    idempotencyKey: string,
    orderProvider: PaymentProviderName,
    consent: ReturnType<typeof resolveCheckoutConsent>,
  ) =>
    orderService.checkout(
      {
        ...checkoutInput,
        paymentProvider: orderProvider,
        consent,
        idempotencyKey,
      },
      checkoutCartSnapshot,
    );
  let order = await orderService.getLatestOrderByIdempotencyPrefix(baseKey);
  if (!order) {
    // Fail closed on current legal readiness before reporting provider
    // availability. A missing payment provider must not mask a consent-policy
    // failure or weaken the required-acceptance boundary.
    const consent = resolveCheckoutConsent(legalBundle);
    provider = requireConfiguredProvider(input.paymentProvider, cartCurrency.data);
    order = await createOrder(baseKey, provider, consent);
  }

  for (let attempt = 0; planCheckoutReplay(order.status) === "retry_new_order"; attempt += 1) {
    if (attempt >= MAX_CHECKOUT_ATTEMPTS) {
      throw new CheckoutPaymentError("payment_failed", provider);
    }

    const latest = await orderService.getLatestOrderByIdempotencyPrefix(baseKey);
    if (latest && latest.status !== "cancelled") {
      order = latest;
      break;
    }

    const cancelledOrderId = latest?.id ?? order.id;
    const consent = resolveCheckoutConsent(legalBundle);
    provider = requireConfiguredProvider(input.paymentProvider, cartCurrency.data);
    order = await createOrder(nextOrderAttemptKey(baseKey, cancelledOrderId), provider, consent);
  }

  const replayAction = planCheckoutReplay(order.status);
  if (replayAction === "retry_new_order") {
    throw new CheckoutPaymentError("payment_failed", provider);
  }

  if (replayAction === "settled") {
    return {
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: null,
      paymentStatus: "already_settled",
      provider: order.paymentProvider ?? provider,
    };
  }

  if (replayAction === "refunded") {
    // PAY-TERM-AC-01 (#293): a fully refunded order is terminal and must not
    // reopen or create a new attempt, but replaying checkout must not tell the
    // buyer/API client that it was settled. Return the distinct refunded state.
    return {
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: null,
      paymentStatus: "refunded",
      provider: order.paymentProvider ?? provider,
    };
  }

  const fullOrder = await orderService.getOrderById(order.id);
  if (!fullOrder) {
    throw new Error("Failed to load the created order for payment.");
  }
  const historicalProvider = fullOrder.payments[0]?.provider;
  const providerPreference =
    order.paymentProvider ??
    (historicalProvider === "stripe" || historicalProvider === "conekta"
      ? historicalProvider
      : requireConfiguredProvider(input.paymentProvider, cartCurrency.data));
  provider = await orderService.bindPaymentProvider(order.id, providerPreference);
  if (!paymentService.isConfigured(provider)) {
    // Never create or rebind to an unconfigured provider. Keep the existing
    // cart/order intact and let the owner restore the provider configuration.
    throw new CheckoutPaymentError("payment_not_configured", provider);
  }

  const shipping = fullOrder.addresses.find((address) => address.type === "shipping");
  const paymentItems: NonNullable<PaymentOrderInput["items"]> = fullOrder.items.map((item) => ({
    title: item.productTitle,
    unitPriceInCents: item.unitPriceInCents,
    quantity: item.quantity,
  }));
  if (order.shippingInCents > 0) {
    paymentItems.push({
      title: "Shipping",
      unitPriceInCents: order.shippingInCents,
      quantity: 1,
      kind: "shipping",
    });
  }
  if (order.taxInCents > 0) {
    paymentItems.push({
      title: "Tax",
      unitPriceInCents: order.taxInCents,
      quantity: 1,
      kind: "tax",
    });
  }
  const paymentOrder: PaymentOrderInput = {
    id: order.id,
    orderNumber: order.orderNumber,
    totalInCents: order.totalInCents,
    currency: order.currency,
    customerEmail: order.guestEmail ?? null,
    customerName: shipping?.fullName ?? null,
    items: paymentItems,
    successUrl: `${input.baseUrl}/${input.locale}/orders/${order.orderNumber}?placed=1`,
    cancelUrl: `${input.baseUrl}/${input.locale}/checkout`,
  };

  // #296 AC-01/AC-02 — commit "a request may leave this process" *before* the
  // network call. Without this marker a crash between here and the payment row
  // is indistinguishable from "nothing was ever sent", and a recovery sweep
  // could release stock for an order the buyer can still pay.
  const attemptKey = providerIdempotencyKey(order.id);
  const dispatchRecorded = await beginPaymentDispatch({
    orderId: order.id,
    provider,
    idempotencyKey: attemptKey,
    ...(paymentOrder.successUrl ? { successUrl: paymentOrder.successUrl } : {}),
    ...(paymentOrder.cancelUrl ? { cancelUrl: paymentOrder.cancelUrl } : {}),
    requestFingerprint: paymentRequestFingerprint(paymentOrder),
  });
  if (!dispatchRecorded) {
    // A signed event settled the order (or another worker cancelled it) while
    // this request was preparing. Never open a provider session for it.
    const current = await orderService.getOrderById(order.id);
    if (current && planCheckoutReplay(current.status) === "settled") {
      return {
        orderNumber: current.orderNumber,
        orderId: current.id,
        redirectUrl: null,
        paymentStatus: "already_settled",
        provider,
      };
    }
    throw new CheckoutPaymentError("payment_pending", provider);
  }

  let paymentSession: PaymentSessionResult;
  try {
    paymentSession = await paymentService.createPaymentSession(provider, paymentOrder, attemptKey);
  } catch (error) {
    if (error instanceof PaymentProviderError) {
      // Record which evidence this failure carries: a proven pre-send failure,
      // or an unknown outcome that must never be released on assumption.
      try {
        await markPaymentAttemptFailure({
          orderId: order.id,
          provider,
          idempotencyKey: attemptKey,
          dispatched: error.dispatched,
          code: error.code,
        });
      } catch {
        // Bookkeeping must not mask the payment error the buyer sees.
      }
      // PAY-TERM-AC-01 (#293): a full refund or settlement can close the order
      // while the provider request is in flight. Whether the provider then
      // failed definitively, timed out, or returned an ambiguous error, the
      // buyer must receive the terminal refunded/settled outcome rather than
      // `payment_failed` or `payment_pending`. The status is read *after* any
      // cancellation attempt: a refund or settlement that commits between the
      // initial read and the failed cancel must still win.
      if (paymentFailureDisposition(error) === "cancel_and_release") {
        const cancelled = await orderService.cancelPendingOrderAndReleaseStock(order.id);
        if (!cancelled) {
          const current = await orderService.getOrderById(order.id);
          if (current && planCheckoutReplay(current.status) === "settled") {
            return {
              orderNumber: current.orderNumber,
              orderId: current.id,
              redirectUrl: null,
              paymentStatus: "already_settled",
              provider,
            };
          }
          if (current && planCheckoutReplay(current.status) === "refunded") {
            return {
              orderNumber: current.orderNumber,
              orderId: current.id,
              redirectUrl: null,
              paymentStatus: "refunded",
              provider,
            };
          }
        }
      } else {
        const current = await orderService.getOrderById(order.id);
        if (current && planCheckoutReplay(current.status) === "refunded") {
          return {
            orderNumber: current.orderNumber,
            orderId: current.id,
            redirectUrl: null,
            paymentStatus: "refunded",
            provider,
          };
        }
      }
      throw checkoutErrorForPaymentFailure(error);
    }
    throw error;
  }

  if (paymentSession.status === "not_configured") {
    // Configuration can change only if the runtime was restarted or misreported;
    // do not present this as a completed checkout or clear the cart.
    throw new CheckoutPaymentError("payment_not_configured", provider);
  }

  // The provider answered. Persist that fact before the local write can fail.
  try {
    await markPaymentSessionCreated({
      orderId: order.id,
      provider,
      externalId: paymentSession.externalId,
      idempotencyKey: attemptKey,
    });
  } catch {
    // Recovery reads the provider, not this marker, when it is missing.
  }

  let persistedOrderStatus: string;
  try {
    ({ orderStatus: persistedOrderStatus } = await paymentService.persistPaymentSession({
      orderId: order.id,
      provider,
      session: paymentSession,
      idempotencyKey: attemptKey,
    }));
  } catch (error) {
    // The provider may have created the session even though the local bind or
    // payment-row write did not commit. Keep the same order/reservation and
    // retry with its provider idempotency key; never cancel based on ambiguity.
    throw new CheckoutPaymentError("payment_pending", provider, error);
  }

  // A refund or settlement that commits while the provider request is in flight
  // closes the order before the session can be persisted. Never hand the buyer a
  // live provider redirect or clear the captured cart for a closed order: report
  // its terminal state instead.
  if (planCheckoutReplay(persistedOrderStatus) === "refunded") {
    return {
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: null,
      paymentStatus: "refunded",
      provider,
    };
  }

  await cartService.clearCheckoutSnapshot(
    input.cartId,
    cart.items.map((item) => ({ id: item.id, quantity: item.quantity })),
  );

  return {
    orderNumber: order.orderNumber,
    orderId: order.id,
    redirectUrl: paymentSession.redirectUrl,
    paymentStatus: "session_created",
    provider,
  };
}
