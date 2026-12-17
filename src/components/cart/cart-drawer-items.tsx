"use client";

import { useTranslations } from "next-intl";
import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/modules/pricing/calculator";
import type { CurrencyCode } from "@/modules/pricing/types";
import type { CartErrorMessageKey } from "@/components/cart/cart-drawer-logic";
import type { CartItem } from "@/providers/cart-provider";

export function CartDrawerItems({
  items,
  locale,
  errorMessageKey,
  cartErrorCode,
  clearCartError,
  isUpdating,
  canMutate,
  pricesAvailable,
  updateItem,
  removeItem,
  closeCartDrawer,
}: {
  items: CartItem[];
  locale: string;
  errorMessageKey: CartErrorMessageKey | null;
  cartErrorCode: string | null;
  clearCartError: () => void;
  isUpdating: boolean;
  canMutate: boolean;
  pricesAvailable: boolean;
  updateItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  closeCartDrawer: () => void;
}) {
  const t = useTranslations("Cart");

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      {errorMessageKey && (
        <div
          className="mb-4 rounded-control border border-status-error-border bg-status-error-bg p-3 text-sm text-status-error-fg"
          role="alert"
          data-testid="cart-error"
        >
          <p>{t(errorMessageKey)}</p>
          {cartErrorCode && (
            <button type="button" className="mt-1 font-semibold underline" onClick={clearCartError}>
              {t("dismissCartError")}
            </button>
          )}
        </div>
      )}
      {items.length === 0 ? (
        // Share the empty-cart wording with /cart so both surfaces stay aligned.
        <div className="flex h-full flex-col justify-center py-8">
          <CartEmptyState
            data-testid="cart-drawer-empty"
            title={t("empty")}
            description={t("emptyHint")}
            continueShoppingLabel={t("continueShopping")}
            browseCatalogLabel={t("browseCatalog")}
            homeHref={`/${locale}`}
            catalogHref={`/${locale}/catalog`}
            onContinueShopping={closeCartDrawer}
            className="border-0 bg-transparent px-0"
          />
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex py-4"
              data-cart-line={item.id}
              data-quantity={item.quantity}
            >
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-sunken text-xs font-bold text-fg-muted">
                {item.title.charAt(0)}
              </div>
              <div className="ml-4 flex flex-1 flex-col">
                <div className="flex justify-between text-sm font-semibold text-fg-default">
                  <h3>{item.title}</h3>
                  <p className="ml-4">
                    {pricesAvailable && item.currency && item.totalPriceInCents !== undefined
                      ? formatMoney(item.totalPriceInCents, item.currency as CurrencyCode, locale)
                      : t("subtotalUnavailable")}
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-fg-muted">{item.variantName}</p>
                {(item.optionSummaries ?? []).length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {(item.optionSummaries ?? []).map((option) => (
                      <p key={`${item.id}-${option.name}`} className="text-xs text-fg-muted">
                        {option.name}: {option.label}
                        {pricesAvailable && option.priceDeltaInCents > 0 && item.currency && (
                          <span className="ml-1 font-semibold text-status-success">
                            +
                            {formatMoney(
                              option.priceDeltaInCents,
                              item.currency as CurrencyCode,
                              locale,
                            )}
                          </span>
                        )}
                      </p>
                    ))}
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between text-xs">
                  {item.bookingNumber ? (
                    <span
                      className="font-medium text-fg-muted"
                      aria-label={t("bookingQuantityFixed")}
                    >
                      {t("bookingQuantityFixed")}
                    </span>
                  ) : (
                    <div className="flex items-center rounded border border-border-subtle">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={t("decreaseQuantity")}
                        disabled={isUpdating || !canMutate}
                        onClick={() => updateItem(item.id, item.quantity - 1)}
                        className="h-6 px-2 py-0.5"
                      >
                        −
                      </Button>
                      <span className="px-2 py-0.5 font-medium text-fg-default" aria-live="polite">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={t("increaseQuantity")}
                        disabled={isUpdating || !canMutate}
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                        className="h-6 px-2 py-0.5"
                      >
                        +
                      </Button>
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={isUpdating || !canMutate}
                    onClick={() => removeItem(item.id)}
                    className="font-medium text-status-error hover:text-status-error"
                  >
                    {t("remove")}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
