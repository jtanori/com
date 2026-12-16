"use client";

import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { featureFlags } from "@/config/features";
import { formatMoney } from "@/modules/pricing/calculator";
import type { ShippingPolicy } from "@/modules/store-currency/types";

export function PromoBar({
  currency,
  shippingPolicy,
}: {
  currency?: string | null;
  shippingPolicy?: ShippingPolicy | null;
}) {
  const t = useTranslations("Navigation");
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  if (!featureFlags.enablePromoBar || !currency || !shippingPolicy) return null;

  const threshold = formatMoney(shippingPolicy.freeThresholdInCents, currency as "USD" | "MXN", locale);

  return (
    <div className="bg-surface-inverse px-page-x py-2 text-center text-xs font-medium text-fg-inverse">
      <p>{t("promoBar", { threshold })}</p>
    </div>
  );
}
