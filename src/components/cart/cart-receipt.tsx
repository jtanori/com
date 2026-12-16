import { getTranslations } from "next-intl/server";
import { Money } from "@/components/ui/money";
import { shippingForSubtotal, type ShippingPolicy } from "@/config/policy";
import type { CartSnapshot } from "@/modules/cart/snapshot";
import { CartLineControls } from "./cart-line-controls";

/** The same server-priced lines and standard shipping policy on the cart and
 * fresh checkout. A retry of an existing order is not a new shipping quote. */
export async function CartReceipt({
  cart,
  locale,
  shippingPolicy,
  editable = false,
  replay = false,
}: {
  cart: CartSnapshot;
  locale: string;
  shippingPolicy: ShippingPolicy | null;
  editable?: boolean;
  replay?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "Cart" });
  return (
    <div className="divide-y divide-border-subtle rounded-card border border-border-subtle bg-surface-card p-card shadow-card">
      {cart.items.map((item) => (
        <div
          key={item.id}
          data-cart-line={item.id}
          data-quantity={item.quantity}
          className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
        >
          <div className="min-w-0 break-words">
            <h3 className="font-semibold text-fg-default">{item.productTitle}</h3>
            <p className="text-xs text-fg-muted">
              {item.variantName} • SKU: {item.sku}
            </p>
            {item.selectedOptions.map((option) => (
              <p key={option.optionId} className="text-xs text-fg-muted">
                {option.optionName}: {option.text ?? option.valueLabel}
                {option.priceDeltaInCents !== 0 && (
                  <span className="ml-1 font-semibold text-status-success-fg">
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
            <p className="mt-1 text-sm font-bold text-fg-default">
              <span className="text-xs font-normal text-fg-muted">
                × {item.quantity}{" "}
                {item.quantity > 1 && (
                  <>
                    <Money
                      amountInCents={item.unitPriceInCents + item.optionsDeltaInCents}
                      currency={item.currency}
                      locale={locale}
                    />{" "}
                    ={" "}
                  </>
                )}
              </span>
              <Money
                data-testid="cart-line-total"
                amountInCents={item.totalPriceInCents}
                currency={item.currency}
                locale={locale}
              />
            </p>
            {!item.isActive && editable && !replay && (
              <p className="text-sm text-status-error">{t("variantInactive")}</p>
            )}
          </div>
          {editable && <CartLineControls line={item} />}
        </div>
      ))}
      {shippingPolicy && cart.currency && cart.items.every((line) => line.isActive) && (
        <div className="flex justify-between gap-3 pt-4 text-sm text-fg-default">
          <span>{t("standardShipping")}</span>
          <Money
            data-testid="cart-shipping"
            amountInCents={shippingForSubtotal(cart.subtotalInCents, shippingPolicy)}
            currency={cart.currency}
            locale={locale}
          />
        </div>
      )}
    </div>
  );
}
