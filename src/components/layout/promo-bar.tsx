"use client";

import { useLocale, useTranslations } from "next-intl";
import { featureFlags } from "@/config/features";
import { storePolicy } from "@/config/policy";
import { formatMoney } from "@/modules/pricing/calculator";

export function PromoBar() {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  if (!featureFlags.enablePromoBar) return null;

  const threshold = formatMoney(storePolicy.shipping.freeThresholdInCents, "USD", locale);

  return (
    <div className="bg-surface-inverse px-page-x py-2 text-center text-xs font-medium text-fg-inverse">
      <p>{t("promoBar", { threshold })}</p>
    </div>
  );
}
