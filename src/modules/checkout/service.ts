import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { orders, payments } from "@/infrastructure/db/schema";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { createLogger } from "@/infrastructure/logging/logger";
import { z } from "zod";
import { cartService } from "@/modules/cart/service";
import { assertCheckoutBuyer, orderService } from "@/modules/orders/service";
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
import { AddressSchema, CheckoutInputSchema } from "@/modules/orders/types";
import { SUPPORTED_LOCALES } from "@/i18n/profile";
import { localePath } from "@/i18n/paths";
import {
  CheckoutConsentSchema,
  requireCheckoutConsent,
  resolveCheckoutConsent,
} from "@/modules/compliance/consent";
import { readLegalBundle } from "@/modules/compliance/repository";
import { StoreCurrencySchema, type StoreCurrency } from "@/modules/store-currency/types";

const logger = createLogger("checkout");

/** Fresh order attempts allowed for one submit after cancelled replays. */
const MAX_CHECKOUT_ATTEMPTS = 3;

/**
 * Server-side checkout pricing policy (single source of truth for both the
 * storefront action and the headless API). These values are never client input:
 * an API caller must not be able to zero out tax or shipping by omitting or
 * overriding them in the request body. The order transaction resolves shipping
 * from the locked currency policy, not a client-provided quote.
 */
export const CHECKOUT_TAX_RATE_BPS = 1600;

