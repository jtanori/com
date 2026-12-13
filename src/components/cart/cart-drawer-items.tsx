"use client";

import { localePath } from "@/i18n/paths";
import { useTranslations } from "next-intl";
import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { Button } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { useCart } from "@/providers/cart-provider";
import { CartFeedback } from "./cart-feedback";

export function CartDrawerItems({ locale }: { locale: string }) {
  const t = useTranslations("Cart");
  const { items, isUpdating, updateItem, removeItem, closeCartDrawer, needsRefresh, replay } =
    useCart();
  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      <CartFeedback />
      {needsRefresh ? null : items.length === 0 && isUpdating ? (
        <p role="status" className="text-sm text-fg-muted">
          {t("loading")}
        </p>
      ) : items.length === 0 ? (
        // Share the empty-cart wording with /cart so both surfaces stay aligned.
        <div className="flex h-full flex-col justify-center py-8">
          <CartEmptyState
            data-testid="cart-drawer-empty"
            title={t("empty")}
            description={t("emptyHint")}
            continueShoppingLabel={t("continueShopping")}
            browseCatalogLabel={t("browseCatalog")}
            homeHref={localePath(locale)}
            catalogHref={localePath(locale, "/catalog")}
            onContinueShopping={closeCartDrawer}
            className="border-0 bg-transparent px-0"
          />
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {items.map((item) => (
            <li
              key={item.id}
              data-cart-line={item.id}
              data-quantity={item.quantity}
              className="flex py-4"
            >
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-sunken text-xs font-bold text-fg-muted">
                {item.productTitle.charAt(0)}
              </div>
              <div className="ml-4 flex min-w-0 flex-1 flex-col break-words">
                <div className="flex justify-between text-sm font-semibold text-fg-default">
                  <h3>{item.productTitle}</h3>
                  <p className="ml-4">
                    {item.currency ? (
                      <Money
                        amountInCents={item.totalPriceInCents}
                        currency={item.currency}
                        locale={locale}
                      />
                    ) : (
                      t("subtotalUnavailable")
                    )}
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-fg-muted">{item.variantName}</p>
                {item.selectedOptions.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {item.selectedOptions.map((option) => (
                      <p key={option.optionId} className="text-xs text-fg-muted">
                        {option.optionName}: {option.text ?? option.valueLabel}
                        {option.priceDeltaInCents !== 0 && item.currency && (
                          <span className="ml-1 font-semibold text-status-success">
                            {option.priceDeltaInCents > 0 && "+"}
                            <Money
                              amountInCents={option.priceDeltaInCents}
                              currency={item.currency}
                              locale={locale}
                            />
                          </span>
                        )}
                      </p>
                    ))}
                  </div>
                )}
                {!item.isActive && !replay && (
                  <p className="text-sm text-status-error">{t("variantInactive")}</p>
                )}
                <div className="mt-2 flex items-center justify-between text-xs">
                  {item.productType === "booking" ? (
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
                        disabled={isUpdating}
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
                        disabled={isUpdating || !item.isActive}
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                        className="h-6 px-2 py-0.5"
                      >
                        +
                      </Button>
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={isUpdating}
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
