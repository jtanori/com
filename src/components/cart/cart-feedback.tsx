"use client";

import { useTranslations } from "next-intl";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/cart-provider";
import { cartErrorMessageKey } from "./cart-drawer-logic";

/** The drawer and the progressively enhanced page announce the same outcome. */
export function CartFeedback({ initialCode }: { initialCode?: string }) {
  const t = useTranslations("Cart");
  const { cartErrorCode, clearCartError, currencyMismatch, needsRefresh, refreshCart, isUpdating } =
    useCart();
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
            onClick={refreshCart}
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
