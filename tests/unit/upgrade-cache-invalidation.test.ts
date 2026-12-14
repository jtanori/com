import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  updateSettings: vi.fn(),
  initializeLegal: vi.fn(),
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidateTag: mocks.revalidateTag,
  revalidatePath: mocks.revalidatePath,
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/settings/service", () => ({
  updateSettings: mocks.updateSettings,
  SettingsUpdateError: class SettingsUpdateError extends Error {},
}));
vi.mock("@/modules/compliance/editor", () => ({
  initializeLegal: mocks.initializeLegal,
}));

import { initializeLegalAction } from "@/app/actions/legal";
import { saveSettingsAction, refreshSettingsAction } from "@/app/actions/settings";
import { SETTINGS_CACHE_TAG } from "@/modules/settings/registry";

const key = "llm.dailyTokenBudget";
const patch = { changes: { [key]: "1000" }, expected: { [key]: "observed" } };

describe("Next 16 cache invalidation after a successful mutation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user.mockResolvedValue({ id: "owner", role: "owner" });
    mocks.updateSettings.mockResolvedValue([{ key }]);
    mocks.initializeLegal.mockResolvedValue(undefined);
  });

  it("expires the legal cache immediately", async () => {
    await expect(initializeLegalAction({ status: "idle" }, new FormData())).resolves.toMatchObject({
      status: "success",
    });
    expect(mocks.revalidateTag).toHaveBeenCalledWith("legal", { expire: 0 });
  });

  it("acknowledges the commit separately, then immediately expires the settings cache", async () => {
    await expect(saveSettingsAction(patch)).resolves.toEqual({
      status: "committed",
      changed: [key],
    });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
    await expect(refreshSettingsAction()).resolves.toBe("refreshed");
    expect(mocks.revalidateTag).toHaveBeenCalledWith(SETTINGS_CACHE_TAG, { expire: 0 });
  });

  it.each(["tag", "path"])(
    "a failed %s refresh after commit never replays the write",
    async (point) => {
      const invalidate = point === "tag" ? mocks.revalidateTag : mocks.revalidatePath;
      invalidate.mockImplementationOnce(() => {
        throw new Error("private cache details");
      });
      await expect(saveSettingsAction(patch)).resolves.toEqual({
        status: "committed",
        changed: [key],
      });
      await expect(refreshSettingsAction()).resolves.toBe("unavailable");
      expect(mocks.updateSettings).toHaveBeenCalledWith({
        actor: { id: "owner", role: "owner" },
        ...patch,
      });

      // Permissions can change while the recovery button is on screen.
      mocks.revalidateTag.mockClear();
      mocks.revalidatePath.mockClear();
      mocks.user.mockResolvedValueOnce({ role: "collaborator" });
      await expect(refreshSettingsAction()).resolves.toBe("forbidden");
      expect(mocks.revalidateTag).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();

      mocks.user.mockResolvedValue({ role: "admin" });
      invalidate.mockImplementationOnce(() => {
        throw new Error("still unavailable");
      });
      await expect(refreshSettingsAction()).resolves.toBe("unavailable");
      mocks.revalidatePath.mockClear();
      mocks.revalidateTag.mockClear();
      await expect(refreshSettingsAction()).resolves.toBe("refreshed");
      expect(mocks.revalidateTag).toHaveBeenCalledTimes(1);
      expect(mocks.updateSettings).toHaveBeenCalledTimes(1);
      expect(mocks.revalidateTag).toHaveBeenLastCalledWith(SETTINGS_CACHE_TAG, { expire: 0 });
      expect(mocks.revalidatePath.mock.calls).toEqual([
        ["/[locale]/admin/settings", "page"],
        ["/[locale]/admin/settings/configuration", "page"],
        ["/[locale]/admin/llm-costs", "page"],
        ["/[locale]/admin/setup", "page"],
      ]);
    },
  );

  it("does not invalidate or leak database errors when a write fails", async () => {
    mocks.updateSettings.mockRejectedValueOnce(new Error("private database details"));
    await expect(saveSettingsAction(patch)).resolves.toEqual({
      status: "error",
      code: "unavailable",
    });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each([null, { role: "customer" }, { role: "collaborator" }])(
    "does not authorize %j for either endpoint",
    async (actor) => {
      mocks.user.mockResolvedValue(actor);
      await expect(saveSettingsAction(patch)).resolves.toEqual({
        status: "error",
        code: "forbidden",
      });
      await expect(refreshSettingsAction()).resolves.toBe("forbidden");
      expect(mocks.updateSettings).not.toHaveBeenCalled();
      expect(mocks.revalidateTag).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );

  it.each([{ actor: { role: "owner" } }, { database: {} }])(
    "does not accept a %j override in a patch",
    async (field) => {
      const spoofed = { ...patch, ...field };
      await expect(saveSettingsAction(spoofed)).resolves.toEqual({
        status: "error",
        code: "invalid",
      });
      expect(mocks.updateSettings).not.toHaveBeenCalled();
    },
  );
});
