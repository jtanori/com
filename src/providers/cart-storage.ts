import type { CartItem } from "./cart-provider";

const VALID_CURRENCIES = new Set(["USD", "MXN"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return isSafeInteger(value) && (value as number) >= 0;
}

function isStoredCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "string" ||
    typeof value.variantId !== "string" ||
    typeof value.title !== "string" ||
    typeof value.variantName !== "string" ||
    typeof value.sku !== "string" ||
    !isNonNegativeInteger(value.unitPriceInCents) ||
    !Number.isSafeInteger(value.quantity) ||
    (value.quantity as number) < 1 ||
    typeof value.currency !== "string" ||
    !VALID_CURRENCIES.has(value.currency) ||
    (value.bookingNumber !== undefined &&
      (typeof value.bookingNumber !== "string" ||
        value.bookingNumber.length === 0 ||
        value.quantity !== 1))
  ) {
    return false;
  }

  if (value.optionsDeltaInCents !== undefined && !isSafeInteger(value.optionsDeltaInCents)) {
    return false;
  }
  if (value.optionSummaries !== undefined) {
    if (
      !Array.isArray(value.optionSummaries) ||
      value.optionSummaries.some(
        (option) =>
          !isRecord(option) ||
          typeof option.name !== "string" ||
          typeof option.label !== "string" ||
          !isSafeInteger(option.priceDeltaInCents),
      )
    ) {
      return false;
    }
  }

  return true;
}

/** Parse display-only drawer state without inferring a missing denomination. */
export function parseStoredCartItems(serialized: string): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredCartItem);
  } catch {
    return [];
  }
}
