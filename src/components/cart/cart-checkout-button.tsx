"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { localePath } from "@/i18n/paths";
import { useCart } from "@/providers/cart-provider";
import { Button } from "@/components/ui/button";

/** A disabled anchor can still be followed by keyboard or opened in a new tab. */
export function CartCheckoutButton({
  disabled,
  drawer = false,
}: {
  disabled: boolean;
  drawer?: boolean;
}) {
  const { isUpdating, needsRefresh, closeCartDrawer } = useCart();
  const locale = useLocale();
  const t = useTranslations("Cart");
  const size = drawer ? "md" : "lg";
  const className = drawer ? "w-full" : undefined;
  if (disabled || isUpdating || needsRefresh) {
    return (
      <Button type="button" variant="primary" size={size} className={className} disabled>
        {t("checkout")}
      </Button>
    );
  }
  return (
    <Button asChild variant="primary" size={size} className={className}>
      <Link href={localePath(locale, "/checkout")} onClick={drawer ? closeCartDrawer : undefined}>
        {t("checkout")}
      </Link>
    </Button>
  );
}