export const ApiCheckoutSchema = CheckoutConsentSchema.extend({
  guestEmail: z.string().email().optional(),
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema.optional(),
  paymentProvider: z.enum(["stripe", "conekta"]).optional(),
  // Shipping and tax are server-side policy; they
  // are deliberately NOT part of the request contract.
  // Headless clients can still present either supported legal bundle. Page
  // availability changes the return destination, not the consent contract.
  locale: z
    .string()
    .min(2)
    .max(10)
    .refine(
      (value) => SUPPORTED_LOCALES.some((locale) => locale === value),
      `Unsupported locale; expected one of: ${SUPPORTED_LOCALES.join(", ")}`,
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

/** Use checkout's actual priority and currency capabilities for public copy. */
export function configuredCheckoutProvider(currency: StoreCurrency): PaymentProviderName | null {
  return selectConfiguredProvider(undefined, currency, configuredProviders());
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
  // Direct callers have the same address boundary as the API, before any
  // cart or provider work. Only omitted billing can inherit shipping.
  const { shippingAddress, billingAddress = shippingAddress } = ApiCheckoutSchema.parse(input);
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

  if (cart.userId && cart.userId !== input.userId?.toLowerCase()) {
    throw new DomainError("cart_changed", "Checkout owner changed.");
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
  const baseKey = stableCheckoutIdempotencyKey(cart.id, checkoutCartSnapshot);

  // Preserve all order-input validation even when a replay avoids order creation.
  const checkoutInput = CheckoutInputSchema.parse({
    idempotencyKey: baseKey,
    cartId: cart.id,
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
  const previousOrderId = order?.id;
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

  assertCheckoutBuyer(order, checkoutInput);
  provider = order.paymentProvider ?? provider;
  // A signed event can settle the order before either lookup. Recovery must
  // consume the same snapshot as a successful session, not a later cart read.
  const finish = async (
    result: CheckoutSessionResult,
    dispatchId?: string,
  ): Promise<CheckoutSessionResult> => {
    try {
      return await db.transaction(async (tx) => {
        // Keep the order status/ownership check and cart consumption atomic.
        // A replay must not hand off a session or consume a refunded basket.
        const [current] = await tx
          .select()
          .from(orders)
          .where(eq(orders.id, result.orderId))
          .for("update")
          .limit(1);
        if (!current) throw new CheckoutPaymentError("payment_pending", result.provider);
        const action = planCheckoutReplay(current.status);
        if (action === "refunded") {
          return { ...result, paymentStatus: "refunded", redirectUrl: null };
        }
        if (action === "retry_new_order") {
          throw new CheckoutPaymentError("payment_failed", result.provider);
        }
        if (action === "create_session") {
          const dispatch = current.metadata?.checkoutDispatch as { id?: string } | undefined;
          if (!dispatchId || dispatch?.id !== dispatchId) {
            throw new CheckoutPaymentError("payment_pending", result.provider);
          }
          const rows = await tx.select().from(payments).where(eq(payments.orderId, current.id));
          const saved = paymentService.savedCheckoutRedirect(rows, result.provider);
          if (!saved || saved !== result.redirectUrl) {
            throw new CheckoutPaymentError("payment_pending", result.provider);
          }
        }
        await cartService.clearCheckoutSnapshot(cart.id, checkoutCartSnapshot, result.orderId, tx);
        return action === "settled" ? settled(current, result.provider) : result;
      });
    } catch (error) {
      if (error instanceof CheckoutPaymentError) throw error;
      throw new CheckoutPaymentError("payment_pending", result.provider, error);
    }
  };
  const orderId = order.id;
  if (
    replayAction !== "refunded" &&
    previousOrderId === orderId &&
    cart.items.some((line) => line.checkoutOrderId !== orderId)
  ) {
    // An N-1 order may have no claims yet. A matching pending retry or a
    // provider settlement is recoverable. An internal order manually marked
    // paid with clearCart:false and no payment never requested consumption.
    if (replayAction !== "settled" || (await orderService.getOrderById(orderId))?.payments.length) {
      await cartService.claimCheckoutLines(cart.id, checkoutCartSnapshot, orderId);
    }
  }
  if (replayAction === "settled") return finish(settled(order, provider));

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

  // An unbound legacy order may already have a payment. Do not substitute a
  // different provider when that original account is no longer configured.
  if (!order.paymentProvider) {
    const historical = (await orderService.getOrderById(order.id))?.payments[0]?.provider;
    provider =
      historical === "stripe" || historical === "conekta"
        ? historical
        : requireConfiguredProvider(input.paymentProvider, order.currency);
  }
  provider = await orderService.bindPaymentProvider(order.id, provider);

  // Cart serialization ends at order commit. A second submit can also arrive
  // *after* that commit but before the first session response. Use the order
  // itself to elect one caller, never a transaction spanning provider HTTP.
  const dispatchId = await orderService.claimCheckoutDispatch(order.id);
  try {
    const current = await orderService.getOrderById(order.id);
    if (!current) throw new CheckoutPaymentError("payment_pending", provider);
    assertCheckoutBuyer(current, checkoutInput);
    if (current.status === "cancelled") throw new CheckoutPaymentError("payment_failed", provider);
    if (planCheckoutReplay(current.status) === "settled")
      return await finish(settled(current, provider));
    if (planCheckoutReplay(current.status) === "refunded") {
      return {
        orderId: current.id,
        orderNumber: current.orderNumber,
        redirectUrl: null,
        paymentStatus: "refunded",
        provider,
      };
    }
    if (!dispatchId) throw new CheckoutPaymentError("payment_pending", provider);
    if (!paymentService.isConfigured(provider)) {
      throw new CheckoutPaymentError("payment_not_configured", provider);
    }

    const result = await dispatchPayment(input, current, provider, dispatchId);
    return result.paymentStatus === "refunded" ? result : await finish(result, dispatchId);
  } finally {
    if (dispatchId) {
      try {
        await orderService.releaseCheckoutDispatch(order.id, dispatchId);
      } catch {
        // The lease expires on its own. Do not turn a committed redirect (or
        // the original provider outcome) into an apparent checkout failure.
        logger.warn("Checkout dispatch release failed; waiting for expiry");
      }
    }
  }
}

type PaymentOrder = NonNullable<Awaited<ReturnType<typeof orderService.getOrderById>>>;

function settled(
  order: Pick<PaymentOrder, "id" | "orderNumber" | "paymentProvider">,
  provider: PaymentProviderName,
): CheckoutSessionResult {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    provider: order.paymentProvider ?? provider,
    paymentStatus: "already_settled",
    redirectUrl: null,
  };
}

async function dispatchPayment(
  input: CheckoutSessionInput,
  order: PaymentOrder,
  provider: PaymentProviderName,
  dispatchId: string,
): Promise<CheckoutSessionResult> {
  const shipping = order.addresses.find((address) => address.type === "shipping");
  const paymentItems: NonNullable<PaymentOrderInput["items"]> = order.items.map((item) => ({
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
    successUrl: `${input.baseUrl}${localePath(input.locale, `/orders/${order.orderNumber}`)}?placed=1`,
    cancelUrl: `${input.baseUrl}${localePath(input.locale, "/checkout")}`,
  };

  // A saved session needs no provider dispatch. Preserve its persisted attempt
  // evidence when retrying a checkout whose cart cleanup was interrupted.
  let redirectUrl: string | null;
  try {
    redirectUrl = paymentService.savedCheckoutRedirect(order.payments, provider);
  } catch (error) {
    // A stored-session conflict is uncertainty, not evidence to cancel/release.
    if (error instanceof PaymentProviderError) {
      throw new CheckoutPaymentError("payment_pending", provider, error);
    }
    throw error;
  }
  if (redirectUrl) {
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      provider,
      redirectUrl,
      paymentStatus: "session_created",
    };
  }

  // #296 AC-01/AC-02 — commit "a request may leave this process" *before* the
  // network call. Without this marker a crash between here and the payment row
  // is indistinguishable from "nothing was ever sent", and a recovery sweep
  // could release stock for an order the buyer can still pay.
  const attemptKey = providerIdempotencyKey(order.id);
  const dispatchRecorded = await beginPaymentDispatch({
    dispatchId,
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
    paymentSession = await paymentService.createPaymentSession(
      provider,
      paymentOrder,
      providerIdempotencyKey(order.id),
    );
  } catch (error) {
    if (error instanceof PaymentProviderError) {
      // Record which evidence this failure carries: a proven pre-send failure,
      // or an unknown outcome that must never be released on assumption.
      try {
        await markPaymentAttemptFailure({
          dispatchId,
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
        const cancelled = await orderService.cancelPendingOrderAndReleaseStock(
          order.id,
          undefined,
          dispatchId,
        );
        if (!cancelled) {
          const current = await orderService.getOrderById(order.id);
          if (current && planCheckoutReplay(current.status) === "settled") {
            return settled(current, provider);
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
          // A successor owns this still-payable order. A stale decline is not
          // authority to report failure or release its reservation.
          if (current?.status !== "cancelled") {
            throw new CheckoutPaymentError("payment_pending", provider, error);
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
      dispatchId,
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
      dispatchId,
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

  // Webhooks share the persistence lock. A paid order needs no redirect;
  // a cancelled order has released its stock and must keep the cart.
  if (persistedOrderStatus === "cancelled")
    throw new CheckoutPaymentError("payment_failed", provider);
  if (planCheckoutReplay(persistedOrderStatus) === "settled") return settled(order, provider);

  return {
    orderNumber: order.orderNumber,
    orderId: order.id,
    redirectUrl: paymentSession.redirectUrl,
    paymentStatus: "session_created",
    provider,
  };
}
