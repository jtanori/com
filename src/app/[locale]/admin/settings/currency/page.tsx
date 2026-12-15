import { localePath } from "@/i18n/paths";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import {
  getStoreCurrencyProfile,
  normalizeShippingPolicies,
} from "@/modules/store-currency/service";
import { StoreCurrencySchema } from "@/modules/store-currency/types";
import { saveStoreCurrencyProfileAction } from "@/app/actions/settings";

export const dynamic = "force-dynamic";

interface StoreCurrencySettingsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}

export default async function StoreCurrencySettingsPage({
  params,
  searchParams,
}: StoreCurrencySettingsPageProps) {
  const { locale } = await params;
  const { success, error } = await searchParams;
  const actor = await getCurrentUser();
  if (!actor || !can(actor.role, "legal:manage")) redirect(localePath(locale, "/admin"));

  const [t, profile] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getStoreCurrencyProfile(),
  ]);
  const policies = normalizeShippingPolicies(profile?.shippingPolicies);
  const currency = StoreCurrencySchema.safeParse(profile?.currency);
  const isLocked = Boolean(profile?.currencyLockedAt);

  const errorText = error
    ? t(
        error === "locked"
          ? "currencyLockedError"
          : error === "conflict"
            ? "currencyConflictError"
            : error === "invalid"
              ? "currencySettingsInvalid"
              : error === "forbidden"
                ? "currencySettingsForbidden"
                : "currencySettingsFailed",
      )
    : null;

  return (
    <AdminTemplate
      title={t("currencySettingsTitle")}
      description={t("currencySettingsDescription")}
      breadcrumbs={[{ label: t("navOwner") }, { label: t("currencySettingsTitle") }]}
      data-testid="admin-store-currency-settings"
    >
      {success === "saved" && (
        <Alert tone="success" data-testid="currency-settings-saved">
          {t("currencySettingsSaved")}
        </Alert>
      )}
      {errorText && (
        <Alert tone="danger" live="assertive" data-testid="currency-settings-error">
          {errorText}
        </Alert>
      )}
      {!profile && (
        <Alert tone="danger" live="assertive" data-testid="currency-profile-missing">
          {t("currencyProfileMissing")}
        </Alert>
      )}
      {profile && !currency.success && (
        <Alert tone="warning" data-testid="currency-profile-unconfigured">
          {t("currencyProfileRequired")}
        </Alert>
      )}

      {profile && (
        <form action={saveStoreCurrencyProfileAction} className="mt-6 space-y-6">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="expectedRevision" value={profile.revision} />

          <section className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-card">
            <h2 className="text-base font-semibold text-fg-default">{t("storeCurrencySection")}</h2>
            <p className="text-sm text-fg-muted">{t("storeCurrencyHelp")}</p>
            <Field
              htmlFor="store-currency"
              label={t("productCurrency")}
              hint={isLocked ? t("currencyLockedMessage") : t("currencyConfirmationHint")}
              required={!isLocked}
            >
              <Select
                id="store-currency"
                name="currency"
                defaultValue={currency.success ? currency.data : ""}
                required={!isLocked}
              >
                {!currency.success && (
                  <option value="" disabled>
                    {t("chooseCurrency")}
                  </option>
                )}
                <option value="USD">USD</option>
                <option value="MXN">MXN</option>
              </Select>
            </Field>
            {isLocked && (
              <p className="text-xs text-fg-muted" data-testid="currency-locked-at">
                {t("currencyLockedAt", {
                  date: profile.currencyLockedAt?.toLocaleString(locale) ?? "",
                })}
              </p>
            )}
            {isLocked && (
              <label className="flex items-start gap-2 text-sm text-fg-default">
                <Checkbox name="confirmPostLiveCurrencyChange" className="mt-1" />
                <span>{t("confirmPostLiveCurrencyChange")}</span>
              </label>
            )}
            <label className="flex items-start gap-2 text-sm text-fg-default">
              <Checkbox name="confirmExistingPrices" className="mt-1" />
              <span>{t("confirmExistingPrices")}</span>
            </label>
          </section>

          <section className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-card">
            <div>
              <h2 className="text-base font-semibold text-fg-default">
                {t("shippingPoliciesTitle")}
              </h2>
              <p className="text-sm text-fg-muted">{t("shippingPoliciesHelp")}</p>
            </div>
            {(["USD", "MXN"] as const).map((code) => {
              const policy = policies[code];
              return (
                <fieldset
                  key={code}
                  className="space-y-3 rounded-control border border-border-subtle p-4"
                >
                  <legend className="px-1 text-sm font-semibold text-fg-default">
                    {t("currencyPolicyHeading", { currency: code })}
                  </legend>
                  {policy ? null : (
                    <p className="text-xs text-fg-muted">{t("shippingPolicyUnset")}</p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      htmlFor={`${code}-free-threshold`}
                      label={t("freeThresholdInCents")}
                      hint={t("shippingMinorUnitHint")}
                    >
                      <Input
                        id={`${code}-free-threshold`}
                        name={`${code}FreeThresholdInCents`}
                        type="number"
                        min="0"
                        step="1"
                        defaultValue={policy?.freeThresholdInCents ?? ""}
                      />
                    </Field>
                    <Field
                      htmlFor={`${code}-standard-shipping`}
                      label={t("standardShippingInCents")}
                      hint={t("shippingMinorUnitHint")}
                    >
                      <Input
                        id={`${code}-standard-shipping`}
                        name={`${code}StandardInCents`}
                        type="number"
                        min="0"
                        step="1"
                        defaultValue={policy?.standardInCents ?? ""}
                      />
                    </Field>
                  </div>
                  {policy && (
                    <label className="flex items-center gap-2 text-sm text-fg-default">
                      <Checkbox name={`clear${code}Policy`} />
                      {t("clearShippingPolicy", { currency: code })}
                    </label>
                  )}
                </fieldset>
              );
            })}
          </section>

          <Button type="submit" data-testid="save-currency-settings">
            {t("saveCurrencySettings")}
          </Button>
        </form>
      )}
    </AdminTemplate>
  );
}
