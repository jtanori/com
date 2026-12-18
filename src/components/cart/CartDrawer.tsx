"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useCart } from "@/providers/cart-provider";
import { formatMoney } from "@/modules/pricing/calculator";
import { freeShippingProgress } from "@/config/policy";
import type { CurrencyCode } from "@/modules/pricing/types";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cartErrorMessageKey, isCartCheckoutDisabled } from "@/components/cart/cart-drawer-logic";
import { CartDrawerItems } from "@/components/cart/cart-drawer-items";

export function CartDrawer() {
  const t = useTranslations("Cart");
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    items,
    subtotalInCents,
    currency,
    currencyMismatch,
    shippingPolicy,
    cartErrorCode,
    clearCartError,
    isUpdating,
    isSynchronized,
    canMutate,
    refreshCart,
    updateItem,
    removeItem,
    drawerReturnFocusRef,
  } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pendingFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    pendingFocusRef.current = null;
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    const activeElement = document.activeElement;
    const previouslyFocused =
      drawerReturnFocusRef.current ?? (activeElement instanceof HTMLElement ? activeElement : null);
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-cart-drawer-close]")?.focus();

    return () => {
      if (dialog.open) dialog.close();
      if (previouslyFocused?.isConnected) {
        if (previouslyFocused.matches(":disabled")) {
          pendingFocusRef.current = previouslyFocused;
        } else {
          previouslyFocused.focus();
        }
      }
      drawerReturnFocusRef.current = null;
    };
  }, [isCartDrawerOpen, drawerReturnFocusRef]);

  useEffect(() => {
    if (isCartDrawerOpen || isUpdating || !pendingFocusRef.current) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (!target.isConnected || target.matches(":disabled")) return;
    const active = document.activeElement;
    if (active === document.body || active === document.documentElement || active === target) {
      target.focus();
    }
  }, [isCartDrawerOpen, isUpdating]);

  const progress = freeShippingProgress(subtotalInCents, shippingPolicy);
  const pricesAvailable = isSynchronized && !currencyMismatch && currency !== null;
  const checkoutDisabled = isCartCheckoutDisabled({
    currencyMismatch,
    hasCurrency: currency !== null,
    hasShippingPolicy: shippingPolicy !== null,
    hasItems: items.length > 0,
    isSynchronized,
  });
  const errorMessageKey = cartErrorMessageKey(cartErrorCode, currencyMismatch);

  if (!isCartDrawerOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 z-50 m-0 h-dvh w-screen max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0"
      data-testid="cart-drawer"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      aria-busy={isUpdating}
      onCancel={(event) => {
        event.preventDefault();
        closeCartDrawer();
      }}
    >
      <button
        type="button"
        className="absolute inset-0 border-0 bg-overlay-backdrop/50 p-0 backdrop-blur-xs transition-opacity"
        onClick={closeCartDrawer}
        aria-label={t("closeBackdrop")}
        tabIndex={-1}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div
          className="flex w-screen max-w-dialog-md flex-col bg-surface-card shadow-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
            <h2 id="cart-drawer-title" className="text-lg font-bold text-fg-default">
              {t("title")}
            </h2>
            <IconButton
              type="button"
              onClick={closeCartDrawer}
              aria-label={t("close")}
              data-cart-drawer-close
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </IconButton>
          </div>

          <div className="border-b border-border-subtle bg-surface-muted px-6 py-3">
            {isSynchronized && progress && currency && !currencyMismatch ? (
              <>
                <div className="flex justify-between text-xs font-medium text-fg-default">
                  <span>{t("freeShipping")}</span>
                  <span>
                    {progress.amountLeftInCents > 0
                      ? `${formatMoney(progress.amountLeftInCents, currency as CurrencyCode, locale)} ${t("away")}`
                      : t("unlockedFreeShipping")}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-pill bg-surface-hover">
                  <div
                    className="h-full rounded-pill bg-status-success transition-all duration-300"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </>
            ) : !isSynchronized ? (
              <div className="flex items-center justify-between gap-3 text-xs text-fg-muted">
                <p role="status">{t("cartSyncing")}</p>
                <button
                  type="button"
                  disabled={canMutate}
                  onClick={() => void refreshCart()}
                  className="shrink-0 font-semibold underline disabled:opacity-50"
                >
                  {t("refreshCart")}
                </button>
              </div>
            ) : (
              <p className="text-xs text-fg-muted">
                {currencyMismatch ? t("currencyMismatch") : t("shippingPolicyUnavailable")}
              </p>
            )}
          </div>

          <CartDrawerItems
            items={items}
            locale={locale}
            errorMessageKey={errorMessageKey}
            cartErrorCode={cartErrorCode}
            clearCartError={clearCartError}
            isUpdating={isUpdating}
            canMutate={canMutate}
            pricesAvailable={pricesAvailable}
            updateItem={updateItem}
            removeItem={removeItem}
            closeCartDrawer={closeCartDrawer}
          />

          <div className="border-t border-border-subtle bg-surface-muted px-6 py-4">
            <div className="flex justify-between text-base font-bold text-fg-default">
              <p>{t("subtotal")}</p>
              <p
                data-testid="cart-subtotal"
                data-amount-in-cents={pricesAvailable ? subtotalInCents : undefined}
                data-currency={pricesAvailable ? currency : undefined}
              >
                {!isSynchronized || currencyMismatch || !currency
                  ? t("subtotalUnavailable")
                  : formatMoney(subtotalInCents, currency as CurrencyCode, locale)}
              </p>
            </div>
            <p className="mt-1 text-xs text-fg-muted">{t("shippingTaxes")}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/${locale}/cart`} onClick={closeCartDrawer}>
                  {t("viewFullCart")}
                </Link>
              </Button>
              {checkoutDisabled ? (
                <Button type="button" variant="primary" className="w-full" disabled>
                  {t("checkout")}
                </Button>
              ) : (
                <Button asChild variant="primary" className="w-full">
                  <Link href={`/${locale}/checkout`} onClick={closeCartDrawer}>
                    {t("checkout")}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
