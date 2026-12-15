"use client";

import { useTranslations } from "next-intl";
import { updateCartItemFormAction, removeCartItemFormAction } from "@/app/actions/commerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CartLine } from "@/modules/cart/snapshot";
import { useCart } from "@/providers/cart-provider";

export function CartLineControls({ line }: { line: CartLine }) {
  const t = useTranslations("Cart");
  const { updateItem, removeItem, isUpdating, needsRefresh } = useCart();
  const disabled = isUpdating || needsRefresh;
  const label = [
    line.productTitle,
    line.variantName,
    ...line.selectedOptions.map((option) => option.text ?? option.valueLabel),
  ].join(" — ");
  return (
    <div className="flex items-center gap-4">
      {line.productType === "booking" ? (
        <span className="text-xs font-medium text-fg-muted">{t("bookingQuantityFixed")}</span>
      ) : (
        line.isActive && (
          <form
            action={updateCartItemFormAction}
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (disabled) return;
              const form = event.currentTarget;
              const field = new FormData(form).get("quantity");
              // Disabled/missing inputs are not a request to remove the line.
              if (typeof field !== "string" || !field) return;
              const quantity = Number(field);
              // Keep the last acknowledged value during a write and on rejection.
              // A different accepted quantity remounts the input with its new value.
              form.reset();
              void updateItem(line.id, quantity);
            }}
          >
            <input type="hidden" name="itemId" value={line.id} />
            <Input
              key={line.quantity}
              type="number"
              size="sm"
              name="quantity"
              min="1"
              required
              aria-label={t("quantityForItem", { item: label })}
              defaultValue={line.quantity}
              disabled={disabled}
              className="w-16 text-center"
            />
            <Button
              type="submit"
              variant="link"
              size="sm"
              disabled={disabled}
              className="text-xs"
              aria-label={t("updateQuantityForItem", { item: label })}
            >
              {t("update")}
            </Button>
          </form>
        )
      )}
      <form
        action={removeCartItemFormAction}
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) void removeItem(line.id);
        }}
      >
        <input type="hidden" name="itemId" value={line.id} />
        <Button
          type="submit"
          variant="link"
          size="sm"
          disabled={disabled}
          className="text-xs text-status-error hover:text-status-error"
          aria-label={t("removeItemFromCart", { item: label })}
        >
          {t("remove")}
        </Button>
      </form>
    </div>
  );
}
