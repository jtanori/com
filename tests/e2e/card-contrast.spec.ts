import { expect, test, type Locator } from "@playwright/test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Card, CardTitle, CardDescription, CardContent } from "../../src/components/ui/card";
import { contrastRatio } from "../../src/themes/color-contrast";
import { BUNDLED_THEME_PRESETS } from "../../src/themes/preset-catalog";
import type { ThemeColorTokens } from "../../src/themes/types";
import { waitForStreamedContent } from "./helpers/streaming";

// This is the shipped component, not a copy of its expected utility classes.
// The starter has no showcase route. Mount the markup alongside production
// styles; do not generate a second stylesheet or inject contrast corrections.
const cards = (["default", "inverse"] as const).flatMap((tone) =>
  [false, true].map((selected) => ({ tone, selected })),
);
const fixture = renderToStaticMarkup(
  h(
    "section",
    { id: "card-contrast", tabIndex: -1 },
    ...cards.map(({ tone, selected }) =>
      h(
        Card,
        { tone, selected, interactive: true, key: `${tone}-${selected}` },
        h(CardTitle, null, "Title"),
        h(CardDescription, null, "Description"),
        h(CardContent, null, "Content ", h("a", { href: "#card-contrast" }, "Details")),
      ),
    ),
  ),
);

function hex(opaque: string) {
  const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(opaque);
  if (!match) throw new Error(`Expected an opaque sRGB color, received ${opaque}`);
  return `#${match
    .slice(1)
    .map((n) => Number(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

async function checkContrast(
  card: Locator,
  tokens: ThemeColorTokens,
  state: "rest" | "hover" | "focus",
) {
  const colors = await card.evaluate(async (node) => {
    await Promise.all(node.getAnimations({ subtree: true }).map((animation) => animation.finished));
    const css = getComputedStyle(node);
    const text = (selector: string) => getComputedStyle(node.querySelector(selector)!).color;
    const link = node.querySelector("a")!;
    const outline = getComputedStyle(link);
    return {
      background: css.backgroundColor,
      text: {
        content: text('[data-slot="card-content"]'),
        title: text('[data-slot="card-title"]'),
        description: text('[data-slot="card-description"]'),
        link: text("a"),
      },
      border: css.borderColor,
      borderWidth: parseFloat(css.borderTopWidth),
      outline: outline.outlineColor,
      outlineWidth: parseFloat(outline.outlineWidth),
      hover: node.matches(":hover"),
      focus: link.matches(":focus-visible"),
      tone: node.getAttribute("data-tone"),
      selected: node.getAttribute("data-state"),
    };
  });
  expect(colors.hover).toBe(state === "hover");
  expect(colors.focus).toBe(state === "focus");
  const surface = hex(colors.background);
  const label = `${colors.tone} ${colors.selected} ${state} on ${surface}`;
  // Compare to the source tokens, not minified custom-property spelling (#fff vs #ffffff).
  const expected =
    colors.tone === "inverse"
      ? tokens.surfaceInverse
      : state === "hover"
        ? tokens.surfaceHover
        : colors.selected === "selected"
          ? tokens.surfaceSelected
          : tokens.surfaceCard;
  expect.soft(surface, label).toBe(expected.toLowerCase());
  for (const [name, fg] of Object.entries(colors.text)) {
    expect.soft(contrastRatio(hex(fg), surface), `${label} ${name}`).toBeGreaterThanOrEqual(4.5);
  }
  expect(colors.borderWidth).toBeGreaterThan(0);
  expect
    .soft(contrastRatio(hex(colors.border), surface), `${label} interactive border`)
    .toBeGreaterThanOrEqual(3);
  if (state === "focus") {
    expect(colors.outlineWidth).toBeGreaterThan(0);
    expect
      .soft(contrastRatio(hex(colors.outline), surface), `${label} link outline`)
      .toBeGreaterThanOrEqual(3);
  }
}

for (const { id: theme, tokens } of BUNDLED_THEME_PRESETS) {
  for (const mode of ["light", "dark"] as const) {
    const palette = tokens.semantic.colors[mode];
    test(`${theme} ${mode}: interactive Card text and focus contrast on default and inverse surfaces`, async ({
      page,
      baseURL,
    }) => {
      await page.context().addCookies([
        { name: "commerce_theme", value: theme, url: baseURL },
        { name: "commerce_theme_mode", value: mode, url: baseURL },
      ]);
      await page.goto("/en/login");
      await waitForStreamedContent(page);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
      await page.evaluate(
        (markup) => document.body.insertAdjacentHTML("afterbegin", markup),
        fixture,
      );
      const region = page.locator("#card-contrast");
      await region.focus();
      await page.mouse.move(1, 700);
      // Cards are not controls; Tab must reach their actual links.
      for (const { tone, selected } of cards) {
        const card = region.locator(
          `[data-tone="${tone}"][data-state="${selected ? "selected" : "default"}"]`,
        );
        await checkContrast(card, palette, "rest");
        await card.hover();
        await checkContrast(card, palette, "hover");
        await page.mouse.move(1, 700);
        await page.keyboard.press("Tab");
        await expect(card.getByRole("link")).toBeFocused();
        await checkContrast(card, palette, "focus");
      }
    });
  }
}
