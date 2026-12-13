"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { getCurrentUser } from "@/modules/auth/service";
import { SETTINGS_CACHE_TAG } from "@/modules/settings/registry";
import { SettingsUpdateError, updateSettings } from "@/modules/settings/service";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { updateStoreCurrencyProfile } from "@/modules/store-currency/service";

/**
 * ISS-182: server action for the admin configuration screen and the setup
 * wizard. The actor is resolved from the session before any input is read, and
 * the capability check lives in `updateSettings` so every entry point shares
 * one authorization decision.
 */

export interface SettingsActionState {
  status: "idle" | "success" | "error";
  code?: "saved" | "invalid" | "forbidden" | "unknown_setting" | "unavailable";
  fields?: string[];
  changed?: string[];
}

export async function saveSettingsAction(
  _previous: SettingsActionState,
  form: FormData,
): Promise<SettingsActionState> {
  const actor = await getCurrentUser();

  // Form fields arrive flat. Two filters matter:
  //  - Next.js injects its own `$ACTION_*` fields into every action submission;
  //    treating one as a setting key would fail the whole save as "unknown".
  //  - Empty strings are omitted so "leave blank" never overwrites a stored
  //    value with an empty one.
  const changes: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value !== "string") continue;
    if (key.startsWith("$ACTION")) continue;
    if (value.trim().length === 0) continue;
    changes[key] = value;
  }

  try {
    const applied = await updateSettings({ actor, changes });
    revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });
    revalidatePath("/[locale]/admin/settings", "page");
    revalidatePath("/[locale]/admin/settings/configuration", "page");
    revalidatePath("/[locale]/admin/llm-costs", "page");
    revalidatePath("/[locale]/admin/setup", "page");
    return { status: "success", code: "saved", changed: applied.map((entry) => entry.key) };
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
  const locale = String(form.get("locale") || "en");
  const actor = await getCurrentUser();
  if (!actor) redirect(`/${locale}/login`);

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
    if (error instanceof ZodError) errorCode = "invalid";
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
    if (errorCode === "forbidden") redirect(`/${locale}/admin/settings/currency?error=forbidden`);
    redirect(`/${locale}/admin/settings/currency?error=${errorCode}`);
  }

  revalidatePath(`/${locale}/admin/settings/currency`);
  revalidatePath(`/${locale}/admin/products`);
  revalidatePath(`/${locale}/admin/products/new`);
  revalidatePath(`/${locale}/admin/setup`);
  redirect(`/${locale}/admin/settings/currency?success=saved`);
}
