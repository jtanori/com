/**
 * Money formatting — a pure, dependency-free helper.
 *
 * `Money` is an atom (`src/components/ui/money.tsx`) and atoms must not import
 * `@/modules/*` (DESIGN-SYSTEM_SPEC.md §2 rule 2), while §4.8 requires a single
 * formatter for integer minor units. The formatter therefore lives here and
 * `@/modules/pricing/calculator` re-exports it, so every call site shares one
 * implementation and no value is ever formatted with floats or `toFixed`.
 */

/** Existing price codes shared with the pricing schema. A recognized code
 * alone is not approval for store shipping or a provider capability. */
export const PRICE_CURRENCY_CODES = ["USD", "MXN", "EUR", "CAD"] as const;

/**
 * Formats integer minor units to a localized currency string. Currency is a
 * required monetary fact; invalid currency input is never relabeled as USD.
 */
export function formatMoney(amountInCents: number, currency: string, locale = "en-US"): string {
  const safeAmount = Number.isFinite(amountInCents) ? amountInCents : 0;
  const amount = safeAmount / 100;
  const normalizedCurrency = typeof currency === "string" ? currency.trim().toUpperCase() : "";
  if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
    throw new RangeError("A valid ISO 4217 currency code is required to format money");
  }
  const safeLocale = typeof locale === "string" && locale.trim() ? locale.trim() : "en-US";
  try {
    return new Intl.NumberFormat(safeLocale, {
      style: "currency",
      currency: normalizedCurrency,
    }).format(amount);
  } catch {
    // An invalid locale may use a neutral presentation locale, but the money
    // remains denominated in the same explicit currency.
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
    }).format(amount);
  }
}
