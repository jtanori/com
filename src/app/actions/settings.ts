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
export type SettingsActionState =
  | { status: "idle" }
  | { status: "error"; code: SettingsUpdateErrorCode; fields?: string[] }
  | { status: "success"; code: "saved" | "refreshed"; changed: string[] }
  | { status: "refresh_pending"; changed: string[]; code?: "forbidden" | "unavailable" };

function invalidateSettings() {
  revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });
  revalidatePath("/[locale]/admin/settings", "page");
  revalidatePath("/[locale]/admin/settings/configuration", "page");
  revalidatePath("/[locale]/admin/llm-costs", "page");
  revalidatePath("/[locale]/admin/setup", "page");
}

/** A refresh retry has no write payload and must pass a fresh session check. */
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

export async function saveSettingsAction(patch: SettingsPatch): Promise<SettingsActionState> {
  let changed: string[];
  try {
    const actor = await getCurrentUser();
    if (!actor || !can(actor.role, "settings:manage"))
      return { status: "error", code: "forbidden" };
    const parsed = patchSchema.safeParse(patch);
    if (!parsed.success) return { status: "error", code: "invalid" };
    const applied = await updateSettings({ actor, ...parsed.data });
    changed = applied.map((entry) => entry.key);
  } catch (error) {
    if (error instanceof SettingsUpdateError) {
      return { status: "error", code: error.code, fields: error.fields };
    }
    // Never surface a database message: it can contain connection details.
    return { status: "error", code: "unavailable" };
  }

  // The transaction has committed. A cache failure must not prompt a replay.
  try {
    invalidateSettings();
    return { status: "success", code: "saved", changed };
  } catch {
    return { status: "refresh_pending", changed };
  }
}
