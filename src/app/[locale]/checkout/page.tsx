import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cartService } from "@/modules/cart/service";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { StoreCurrencySchema } from "@/modules/store-currency/types";
import { getCheckoutPageReadiness } from "@/modules/checkout/page-state";
import { checkoutAction } from "@/app/actions/commerce";
import {
  CHECKOUT_FAILURE_TRANSLATION_KEYS,
  planCheckoutNavigation,
  type CheckoutPaymentErrorCode,
} from "@/modules/payments/checkout";
import { CommerceScreen } from "@/themes/screen-registry";
import { Alert } from "@/components/ui/alert";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { LegalConsentError } from "@/modules/compliance/consent";
import { getLegalBundle } from "@/config/legal";
import { toCheckoutScreenProps } from "@/themes/screen-props";

export const dynamic = "force-dynamic";

const PAYMENT_ERROR_CODES: readonly CheckoutPaymentErrorCode[] = [
  "payment_not_configured",
  "payment_failed",
  "payment_pending",
];

const CHECKOUT_DOMAIN_ERROR_CODES = [
  "currency_unconfigured",
  "currency_mismatch",
  "shipping_unconfigured",
  "provider_currency_unsupported",
  "booking_conflict",
  "cart_changed",
] as const;

type CheckoutDomainErrorCode = (typeof CHECKOUT_DOMAIN_ERROR_CODES)[number];

interface CheckoutPageProps {
  searchParams: Promise<{ payment?: string; consent?: string; error?: string }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const t = await getTranslations("Checkout");
  const locale = await getLocale();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("commerce_guest_session")?.value;

  let cart: Awaited<ReturnType<typeof cartService.getCart>> = null;
  let cartId: string | null = null;
  try {
    if (sessionId) {
      cartId = await cartService.getOrCreateGuestCart(sessionId);
      cart = await cartService.getCart(cartId);
    }
  } catch (error) {
    if (
      error instanceof DomainError &&
      (error.code === "currency_unconfigured" || error.code === "currency_mismatch")
    ) {
      redirect(`/${locale}/cart?error=${error.code}`);
    }
    throw error;
  }

  if (!cart || cart.items.length === 0) {
    redirect(`/${locale}/cart`);
  }
  const checkoutCurrency = StoreCurrencySchema.safeParse(cart.currency);
  if (!checkoutCurrency.success) {
    redirect(`/${locale}/cart?error=currency_unconfigured`);
  }

  const { payment, consent, error } = await searchParams;
  const checkoutError = CHECKOUT_DOMAIN_ERROR_CODES.includes(error as CheckoutDomainErrorCode)
    ? (error as CheckoutDomainErrorCode)
    : null;
  const currency = checkoutCurrency.data;
  const {
    shippingPolicy,
    canReuseExistingOrder,
    providerCurrencyUnavailable,
    noConfiguredProviders,
    retryProviderUnavailable,
    checkoutBlocked,
  } = await getCheckoutPageReadiness({
    cartId,
    items: cart.items.map(({ id, quantity }) => ({ id, quantity })),
    currency,
  });
  const legal = await getLegalBundle(locale);
  const paymentError = PAYMENT_ERROR_CODES.includes(payment as CheckoutPaymentErrorCode)
    ? (payment as CheckoutPaymentErrorCode)
    : null;

  async function handleCheckout(formData: FormData) {
    "use server";
    // Capture both outcomes instead of try/catch: `redirect()` throws a control-
    // flow error that must never be mistaken for a checkout failure, and the
    // decision itself lives in the pure, unit-tested planner.
    const outcome = await checkoutAction(formData).then(
      (result) => ({ result }) as const,
      (error: unknown) => ({ error }) as const,
    );
    if ("error" in outcome && outcome.error instanceof LegalConsentError) {
      redirect(`/${locale}/checkout?consent=${outcome.error.code}`);
    }
    if (
      "error" in outcome &&
      outcome.error instanceof DomainError &&
      CHECKOUT_DOMAIN_ERROR_CODES.includes(outcome.error.code as CheckoutDomainErrorCode)
    ) {
      if (
        outcome.error.code === "currency_unconfigured" ||
        outcome.error.code === "currency_mismatch" ||
        outcome.error.code === "booking_conflict"
      ) {
        redirect(`/${locale}/cart?error=${outcome.error.code}`);
      }
      redirect(`/${locale}/checkout?error=${outcome.error.code}`);
    }
    const plan = planCheckoutNavigation(outcome);
    switch (plan.kind) {
      case "provider_redirect":
        redirect(plan.url);
        break;
      case "order_confirmation": {
        const query = new URLSearchParams();
        if (plan.placed) query.set("placed", "1");
        if (plan.notice) query.set("payment", plan.notice);
        const suffix = query.toString();
        redirect(suffix ? `/orders/${plan.orderNumber}?${suffix}` : `/orders/${plan.orderNumber}`);
        break;
      }
      case "payment_error":
        redirect(`/checkout?payment=${plan.code}`);
        break;
      case "rethrow":
        throw plan.error;
    }
  }

