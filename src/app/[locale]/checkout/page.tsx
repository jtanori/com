import { localePath } from "@/i18n/paths";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cartService } from "@/modules/cart/service";
import { formatMoney } from "@/modules/pricing/calculator";
import { CurrencyCode } from "@/modules/pricing/types";
import { checkoutAction, type CheckoutFieldError } from "@/app/actions/commerce";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  CHECKOUT_FAILURE_TRANSLATION_KEYS,
  planCheckoutNavigation,
  type CheckoutPaymentErrorCode,
} from "@/modules/payments/checkout";
import { CommerceScreen } from "@/themes/screen-registry";
import { LegalConsent } from "@/components/consent/legal-consent";
import { LegalConsentError } from "@/modules/compliance/consent";
import { getLegalBundle } from "@/config/legal";
import { toCheckoutScreenProps } from "@/themes/screen-props";

export const dynamic = "force-dynamic";

/** `?payment=` values the page renders a banner for (allowlist — anything else is ignored). */
const PAYMENT_ERROR_CODES: readonly CheckoutPaymentErrorCode[] = [
  "payment_not_configured",
  "payment_failed",
  "payment_pending",
];

interface CheckoutPageProps {
  searchParams: Promise<{ payment?: string; consent?: string }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const t = await getTranslations("Checkout");
  const locale = await getLocale();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("commerce_guest_session")?.value;

  const cart = sessionId
    ? await cartService.getCart(await cartService.getOrCreateGuestCart(sessionId))
    : null;

  if (!cart || cart.items.length === 0) {
    redirect(localePath(locale, "/cart"));
  }

  const { payment, consent } = await searchParams;
  const legal = await getLegalBundle(locale);
  const paymentError = PAYMENT_ERROR_CODES.includes(payment as CheckoutPaymentErrorCode)
    ? (payment as CheckoutPaymentErrorCode)
    : null;

  async function handleCheckout(
    _previous: CheckoutFieldError | null,
    formData: FormData,
  ): Promise<CheckoutFieldError> {
    "use server";
    // Capture both outcomes instead of try/catch: `redirect()` throws a control-
    // flow error that must never be mistaken for a checkout failure, and the
    // decision itself lives in the pure, unit-tested planner.
    const outcome = await checkoutAction(formData).then(
      (result) => ("fieldError" in result ? result : ({ result } as const)),
      (error: unknown) => ({ error }) as const,
    );
    if ("fieldError" in outcome) return outcome;
    if ("error" in outcome && outcome.error instanceof LegalConsentError) {
      redirect(localePath(locale, `/checkout?consent=${outcome.error.code}`));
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
        const confirmation = localePath(locale, `/orders/${plan.orderNumber}`);
        redirect(suffix ? `${confirmation}?${suffix}` : confirmation);
        break;
      }
      case "payment_error":
        redirect(localePath(locale, `/checkout?payment=${plan.code}`));
        break;
      case "rethrow":
        throw plan.error;
    }
  }

  const content = (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>

      {paymentError && (
        <Alert
          live="assertive"
          tone={paymentError === "payment_failed" ? "danger" : "warning"}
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

      <CheckoutForm action={handleCheckout}>
        <LegalConsent
          locale={locale}
          termsLabel={t("acceptTerms")}
          privacyLabel={t("acceptPrivacy")}
          termsLinkLabel={t("readTerms")}
          privacyLinkLabel={t("readPrivacy")}
          demoNotice={legal.mode === "demo" ? t("demoConsent") : undefined}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
          <div>
            <div className="text-sm text-fg-muted">{t("orderSubtotal")}</div>
            <div className="text-2xl font-extrabold text-fg-default">
              {formatMoney(cart.subtotalInCents, cart.currency as CurrencyCode, locale)}
            </div>
          </div>

          <Button type="submit" size="lg">
            {t("placeOrder")}
          </Button>
        </div>
      </CheckoutForm>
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
          // Effective unit price: base + server-computed customization deltas
          // (ISS-115), so line totals agree with the delta-inclusive subtotal.
          priceInCents: item.unitPriceInCents + item.optionsDeltaInCents,
        })),
        subtotalInCents: cart.subtotalInCents,
        currency: cart.currency,
      })}
      fallback={content}
    />
  );
}
