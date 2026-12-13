import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cartService } from "@/modules/cart/service";
import { formatMoney } from "@/modules/pricing/calculator";
import { StoreCurrencySchema } from "@/modules/store-currency/types";
import { removeCartItemFormAction, updateCartItemFormAction } from "@/app/actions/commerce";
import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { CartRecoveryButton } from "@/components/cart/cart-recovery-button";
import { clearCartAction } from "@/app/actions/commerce";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DomainError } from "@/infrastructure/errors/domain-error";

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
  // `CartEmptyState` renders plain `next/link` hrefs (it takes explicit
  // destinations so the drawer can stay locale-agnostic), so the locale has to
  // be part of them here: `/cart` must not send an es-MX shopper to English.
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("commerce_guest_session")?.value;

  let cart: Awaited<ReturnType<typeof cartService.getCart>> = null;
  let cartLoadErrorCode: string | null = null;
  if (sessionId) {
    try {
      cart = await cartService.getCart(await cartService.getOrCreateGuestCart(sessionId));
    } catch (cause) {
      if (
        cause instanceof DomainError &&
        ["currency_unconfigured", "currency_mismatch"].includes(cause.code)
      ) {
        cartLoadErrorCode = cause.code;
      } else {
        throw cause;
      }
    }
  }
  const items = cart?.items ?? [];
  // A checkout redirect is a notice, not proof that the cart is still invalid.
  // Only a fresh getCart failure should replace loaded lines with recovery UI.
  const noticeCode = cartLoadErrorCode ?? error ?? null;
  const messageKey =
    noticeCode === "currency_unconfigured"
      ? "currencyProfileRequired"
      : noticeCode === "shipping_unconfigured"
        ? "shippingPolicyUnavailable"
        : noticeCode === "provider_currency_unsupported"
          ? "providerCurrencyUnsupported"
          : noticeCode === "booking_conflict"
            ? "bookingUnavailable"
            : noticeCode === "currency_mismatch"
              ? "currencyMismatch"
              : null;

  if (cartLoadErrorCode === "currency_unconfigured" || cartLoadErrorCode === "currency_mismatch") {
    return (
      <div className="mx-auto max-w-3xl space-y-6 py-12">
        <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
        <Alert tone="danger" live="assertive" data-testid="cart-currency-error">
          {t(messageKey ?? "currencyMismatch")}
        </Alert>
        {sessionId && (
          <CartRecoveryButton
            locale={locale}
            label={t("clearIncompatibleCart")}
            failedLabel={t("clearCartFailed")}
            clearCartAction={clearCartAction}
          />
        )}
      </div>
    );
  }

  if (!cart || items.length === 0) {
    // State 3 — empty cart. The header stays (the page is still "Shopping Cart")
    // so the region is a complete page rather than a bare message, and the
    // summary/checkout CTA are gone: an empty basket has nothing to total.
    return (
      <div className="max-w-2xl mx-auto space-y-6 py-12">
        <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
        {messageKey && (
          <Alert tone="warning" live="assertive">
            {t(messageKey)}
          </Alert>
        )}
        <CartEmptyState
          title={t("empty")}
          description={t("emptyHint")}
          continueShoppingLabel={t("continueShopping")}
          browseCatalogLabel={t("browseCatalog")}
          homeHref={`/${locale}`}
          catalogHref={`/${locale}/catalog`}
        />
      </div>
    );
  }

  const cartCurrency = StoreCurrencySchema.safeParse(cart.currency);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-extrabold text-fg-default">{t("title")}</h1>
      {messageKey && (
        <Alert tone="warning" live="assertive">
          {t(messageKey)}
        </Alert>
      )}

      <div className="bg-surface-card border border-border-subtle rounded-card p-card shadow-card divide-y divide-border-subtle">
        {items.map((item) => {
          const itemCurrency = StoreCurrencySchema.safeParse(item.currency);
          return (
            <div
              key={item.id}
              className="py-4 first:pt-0 last:pb-0 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-fg-default">{item.productTitle}</h3>
                <p className="text-xs text-fg-muted">
                  {item.variantName} • SKU: {item.sku}
                </p>
                {/* Purchase-time customizations (ISS-115), resolved server-side */}
                {item.selectedOptions.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {item.selectedOptions.map((option) => (
                      <p key={option.optionId} className="text-xs text-fg-muted">
                        {option.optionName}: {option.text ?? option.valueLabel ?? ""}
                        {option.priceDeltaInCents > 0 && itemCurrency.success && (
                          <span className="ml-1 font-semibold text-status-success-fg">
                            +{formatMoney(option.priceDeltaInCents, itemCurrency.data)}
                          </span>
                        )}
                      </p>
                    ))}
                  </div>
                )}
                {/* F-S04: `totalPriceInCents` already includes per-unit option
                  deltas × quantity (ISS-115). Showing the unit price here made
                  the line disagree with the cart subtotal. */}
                <p className="mt-1 text-sm font-bold text-fg-default">
                  {itemCurrency.success
                    ? formatMoney(item.totalPriceInCents, itemCurrency.data)
                    : t("subtotalUnavailable")}
                  {item.quantity > 1 && (
                    <span className="ml-1 text-xs font-normal text-fg-muted">
                      × {item.quantity}
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center space-x-4">
                {item.productType === "booking" ? (
                  <span
                    className="text-xs font-medium text-fg-muted"
                    aria-label={t("bookingQuantityFixed")}
                  >
                    {t("bookingQuantityFixed")}
                  </span>
                ) : (
                  <form action={updateCartItemFormAction} className="flex items-center space-x-2">
                    <input type="hidden" name="itemId" value={item.id} />
                    <Input
                      type="number"
                      size="sm"
                      name="quantity"
                      min="1"
                      max={item.availableStock}
                      defaultValue={item.quantity}
                      className="w-16 text-center"
                    />
                    <Button type="submit" variant="link" size="sm" className="text-xs">
                      {t("update")}
                    </Button>
                  </form>
                )}

                <form action={removeCartItemFormAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <Button
                    type="submit"
                    variant="link"
                    size="sm"
                    className="text-xs text-status-error hover:text-status-error"
                  >
                    {t("remove")}
                  </Button>
                </form>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-surface-card border border-border-subtle rounded-card p-card shadow-card flex items-center justify-between">
        <div>
          <span className="text-sm text-fg-muted">{t("subtotal")}:</span>
          <div className="text-2xl font-extrabold text-fg-default">
            {cartCurrency.success
              ? formatMoney(cart.subtotalInCents, cartCurrency.data)
              : t("subtotalUnavailable")}
          </div>
        </div>

        {cartCurrency.success ? (
          <Button asChild variant="primary" size="lg">
            <Link href="/checkout">{t("checkout")}</Link>
          </Button>
        ) : (
          <Button type="button" variant="primary" size="lg" disabled>
            {t("checkout")}
          </Button>
        )}
      </div>
    </div>
  );
}