  const content = (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>

      {checkoutError && (
        <Alert
          tone="warning"
          live="assertive"
          data-testid="checkout-domain-error"
          data-code={checkoutError}
        >
          {t(
            checkoutError === "currency_unconfigured"
              ? "currencyProfileRequired"
              : checkoutError === "currency_mismatch"
                ? "currencyMismatch"
                : checkoutError === "shipping_unconfigured"
                  ? "shippingUnavailable"
                  : checkoutError === "cart_changed"
                    ? "cartChanged"
                    : "providerCurrencyUnsupported",
          )}
        </Alert>
      )}
      {!checkoutError && !canReuseExistingOrder && !shippingPolicy && (
        <Alert tone="warning" live="assertive" data-testid="checkout-shipping-unavailable">
          {t("shippingUnavailable")}
        </Alert>
      )}
      {!checkoutError &&
        !canReuseExistingOrder &&
        shippingPolicy &&
        providerCurrencyUnavailable && (
          <Alert tone="warning" live="assertive" data-testid="checkout-provider-unsupported">
            {t("providerCurrencyUnsupported")}
          </Alert>
        )}
      {!checkoutError &&
        (retryProviderUnavailable || (!canReuseExistingOrder && noConfiguredProviders)) && (
          <Alert tone="warning" live="assertive" data-testid="checkout-payment-unavailable">
            {t("paymentUnavailable")}
          </Alert>
        )}
      {paymentError && (
        <Alert
          tone={paymentError === "payment_failed" ? "danger" : "warning"}
          live="assertive"
          data-testid="payment-error"
          data-code={paymentError}
        >
          {t(CHECKOUT_FAILURE_TRANSLATION_KEYS[paymentError])}
        </Alert>
      )}
      {(consent === "consent_required" || consent === "legal_unavailable") && (
        <Alert tone="danger" live="assertive" data-testid="consent-error">
          {consent === "consent_required" ? t("consentRequired") : t("legalUnavailable")}
        </Alert>
      )}

      <CheckoutForm
        action={handleCheckout}
        locale={locale}
        labels={{
          contact: t("contact"),
          email: t("email"),
          shipping: t("shipping"),
          fullName: t("fullName"),
          addressLine1: t("addressLine1"),
          city: t("city"),
          state: t("state"),
          postalCode: t("postalCode"),
          country: t("country"),
          acceptTerms: t("acceptTerms"),
          acceptPrivacy: t("acceptPrivacy"),
          readTerms: t("readTerms"),
          readPrivacy: t("readPrivacy"),
          orderSubtotal: t("orderSubtotal"),
          placeOrder: t("placeOrder"),
        }}
        demoNotice={legal.mode === "demo" ? t("demoConsent") : undefined}
        subtotalInCents={cart.subtotalInCents}
        currency={currency}
        checkoutBlocked={checkoutBlocked}
      />
    </div>
  );

  return (
    <CommerceScreen
      name="CheckoutScreen"
      props={toCheckoutScreenProps({
        locale,
        items: cart.items.map((item) => ({
          variantId: item.variantId,
          title: item.variantName
            ? `${item.productTitle} — ${item.variantName}`
            : item.productTitle,
          quantity: item.quantity,
          // Effective price includes server-computed customization deltas (ISS-115).
          priceInCents: item.unitPriceInCents + item.optionsDeltaInCents,
        })),
        subtotalInCents: cart.subtotalInCents,
        currency,
      })}
      fallback={content}
    />
  );
}
