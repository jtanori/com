"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { localePath, storefrontLocale } from "@/i18n/paths";
import { z } from "zod";
import { can } from "@/modules/auth/permissions";
import { getCurrentUser } from "@/modules/auth/service";
import { SETTINGS_CACHE_TAG } from "@/modules/settings/registry";
import {
  SettingsUpdateError,
  updateSettings,
  type SettingsUpdateErrorCode,
} from "@/modules/settings/service";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { updateStoreCurrencyProfile } from "@/modules/store-currency/service";

const patchSchema = z.strictObject({
  changes: z.record(z.string(), z.string().nullable()),
  expected: z.record(z.string(), z.string()),
});

export type SettingsPatch = z.infer<typeof patchSchema>;
export type SettingsSaveResult =
  | { status: "error"; code: SettingsUpdateErrorCode; fields?: string[] }
  | { status: "committed"; changed: string[] };

function invalidateSettings() {
  revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });
  revalidatePath("/[locale]/admin/settings", "page");
  revalidatePath("/[locale]/admin/settings/configuration", "page");
  revalidatePath("/[locale]/admin/llm-costs", "page");
  revalidatePath("/[locale]/admin/setup", "page");
}

/** Initial refresh and retries have no write payload and re-check the session. */
export async function refreshSettingsAction() {
  try {
    const actor = await getCurrentUser();
    if (!actor || !can(actor.role, "settings:manage")) return "forbidden";
    invalidateSettings();
    return "refreshed";
  } catch {
    return "unavailable";
  }
}

/** Next flushes queued invalidations *after* an action returns. A rejected
 * flush must never replace a successful commit response with HTTP 500. */
export async function saveSettingsAction(patch: SettingsPatch): Promise<SettingsSaveResult> {
  try {
    const actor = await getCurrentUser();
    if (!actor || !can(actor.role, "settings:manage"))
      return { status: "error", code: "forbidden" };
    const parsed = patchSchema.safeParse(patch);
    if (!parsed.success) return { status: "error", code: "invalid" };
    const applied = await updateSettings({ actor, ...parsed.data });
    return { status: "committed", changed: applied.map((entry) => entry.key) };
  } catch (error) {
    if (error instanceof SettingsUpdateError) {
      return { status: "error", code: error.code, fields: error.fields };
    }
    // Never surface a database message: it can contain connection details.
    return { status: "error", code: "unavailable" };
  }
}

/** Owner-only, explicit store-currency and per-currency shipping policy save. */
export async function saveStoreCurrencyProfileAction(form: FormData): Promise<void> {
  const locale = storefrontLocale(form.get("locale"));
  const actor = await getCurrentUser();
  if (!actor) redirect(localePath(locale, "/login"));

  const currencyValue = String(form.get("currency") ?? "").trim();
  const expectedRevision = Number(String(form.get("expectedRevision") ?? ""));
  const shippingPolicies: Record<
    string,
    { freeThresholdInCents: number; standardInCents: number }
  > = {};
  const clearShippingPolicies: string[] = [];
  for (const currency of ["USD", "MXN"] as const) {
    const freeRaw = String(form.get(`${currency}FreeThresholdInCents`) ?? "").trim();
    const standardRaw = String(form.get(`${currency}StandardInCents`) ?? "").trim();
    const clearPolicy = form.get(`clear${currency}Policy`) === "on";
    if (clearPolicy) {
      clearShippingPolicies.push(currency);
    } else if (freeRaw !== "" || standardRaw !== "") {
      shippingPolicies[currency] = {
        freeThresholdInCents: freeRaw === "" ? Number.NaN : Number(freeRaw),
        standardInCents: standardRaw === "" ? Number.NaN : Number(standardRaw),
      };
    }
  }

  let errorCode: string | null = null;
  try {
    await updateStoreCurrencyProfile({
      actor,
      raw: {
        currency: currencyValue || undefined,
        expectedRevision,
        shippingPolicies: Object.keys(shippingPolicies).length > 0 ? shippingPolicies : undefined,
        clearShippingPolicies,
        confirmExistingPrices: form.get("confirmExistingPrices") === "on",
        confirmPostLiveCurrencyChange: form.get("confirmPostLiveCurrencyChange") === "on",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) errorCode = "invalid";
    else if (error instanceof DomainError) {
      errorCode =
        error.code === "currency_locked"
          ? "locked"
          : error.code === "currency_conflict"
            ? "conflict"
            : error.code === "currency_unconfigured"
              ? "unconfigured"
              : error.code === "forbidden"
                ? "forbidden"
                : "failed";
    } else errorCode = "failed";
  }

  if (errorCode) {
    redirect(localePath(locale, `/admin/settings/currency?error=${errorCode}`));
  }

  revalidatePath(`/${locale}/admin/settings/currency`);
  revalidatePath(`/${locale}/admin/products`);
  revalidatePath(`/${locale}/admin/products/new`);
  revalidatePath(`/${locale}/admin/setup`);
  redirect(localePath(locale, "/admin/settings/currency?success=saved"));
}
