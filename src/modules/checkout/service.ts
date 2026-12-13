import { DomainError } from "@/infrastructure/errors/domain-error";
import { z } from "zod";
import { cartService } from "@/modules/cart/service";
import { orderService } from "@/modules/orders/service";
import { paymentService } from "@/modules/payments/service";
import {
  CheckoutPaymentError,
  checkoutErrorForPaymentFailure,
  nextOrderAttemptKey,
  paymentFailureDisposition,
  planCheckoutReplay,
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

export type CheckoutSessionStatus = "session_created" | "already_settled";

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
    successUrl: `${input.baseUrl}${localePath(input.locale, `/orders/${order.orderNumber}`)}?placed=1`,
    cancelUrl: `${input.baseUrl}${localePath(input.locale, "/checkout")}`,
  };

  let paymentSession: PaymentSessionResult;
  try {
    paymentSession = await paymentService.createPaymentSession(
      provider,
      paymentOrder,
      providerIdempotencyKey(order.id),
    );
  } catch (error) {
    if (error instanceof PaymentProviderError) {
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

  try {
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider,
      session: paymentSession,
    });
  } catch (error) {
    // The provider may have created the session even though the local bind or
    // payment-row write did not commit. Keep the same order/reservation and
    // retry with its provider idempotency key; never cancel based on ambiguity.
    throw new CheckoutPaymentError("payment_pending", provider, error);
  }

  await cartService.clearCheckoutSnapshot(input.cartId, checkoutCartSnapshot);

  return {
    orderNumber: order.orderNumber,
    orderId: order.id,
    redirectUrl: paymentSession.redirectUrl,
    paymentStatus: "session_created",
    provider,
  };
}
