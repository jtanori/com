import { localePath } from "@/i18n/paths";
import { getTranslations } from "next-intl/server";
import { readWebCart } from "@/app/guest-cart";
import { Money } from "@/components/ui/money";
import { clearCartAction } from "@/app/actions/commerce";
import { getCheckoutPageReadiness } from "@/modules/checkout/page-state";
import { CartFeedback } from "@/components/cart/cart-feedback";
import { CartReceipt } from "@/components/cart/cart-receipt";
import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { CartRecoveryButton } from "@/components/cart/cart-recovery-button";
import { Alert } from "@/components/ui/alert";
import { CartCheckoutButton } from "@/components/cart/cart-checkout-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<{ title: string; robots: { index: false; follow: false } }> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Cart" });
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

export default async function CartPage({
  params,
  searchParams = Promise.resolve({}),
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const [{ locale }, { error }] = await Promise.all([params, searchParams]);
  const t = await getTranslations({ locale, namespace: "Cart" });
  const result = await readWebCart();
  if (!result.ok) {
    const incompatible =
      result.code === "currency_mismatch" || result.code === "currency_unconfigured";
    return (
      <div className="mx-auto max-w-3xl space-y-6 py-12">
        <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
        {incompatible ? (
          <>
            <Alert tone="danger" live="assertive" data-testid="cart-currency-error">
              {t(
                result.code === "currency_unconfigured"
                  ? "currencyProfileRequired"
                  : "currencyMismatch",
              )}
            </Alert>
            <CartRecoveryButton
              locale={locale}
              label={t("clearIncompatibleCart")}
              failedLabel={t("clearCartFailed")}
              clearCartAction={clearCartAction}
            />
          </>
        ) : (
          <CartFeedback initialCode={result.code} />
        )}
      </div>
    );
  }
  // Only notices used by checkout redirects and progressive edit forms. A URL
  // cannot prove that a booking was released, or that a cart must be cleared.
  const notice =
    typeof error === "string" &&
    [
      "currency_unconfigured",
      "currency_mismatch",
      "shipping_unconfigured",
      "provider_currency_unsupported",
      "booking_conflict",
      "not_found",
      "validation_error",
      "variant_inactive",
      "insufficient_stock",
      "cart_outcome_unknown",
      "cart_sync_failed",
    ].includes(error)
      ? error
      : undefined;
  const cart = result.cart;
  if (!cart || cart.items.length === 0) {
    // State 3 — empty cart. The header stays (the page is still "Shopping Cart")
    // so the region is a complete page rather than a bare message, and the
    // summary/checkout CTA are gone: an empty basket has nothing to total.
    return (
      <div className="max-w-2xl mx-auto space-y-6 py-12">
        <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
        <CartFeedback initialCode={notice} />
        <CartEmptyState
          title={t("empty")}
          description={t("emptyHint")}
          continueShoppingLabel={t("continueShopping")}
          browseCatalogLabel={t("browseCatalog")}
          homeHref={localePath(locale)}
          catalogHref={localePath(locale, "/catalog")}
        />
      </div>
    );
  }

  // Retirement and policy changes must not strand a payable order. The same
  // server-side check as /checkout distinguishes a replay from a fresh quote.
  const replay =
    cart.currency &&
    (
      await getCheckoutPageReadiness({
        cartId: result.cartId,
        items: cart.items.map(({ id, quantity }) => ({ id, quantity })),
        currency: cart.currency,
        shippingPolicy: cart.shippingPolicy,
      })
    ).canReuseExistingOrder;
  const canCheckout =
    replay ||
    Boolean(cart.currency && cart.shippingPolicy && cart.items.every((line) => line.isActive));
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
      <CartFeedback initialCode={notice} />
      {!replay && !cart.shippingPolicy && (
        <Alert tone="warning" live="assertive">
          {t("shippingPolicyUnavailable")}
        </Alert>
      )}
      <CartReceipt
        cart={cart}
        locale={locale}
        shippingPolicy={replay ? null : cart.shippingPolicy}
        editable
        replay={Boolean(replay)}
      />
      <div className="flex items-center justify-between rounded-card border border-border-subtle bg-surface-card p-card shadow-card">
        <div>
          <span className="text-sm text-fg-muted">{t("subtotal")}:</span>
          <div className="text-2xl font-extrabold text-fg-default">
            {cart.currency ? (
              <Money
                data-testid="cart-subtotal"
                amountInCents={cart.subtotalInCents}
                currency={cart.currency}
                locale={locale}
              />
            ) : (
              t("subtotalUnavailable")
            )}
          </div>
        </div>
        <CartCheckoutButton disabled={!canCheckout} />
      </div>
    </div>
  );
}
