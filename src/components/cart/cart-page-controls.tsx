"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CartRecoveryButton } from "@/components/cart/cart-recovery-button";
import {
  cartErrorMessageKey,
  isCartCheckoutDisabled,
  shouldClearCartStockNotice,
} from "@/components/cart/cart-drawer-logic";
import { useCart } from "@/providers/cart-provider";
import { clearCartAction } from "@/app/actions/commerce";

export function CartPageLineControls({
  itemId,
  title,
  quantity,
  isBooking,
}: {
  itemId: string;
  title: string;
  quantity: number;
  isBooking: boolean;
}) {
  const t = useTranslations("Cart");
  const { isUpdating, canMutate, updateItem, removeItem } = useCart();
  const quantityInputId = useId();
  const [quantityValue, setQuantityValue] = useState(String(quantity));
  const disabled = isUpdating || !canMutate;

  useEffect(() => {
    setQuantityValue(String(quantity));
  }, [quantity]);

  if (isBooking) {
    return (
      <span className="text-xs font-medium text-fg-muted" aria-label={t("bookingQuantityFixed")}>
        {t("bookingQuantityFixed")}
      </span>
    );
  }

  const submitQuantity = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;

    const requestedQuantity = Number(quantityValue);
    if (!Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1) return;
    if (requestedQuantity === quantity) return;
    void updateItem(itemId, requestedQuantity);
  };

  return (
    <div className="flex items-center space-x-4" aria-busy={isUpdating || undefined}>
      <form onSubmit={submitQuantity} className="flex items-center space-x-2">
        <label htmlFor={quantityInputId} className="sr-only">
          {t("quantityForItem", { item: title })}
        </label>
        <Input
          id={quantityInputId}
          type="number"
          size="sm"
          name="quantity"
          min="1"
          max={Number.MAX_SAFE_INTEGER}
          value={quantityValue}
          onChange={(event) => setQuantityValue(event.target.value)}
          disabled={disabled}
          className="w-16 text-center"
        />
        <Button
          type="submit"
          variant="link"
          size="sm"
          className="text-xs"
          disabled={disabled}
          aria-label={t("updateQuantityForItem", { item: title })}
        >
          {t("update")}
        </Button>
      </form>

      <Button
        type="button"
        variant="link"
        size="sm"
        className="text-xs text-status-error hover:text-status-error"
        disabled={disabled}
        aria-label={t("removeItemFromCart", { item: title })}
        onClick={() => void removeItem(itemId)}
      >
        {t("remove")}
      </Button>
    </div>
  );
}

export function CartPageFeedback({
  locale,
  noticeCode = null,
}: {
  locale: string;
  noticeCode?: string | null;
}) {
  const t = useTranslations("Cart");
  const router = useRouter();
  const {
    cartErrorCode,
    cartRevision,
    currencyMismatch,
    isCartDrawerOpen,
    clearCartError,
    isUpdating,
    isSynchronized,
    refreshCart,
  } = useCart();
  const previousRevisionRef = useRef(cartRevision);
  const messageKey = cartErrorMessageKey(cartErrorCode ?? noticeCode, currencyMismatch);
  const needsRecovery =
    currencyMismatch ||
    cartErrorCode === "currency_mismatch" ||
    cartErrorCode === "currency_unconfigured";

  useEffect(() => {
    const previous = previousRevisionRef.current;
    previousRevisionRef.current = cartRevision;
    if (
      noticeCode !== "insufficient_stock" ||
      !shouldClearCartStockNotice(previous, cartRevision)
    ) {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") !== "insufficient_stock") return;
    params.delete("error");
    const query = params.toString();
    router.replace(`${window.location.pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }, [cartRevision, noticeCode, router]);

  if (isCartDrawerOpen || (!messageKey && !isUpdating)) return null;

  return (
    <div className="space-y-3" data-testid="cart-page-feedback" aria-busy={isUpdating || undefined}>
      {isUpdating && (
        <p role="status" className="text-sm text-fg-muted">
          {t("cartSyncing")}
        </p>
      )}
      {messageKey && (
        <Alert
          tone={noticeCode === "insufficient_stock" && !cartErrorCode ? "warning" : "danger"}
          live="assertive"
          data-testid="cart-error"
          dismissible={Boolean(cartErrorCode)}
          dismissLabel={t("dismissCartError")}
          onDismiss={clearCartError}
          action={
            !isSynchronized ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUpdating}
                loading={isUpdating}
                onClick={() => void refreshCart()}
              >
                {t("refreshCart")}
              </Button>
            ) : undefined
          }
        >
          {t(messageKey)}
        </Alert>
      )}
      {needsRecovery && (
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

export function CartPageCheckoutButton({
  label,
  currencyAvailable,
  showShippingNotice = true,
}: {
  label: string;
  currencyAvailable: boolean;
  showShippingNotice?: boolean;
}) {
  const t = useTranslations("Cart");
  const { items, currency, currencyMismatch, shippingPolicy, isSynchronized } = useCart();
  const disabled = isCartCheckoutDisabled({
    currencyMismatch,
    hasCurrency: currencyAvailable && currency !== null,
    hasShippingPolicy: shippingPolicy !== null,
    hasItems: items.length > 0,
    isSynchronized,
  });

  if (disabled) {
    const shippingUnavailable =
      showShippingNotice &&
      items.length > 0 &&
      isSynchronized &&
      !currencyMismatch &&
      shippingPolicy === null;

    return (
      <div className="space-y-2">
        <Button type="button" variant="primary" size="lg" disabled>
          {label}
        </Button>
        {shippingUnavailable && (
          <p role="status" className="max-w-xs text-right text-xs text-fg-muted">
            {t("shippingPolicyUnavailable")}
          </p>
        )}
      </div>
    );
  }

  return (
    <Button asChild variant="primary" size="lg">
      <Link href="/checkout">{label}</Link>
    </Button>
  );
}
