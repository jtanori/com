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
import { shippingForSubtotal } from "@/config/policy";

/** Fresh order attempts allowed for one submit after cancelled replays. */
const MAX_CHECKOUT_ATTEMPTS = 3;

/**
 * Server-side checkout pricing policy (single source of truth for both the
 * storefront action and the headless API). These values are never client input:
 * an API caller must not be able to zero out tax or shipping by omitting or
 * overriding them in the request body. Shipping is computed from the cart
 * subtotal by `shippingForSubtotal`. A display label is not a shipping quote.
 */
export const CHECKOUT_TAX_RATE_BPS = 1600;

export const ApiCheckoutSchema = CheckoutConsentSchema.extend({
  guestEmail: z.string().email().optional(),
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema.optional(),
  paymentProvider: z.enum(["stripe", "conekta"]).optional(),
  // Shipping and tax are server-side policy (CHECKOUT_* constants above); they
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

export type CheckoutSessionStatus = "session_created" | "not_configured" | "already_settled";

export interface CheckoutSessionResult {
  orderNumber: string;
  orderId: string;
  redirectUrl: string | null;
  paymentStatus: CheckoutSessionStatus;
  provider: PaymentProviderName;
}

/** The web form has no provider picker. A configured default identifies the
 * integration it uses, not the individual methods an account will accept. */
export function configuredCheckoutProvider(): PaymentProviderName | null {
  if (paymentService.isConfigured("stripe")) return "stripe";
  if (paymentService.isConfigured("conekta")) return "conekta";
  return null;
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

  const shippingInCents = shippingForSubtotal(cart.subtotalInCents);
  // The final fallback preserves not_configured receipts, not availability.
  const provider = input.paymentProvider ?? configuredCheckoutProvider() ?? "stripe";
  const providerConfigured = paymentService.isConfigured(provider);
  const baseKey = stableCheckoutIdempotencyKey(
    input.cartId,
    cart.items.map((item) => ({ id: item.id, quantity: item.quantity })),
  );

  // Preserve all order-input validation even when a replay avoids order creation.
  const checkoutInput = CheckoutInputSchema.parse({
    idempotencyKey: baseKey,
    cartId: input.cartId,
    userId: input.userId,
    guestEmail: input.guestEmail,
    shippingAddress,
    billingAddress,
    // Server-side policy — never client input.
    shippingInCents,
    taxRateBps: CHECKOUT_TAX_RATE_BPS,
    // Clearing is deferred until a payment session exists (or the deterministic
    // unconfigured flow completes), keeping definitive failures retryable.
    clearCart: false,
  });
  if (!checkoutInput.userId && !checkoutInput.guestEmail) {
    throw new Error("Checkout requires either an authenticated userId or a guestEmail.");
  }

  // Only new attempts create an order, so only they need current readiness and
  // a fresh acceptance snapshot. Existing orders — including settled replays —
  // keep their original consent: policy edits and outages must not retroactively
  // make a paid order un-replayable. The bundle itself was read once above.
  const createOrder = async (idempotencyKey: string) =>
    orderService.checkout({
      ...checkoutInput,
      consent: resolveCheckoutConsent(legalBundle),
      idempotencyKey,
    });
  let order = await orderService.getLatestOrderByIdempotencyPrefix(baseKey);
  if (!order) order = await createOrder(baseKey);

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
    order = await createOrder(nextOrderAttemptKey(baseKey, cancelledOrderId));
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
      provider,
    };
  }

  if (!providerConfigured) {
    await cartService.clearCart(input.cartId);
    return {
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: null,
      paymentStatus: "not_configured",
      provider,
    };
  }

  const fullOrder = await orderService.getOrderById(order.id);
  if (!fullOrder) {
    throw new Error("Failed to load the created order for payment.");
  }

  const shipping = fullOrder.addresses.find((address) => address.type === "shipping");
  const paymentOrder: PaymentOrderInput = {
    id: order.id,
    orderNumber: order.orderNumber,
    totalInCents: order.totalInCents,
    currency: order.currency,
    customerEmail: order.guestEmail ?? null,
    customerName: shipping?.fullName ?? null,
    items: fullOrder.items.map((item) => ({
      title: item.productTitle,
      unitPriceInCents: item.unitPriceInCents,
      quantity: item.quantity,
    })),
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
    await cartService.clearCart(input.cartId);
    return {
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: null,
      paymentStatus: "not_configured",
      provider,
    };
  }

  await paymentService.persistPaymentSession({
    orderId: order.id,
    provider,
    session: paymentSession,
  });

  await cartService.clearCart(input.cartId);

  return {
    orderNumber: order.orderNumber,
    orderId: order.id,
    redirectUrl: paymentSession.redirectUrl,
    paymentStatus: "session_created",
    provider,
  };
}
