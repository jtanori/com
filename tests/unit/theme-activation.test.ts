import { afterEach, describe, expect, it } from "vitest";
import {
  activateThemePacks,
  getActiveThemePreset,
  getDeploymentTheme,
  resetThemeActivationForTests,
} from "@/themes/activate";
import { clearSlotOverrides, getSlotComponent } from "@/themes/slot-registry";
import { resolveThemeSettings } from "@/lib/theme-cookie";
import { clearCommerceScreens } from "@/themes/screen-registry";
import { clearRegisteredThemePresets } from "@/themes/presets";
import { validateThemePack } from "@/themes/pack-loader";

const originalPacks = process.env.THEME_PACKS;

afterEach(() => {
  if (originalPacks === undefined) delete process.env.THEME_PACKS;
  else process.env.THEME_PACKS = originalPacks;
  resetThemeActivationForTests();
  clearSlotOverrides();
  clearCommerceScreens();
  clearRegisteredThemePresets();
});

describe("Unit: theme pack activation", () => {
  it("registers the bundled pack selected by THEME_PACKS", () => {
    process.env.THEME_PACKS = "atelier-sample";
    resetThemeActivationForTests();

    expect(activateThemePacks()).toEqual(["atelier-sample"]);
    expect(getSlotComponent("HeroSection")).toBeDefined();
    expect(getSlotComponent("ProductCard")).toBeDefined();
    expect(getActiveThemePreset()?.id).toBe("atelier-sample");
  });

  it("keeps the preset and installed slots on the same process activation", () => {
    process.env.THEME_PACKS = "editorial-reference, atelier-sample";
    activateThemePacks();
    const hero = getSlotComponent("HeroSection");
    expect(hero).toBeDefined();
    process.env.THEME_PACKS = "editorial-reference";
    expect(getActiveThemePreset()?.id).toBe("atelier-sample");
    expect(getSlotComponent("HeroSection")).toBe(hero);
  });

  it.each([
    ["atelier-sample", true],
    ["editorial-reference, atelier-sample", true],
    ["editorial-reference", false],
    ["unknown-pack", false],
    ["", false],
  ] as const)("%s only locks a globally installed preset", (packs, expectedLock) => {
    process.env.THEME_PACKS = packs;
    const { preset, locked } = getDeploymentTheme();
    expect(locked).toBe(expectedLock);
    expect(
      resolveThemeSettings(
        { theme: "cyber-modern", mode: "system", density: "compact" },
        preset.id,
        { locked },
      ),
    ).toEqual({
      themeId: expectedLock ? "atelier-sample" : "cyber-modern",
      mode: "system",
      density: "compact",
      invalid: { theme: false, mode: false, density: false, defaultTheme: false },
    });
    expect(
      resolveThemeSettings({ theme: "unknown", mode: "sepia", density: "huge" }, preset.id, {
        locked,
      }),
    ).toEqual({
      themeId: expectedLock ? "atelier-sample" : "minimal-mono",
      mode: "light",
      density: "comfortable",
      invalid: { theme: true, mode: true, density: true, defaultTheme: false },
    });
  });

  it("leaves registries empty when no pack is selected", () => {
    delete process.env.THEME_PACKS;
    resetThemeActivationForTests();

    expect(activateThemePacks()).toEqual([]);
    expect(getSlotComponent("HeroSection")).toBeUndefined();
    expect(getActiveThemePreset()?.id).toBe("minimal-mono");
  });

  it("rejects slot keys that are not StorefrontSlotName values", () => {
    const result = validateThemePack({
      name: "bad-pack",
      version: "1.0.0",
      slots: { hero: () => null },
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("StorefrontSlotName"))).toBe(true);
  });
});
