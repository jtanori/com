import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cartService } from "@/modules/cart/service";
import { formatMoney } from "@/modules/pricing/calculator";
import { CurrencyCode } from "@/modules/pricing/types";
import { removeCartItemAction, updateCartItemAction } from "@/app/actions/commerce";
import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { Alert } from "@/components/ui/alert";
import { clearCartAction } from "@/app/actions/commerce";
import { DomainError } from "@/infrastructure/errors/domain-error";

export const dynamic = "force-dynamic";

export default async function CartPage({
  searchParams = Promise.resolve({}),
}: {
  searchParams?: Promise<{ error?: string }>;
} = {}) {
  const { error } = await searchParams;
  const t = await getTranslations("Cart");
  // `CartEmptyState` renders plain `next/link` hrefs (it takes explicit
  // destinations so the drawer can stay locale-agnostic), so the locale has to
  // be part of them here: `/cart` must not send an es-MX shopper to English.
  const locale = await getLocale();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("commerce_guest_session")?.value;

  let cart: Awaited<ReturnType<typeof cartService.getCart>> = null;
  let cartErrorCode = error ?? null;
  if (sessionId) {
    try {
      cart = await cartService.getCart(await cartService.getOrCreateGuestCart(sessionId));
    } catch (cause) {
      if (cause instanceof DomainError && ["currency_unconfigured", "currency_mismatch"].includes(cause.code)) {
        cartErrorCode = cause.code;
      } else {
        throw cause;
      }
    }
  }
  const items = cart?.items ?? [];
  const messageKey =
    cartErrorCode === "currency_unconfigured"
      ? "currencyProfileRequired"
      : cartErrorCode === "shipping_unconfigured"
        ? "shippingPolicyUnavailable"
        : cartErrorCode === "provider_currency_unsupported"
          ? "providerCurrencyUnsupported"
          : cartErrorCode === "currency_mismatch"
            ? "currencyMismatch"
            : null;

  if (cartErrorCode === "currency_unconfigured" || cartErrorCode === "currency_mismatch") {
    return (
      <div className="mx-auto max-w-3xl space-y-6 py-12">
        <h1 className="text-3xl font-extrabold text-slate-900">{t("title")}</h1>
        <Alert tone="danger" live="assertive" data-testid="cart-currency-error">
          {t(messageKey ?? "currencyMismatch")}
        </Alert>
        {sessionId && (
          <form action={clearCartAction}>
            <button type="submit" className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white">
              {t("clearIncompatibleCart")}
            </button>
          </form>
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
        <h1 className="text-3xl font-extrabold text-slate-900">{t("title")}</h1>
        {messageKey && <Alert tone="warning" live="assertive">{t(messageKey)}</Alert>}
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

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-extrabold text-slate-900">{t("title")}</h1>
      {messageKey && <Alert tone="warning" live="assertive">{t(messageKey)}</Alert>}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm divide-y divide-slate-100">
        {items.map((item) => (
          <div
            key={item.id}
            className="py-4 first:pt-0 last:pb-0 flex items-center justify-between"
          >
            <div>
              <h3 className="font-semibold text-slate-900">{item.productTitle}</h3>
              <p className="text-xs text-slate-500">
                {item.variantName} • SKU: {item.sku}
              </p>
              {/* Purchase-time customizations (ISS-115), resolved server-side */}
              {item.selectedOptions.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {item.selectedOptions.map((option) => (
                    <p key={option.optionId} className="text-xs text-slate-600">
                      {option.optionName}: {option.text ?? option.valueLabel ?? ""}
                      {option.priceDeltaInCents > 0 && (
                        <span className="ml-1 font-semibold text-emerald-700">
                          +{formatMoney(option.priceDeltaInCents, item.currency as CurrencyCode)}
                        </span>
                      )}
                    </p>
                  ))}
                </div>
              )}
              {/* F-S04: `totalPriceInCents` already includes per-unit option
                  deltas × quantity (ISS-115). Showing the unit price here made
                  the line disagree with the cart subtotal. */}
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatMoney(item.totalPriceInCents, item.currency as CurrencyCode)}
                {item.quantity > 1 && (
                  <span className="ml-1 text-xs font-normal text-slate-500">× {item.quantity}</span>
                )}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <form action={updateCartItemAction} className="flex items-center space-x-2">
                <input type="hidden" name="itemId" value={item.id} />
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max={item.availableStock}
                  defaultValue={item.quantity}
                  className="w-16 px-2 py-1 text-sm border border-slate-300 rounded text-center"
                />
                <button type="submit" className="text-xs text-sky-600 hover:underline">
                  {t("update")}
                </button>
              </form>

              <form action={removeCartItemAction}>
                <input type="hidden" name="itemId" value={item.id} />
                <button type="submit" className="text-xs text-red-600 hover:underline">
                  {t("remove")}
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-sm text-slate-600">{t("subtotal")}:</span>
          <div className="text-2xl font-extrabold text-slate-900">
            {formatMoney(cart.subtotalInCents, cart.currency as CurrencyCode)}
          </div>
        </div>

        <Link
          href="/checkout"
          className="px-6 py-3 text-base font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-700 transition"
        >
          {t("checkout")}
        </Link>
      </div>
    </div>
  );
}
