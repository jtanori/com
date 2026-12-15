import React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Configuration } from "../../messages/en.json";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/app/actions/settings", () => ({ saveSettingsAction: async () => ({ status: "idle" }) }));

import { SettingsForm } from "@/components/settings/settings-form";

/**
 * Review follow-up (PR #134): a claim that the settings controls have no
 * accessible name because `AdminFormSection` renders the label as a heading.
 *
 * The heading is real, but the control is labelled by the `Field` wrapper's
 * `<label htmlFor>`, not by the heading. This asserts the association exists for
 * all three control branches (boolean select, options select, scalar input) so
 * the claim cannot silently become true.
 */
describe("SettingsForm accessible names", () => {
  const labels = { ...Configuration, explain: Configuration.explainPrefix };
  const defaults = { invalid: false, expected: "baseline", safeDefaultOff: false };

  const html = renderToStaticMarkup(
    React.createElement(SettingsForm, {
      labels,
      settings: [
        {
          ...defaults,
          defaultValue: false,
          key: "feature.enabled",
          label: "Feature enabled",
          value: true,
          source: "stored",
          sourceLabel: "Stored",
          help: "Turns the feature on.",
        },
        {
          ...defaults,
          defaultValue: "fast",
          key: "mode",
          label: "Mode",
          value: "fast",
          options: ["fast", "slow"],
          source: "fallback",
          sourceLabel: "Default",
          help: "How fast.",
        },
        {
          ...defaults,
          defaultValue: 10,
          key: "threshold",
          label: "Threshold",
          value: 10,
          source: "env",
          sourceLabel: "Environment",
          help: "Trigger level.",
          unit: "%",
        },
      ],
    }),
  );

  const labelFor = (id: string) => {
    const match = new RegExp(`<label[^>]*for="${id}"[^>]*>([\\s\\S]*?)</label>`).exec(html);
    return match?.[1]?.replace(/<[^>]+>/g, "").trim() ?? "";
  };

  it.each([
    ["feature.enabled", "Feature enabled"],
    ["mode", "Mode"],
    ["threshold", "Threshold"],
  ])("labels the %s control with its own text", (key, text) => {
    expect(labelFor(`setting-${key}`)).toBe(text);
  });

  it("gives an explicit reset a distinct label and only offers it for an override", () => {
    expect(labelFor("setting-feature.enabled-reset")).toContain("Feature enabled");
    expect(html).toContain('id="setting-feature.enabled-reset"');
    expect(html).not.toContain('id="setting-mode-reset"');
    expect(html).not.toContain('id="setting-threshold-reset"');
  });

  it("gives every control a matching id so the label points at something", () => {
    for (const key of ["feature.enabled", "mode", "threshold"]) {
      expect(html).toContain(`id="setting-${key}"`);
    }
  });
});
