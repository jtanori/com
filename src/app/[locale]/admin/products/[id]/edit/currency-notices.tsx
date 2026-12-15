import { localePath } from "@/i18n/paths";
import { Alert } from "@/components/ui/alert";

export function ProductCurrencyNotices({
  locale,
  error,
  isCurrencyConfigured,
  canManageCurrency,
  labels,
}: {
  locale: string;
  error?: string;
  isCurrencyConfigured: boolean;
  canManageCurrency: boolean;
  labels: {
    profileRequired: string;
    openSettings: string;
    contactOwner: string;
    mismatch: string;
  };
}) {
  return (
    <>
      {(!isCurrencyConfigured || error === "currency_unconfigured") && (
        <Alert tone="warning" live="assertive" data-testid="product-currency-unconfigured">
          <p>{labels.profileRequired}</p>
          {canManageCurrency ? (
            <a
              className="mt-2 inline-block font-semibold underline"
              href={localePath(locale, "/admin/settings/currency")}
            >
              {labels.openSettings}
            </a>
          ) : (
            <p className="mt-2 text-sm">{labels.contactOwner}</p>
          )}
        </Alert>
      )}
      {error === "currency_mismatch" && (
        <Alert tone="danger" live="assertive" data-testid="product-currency-mismatch">
          {labels.mismatch}
        </Alert>
      )}
    </>
  );
}
