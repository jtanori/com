import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import {
  ADMIN_SETTINGS,
  adminSettingsByTier,
  type AdminSettingDefinition,
} from "@/modules/settings/registry";
import { getSettingsForEdit } from "@/modules/settings/service";
import { envDefaultFor } from "@/modules/settings/values";
import { SettingsForm } from "@/components/settings/settings-form";
import { buildSettingCopyMap } from "@/modules/settings/copy";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { AdminFormSection } from "@/components/surfaces/admin/admin-form-section";
import { AdminTabNav } from "@/components/surfaces/admin/admin-tab-nav";
import { AdminStateRegion } from "@/components/surfaces/admin/admin-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface ConfigurationPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tier?: string }>;
}

const TIERS = ["business", "operations", "developer"] as const;
/** Static map so every label is a literal the i18n scanner can see. */
const TIER_LABEL_KEY = {
  business: "tierBusiness",
  operations: "tierOperations",
  developer: "tierDeveloper",
} as const;

/**
 * ISS-182: admin configuration.
 *
 * Values are resolved from the database, then the environment, then the
 * registry fallback, and every field says which of the three is in effect. That
 * provenance is the point: an operator needs to know whether the number on
 * screen is a policy they set here or a default someone left in Vercel.
 */
export default async function ConfigurationPage({ params, searchParams }: ConfigurationPageProps) {
  const actor = await getCurrentUser();
  if (!actor || !can(actor.role, "settings:manage")) notFound();

  const { locale } = await params;
  const query = await searchParams;
  const tier = TIERS.find((value) => value === query.tier) ?? "business";

  const t = await getTranslations({ locale, namespace: "Configuration" });
  const snapshot = await getSettingsForEdit();
  if (!snapshot) {
    return (
      <AdminTemplate title={t("title")}>
        <AdminStateRegion
          state="error"
          labels={{ error: t("readUnavailable") }}
          action={
            <Button asChild>
              <a href={`?tier=${tier}`}>{t("retryRead")}</a>
            </Button>
          }
        />
      </AdminTemplate>
    );
  }
  const sourceLabels = {
    stored: t("stored"),
    env: t("inherited"),
    fallback: t("builtIn"),
  };
  // Labels and help text are translated: the registry stores copy *keys*, and
  // this map is the exhaustive literal lookup the i18n scanner can verify.
  // Root-scoped: copy keys in the registry are full catalog paths
  // (`Settings.<slug>Label`), so a namespace-scoped translator would look up
  // `Settings.Settings.<slug>Label` and miss every message.
  const tRoot = await getTranslations({ locale });
  const copyByKey = buildSettingCopyMap((key) => tRoot(key));
  const settings: readonly AdminSettingDefinition[] = adminSettingsByTier(tier);

  const describe = (definition: AdminSettingDefinition) => {
    const entry = snapshot.resolved.get(definition.key)!;
    const copy = copyByKey[definition.key];
    if (!copy) {
      // A renderable setting without copy is a programming error, not a reason
      // to print an empty label to an operator.
      throw new Error(`No copy for renderable setting '${definition.key}'`);
    }
    return {
      key: definition.key,
      label: copy.label,
      help: copy.help,
      value: entry.value,
      expected: snapshot.expected[definition.key]!,
      defaultValue: envDefaultFor(definition),
      source: entry.source,
      sourceLabel: sourceLabels[entry.source],
      invalid: entry.invalid ?? false,
      options: definition.options,
      unit: definition.unit,
      safeDefaultOff: definition.safeDefaultOff ?? false,
    };
  };

  return (
    <AdminTemplate
      title={t("title")}
      description={t("intro")}
      toolbar={
        <AdminTabNav
          label={t("tierNav")}
          items={TIERS.map((value) => ({
            id: value,
            label: t(TIER_LABEL_KEY[value]),
            href: `?tier=${value}`,
            current: value === tier,
            testId: `config-tier-${value}`,
          }))}
        />
      }
    >
      {tier === "developer" && (
        <span className="block" data-testid="config-developer-warning">
          <Alert tone="warning" live="off">
            {t("developerWarning")}
          </Alert>
        </span>
      )}

      <SettingsForm
        key={tier}
        settings={settings.map(describe)}
        labels={{
          save: t("save"),
          saved: t("saved"),
          pending: t("pending"),
          invalid: t("invalid"),
          invalidStored: t("invalidStored"),
          on: t("on"),
          off: t("off"),
          reset: t("reset"),
          conflict: t("conflict"),
          conflictField: t("conflictField"),
          reload: t("reload"),
          forbidden: t("forbidden"),
          unavailable: t("unavailable"),
          unconfirmed: t("unconfirmed"),
          refreshPending: t("refreshPending"),
          refreshFailed: t("refreshFailed"),
          retryRefresh: t("retryRefresh"),
          refreshed: t("refreshed"),
          explain: t("explainPrefix"),
        }}
      />

      <AdminFormSection title={t("whereSettingsLive")} description={t("whereSettingsLiveDetail")}>
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-semibold text-fg-default">{t("secretTitle")}</dt>
            <dd className="text-fg-muted">{t("secretDetail")}</dd>
          </div>
          <div>
            <dt className="font-semibold text-fg-default">{t("configVarTitle")}</dt>
            <dd className="text-fg-muted">{t("configVarDetail")}</dd>
          </div>
          <div>
            <dt className="font-semibold text-fg-default">{t("adminSettingTitle")}</dt>
            <dd className="text-fg-muted">{t("adminSettingDetail")}</dd>
          </div>
        </dl>
        <p className="text-xs text-fg-muted">{t("auditNote", { count: ADMIN_SETTINGS.length })}</p>
      </AdminFormSection>
    </AdminTemplate>
  );
}
