"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { can } from "@/modules/auth/permissions";
import { getCurrentUser } from "@/modules/auth/service";
import { SETTINGS_CACHE_TAG } from "@/modules/settings/registry";
import {
  SettingsUpdateError,
  updateSettings,
  type SettingsUpdateErrorCode,
} from "@/modules/settings/service";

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
