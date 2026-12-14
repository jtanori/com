"use client";

import { localePath } from "@/i18n/paths";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/providers/cart-provider";
import { Money } from "@/components/ui/money";
import { freeShippingProgress } from "@/config/policy";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { isCartCheckoutDisabled } from "@/components/cart/cart-drawer-logic";
import { CartCheckoutButton } from "./cart-checkout-button";
import { CartDrawerItems } from "@/components/cart/cart-drawer-items";

export function CartDrawer() {
  const t = useTranslations("Cart");
  const navigation = useTranslations("Navigation");
  const locale = useLocale();
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    items,
    subtotalInCents,
    currency,
    currencyMismatch,
    shippingPolicy,
    replay,
    needsReconciliation,
    needsRefresh,
    isUpdating,
    drawerReturnFocusRef,
  } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    const activeElement = document.activeElement;
    opener.current =
      drawerReturnFocusRef.current ?? (activeElement instanceof HTMLElement ? activeElement : null);
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-cart-drawer-close]")?.focus();

    return () => {
      if (dialog.open) dialog.close();
      drawerReturnFocusRef.current = null;
    };
  }, [isCartDrawerOpen, drawerReturnFocusRef]);

  useEffect(() => {
    if (isCartDrawerOpen) return;
    // Escape can beat the page refresh. A disabled Add button ignores focus(),
    // so wait for it to be usable. Never override a later focus choice.
    const target = opener.current;
    if (isUpdating && target?.matches(":disabled")) return;
    opener.current = null;
    if (target?.isConnected && document.activeElement === document.body) target.focus();
  }, [isCartDrawerOpen, isUpdating]);

  const progress = freeShippingProgress(subtotalInCents, shippingPolicy);
  const hasReceipt = items.length > 0 && !needsRefresh;
  const available = items.every((item) => item.isActive);
  const checkoutDisabled = isCartCheckoutDisabled({
    currencyMismatch,
    hasCurrency: currency !== null,
    hasShippingPolicy: shippingPolicy !== null,
    hasItems: items.length > 0,
    hasInactiveItems: !available,
    replay,
  });

  if (!isCartDrawerOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 z-50 m-0 h-dvh w-screen max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0"
      data-testid="cart-drawer"
      aria-busy={isUpdating}
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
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
        <div className="flex w-screen max-w-dialog-md flex-col bg-surface-card shadow-overlay">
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

          {hasReceipt && available && !replay && !needsReconciliation && !isUpdating && (
            <div className="border-b border-border-subtle bg-surface-muted px-6 py-3">
              {!progress || !currency || currencyMismatch ? (
                <p className="text-xs text-fg-muted">
                  {currencyMismatch ? t("currencyMismatch") : t("shippingPolicyUnavailable")}
                </p>
              ) : progress.thresholdInCents === 0 ? (
                <p className="text-xs font-medium text-fg-default">{navigation("shippingFree")}</p>
              ) : (
                <>
                  <div className="flex justify-between text-xs font-medium text-fg-default">
                    <span>{t("freeShipping")}</span>
                    <span>
                      {progress.amountLeftInCents > 0 ? (
                        <>
                          <Money
                            amountInCents={progress.amountLeftInCents}
                            currency={currency}
                            locale={locale}
                          />{" "}
                          {t("away")}
                        </>
                      ) : (
                        t("unlockedFreeShipping")
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-pill bg-surface-hover">
                    <div
                      className="h-full rounded-pill bg-status-success transition-all duration-300"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          <CartDrawerItems locale={locale} />

          {hasReceipt ? (
            <div className="border-t border-border-subtle bg-surface-muted px-6 py-4">
              <div className="flex justify-between text-base font-bold text-fg-default">
                <p>{t("subtotal")}</p>
                <p>
                  {currencyMismatch || !currency ? (
                    t("subtotalUnavailable")
                  ) : (
                    <Money
                      data-testid="cart-subtotal"
                      amountInCents={subtotalInCents}
                      currency={currency}
                      locale={locale}
                    />
                  )}
                </p>
              </div>
              <p className="mt-1 text-xs text-fg-muted">{t("shippingTaxes")}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button asChild variant="outline" className="w-full">
                  <Link href={localePath(locale, "/cart")} onClick={closeCartDrawer}>
                    {t("viewFullCart")}
                  </Link>
                </Button>
                <CartCheckoutButton disabled={checkoutDisabled || needsReconciliation} drawer />
              </div>
            </div>
          ) : needsRefresh ? (
            <Button asChild variant="outline" className="m-4">
              <Link href={localePath(locale, "/cart")} onClick={closeCartDrawer}>
                {t("viewFullCart")}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
