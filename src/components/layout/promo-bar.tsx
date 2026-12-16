"use client";

import { useLocale, useTranslations } from "next-intl";
import { Money } from "@/components/ui/money";
import { shippingForSubtotal } from "@/config/policy";
import { featureFlags } from "@/config/features";
import { PRICE_CURRENCY_CODES } from "@/lib/money";
import type { SlotPropsMap } from "@/themes/slot-contracts";

export function PromoBar({ currency, shippingPolicy }: SlotPropsMap["PromoBar"]) {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  // The legacy untagged policy is not authority to promise a USD (or MXN)
  // amount. Only the server can supply a reviewed, currency-specific pair.
  const code = PRICE_CURRENCY_CODES.find((value) => value === currency);
  if (!featureFlags.enablePromoBar || !code || !shippingPolicy) return null;
  const { freeThresholdInCents, standardInCents } = shippingPolicy;
  if (![freeThresholdInCents, standardInCents].every((v) => Number.isSafeInteger(v) && v >= 0)) {
    return null;
  }

  return (
    <div className="bg-surface-inverse px-page-x py-2 text-center text-xs font-medium text-fg-inverse">
      <p>
        {shippingForSubtotal(0, shippingPolicy) === 0
          ? t("shippingFree")
          : t.rich("promoBar", {
              currency: code,
              threshold: () => (
                <Money amountInCents={freeThresholdInCents} currency={code} locale={locale} />
              ),
            })}
      </p>
    </div>
  );
}
