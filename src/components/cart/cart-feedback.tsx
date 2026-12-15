"use client";

import { useTranslations } from "next-intl";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/cart-provider";
import { cartErrorMessageKey } from "./cart-drawer-logic";

/** The drawer and the progressively enhanced page announce the same outcome. */
export function CartFeedback({
  initialCode,
  needsReconciliation = false,
}: {
  initialCode?: string;
  needsReconciliation?: boolean;
}) {
  const t = useTranslations("Cart");
  const checkout = useTranslations("Checkout");
  const { cartErrorCode, clearCartError, currencyMismatch, isSynchronized, refreshCart, isUpdating } =
    useCart();
  const needsRefresh = !isSynchronized;
  const blocked = cartErrorCode === "checkout_reconciliation_required";
  if (!cartErrorCode && (blocked || needsReconciliation)) {
    return (
      <Alert tone="warning" live="assertive" data-testid="cart-reconciliation" className="mb-4">
        {checkout("reconciliationRequired")}
      </Alert>
    );
  }
  const key = cartErrorMessageKey(cartErrorCode ?? initialCode ?? null, currencyMismatch);
  if (!key) return null;
  return (
    <Alert
      tone="danger"
      live="assertive"
      data-testid="cart-error"
      className="mb-4"
      action={
        needsRefresh || initialCode === "cart_sync_failed" ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => void refreshCart()}
            disabled={isUpdating}
          >
            {t("refresh")}
          </Button>
        ) : cartErrorCode ? (
          <Button type="button" variant="link" size="sm" onClick={clearCartError}>
            {t("dismissCartError")}
          </Button>
        ) : undefined
      }
    >
      {t(key)}
    </Alert>
  );
}
