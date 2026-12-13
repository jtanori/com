import { CurrencyCodeSchema } from "@/modules/pricing/types";
import type { StoreCurrency } from "@/modules/store-currency/types";

export interface StoredVariantCurrency {
  currency: string;
  priceInCents: number;
}

/**
 * Shared currency-write policy for catalog edits and imports. New/active-price
 * writes use only the configured store currency. A historical denomination is
 * retained only when the existing row is made inactive, its price is unchanged,
 * and its currency is not relabeled.
 */
export function isVariantCurrencyWriteAllowed(input: {
  storeCurrency: StoreCurrency;
  targetCurrency: string | undefined;
  targetPriceInCents: number;
  targetIsActive: boolean;
  storedVariant?: StoredVariantCurrency;
}): boolean {
  const targetCurrency = CurrencyCodeSchema.safeParse(input.targetCurrency);
  if (!targetCurrency.success) return false;

  if (!input.storedVariant || input.storedVariant.currency === input.storeCurrency) {
    return targetCurrency.data === input.storeCurrency;
  }

  return (
    input.targetIsActive === false &&
    input.targetPriceInCents === input.storedVariant.priceInCents &&
    targetCurrency.data === input.storedVariant.currency
  );
}
