import { Alert } from "@/components/ui/alert";

export function ProductCurrencyNotices({
  locale,
  error,
  isCurrencyConfigured,
  labels,
}: {
  locale: string;
  error?: string;
  isCurrencyConfigured: boolean;
  labels: {
    profileRequired: string;
    openSettings: string;
    mismatch: string;
  };
}) {
  return (
    <>
      {(!isCurrencyConfigured || error === "currency_unconfigured") && (
        <Alert tone="warning" live="assertive" data-testid="product-currency-unconfigured">
          <p>{labels.profileRequired}</p>
          <a
            className="mt-2 inline-block font-semibold underline"
            href={`/${locale}/admin/settings/currency`}
          >
            {labels.openSettings}
          </a>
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
