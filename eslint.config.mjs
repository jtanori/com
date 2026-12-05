import next from "eslint-config-next";
import coreWebVitals from "eslint-config-next/core-web-vitals";

/**
 * Next 16 removed `next lint`, and `eslint-config-next` 16 requires ESLint 9
 * with flat config. This replaces the previous `.eslintrc.json`, which was
 * `{ extends: ["next/core-web-vitals"] }` plus ignore patterns —
 * `eslint-config-next/core-web-vitals` already exports that as a flat array,
 * so no rule configuration is lost in the move.
 *
 * Order matters: the package default first, core-web-vitals layered on top.
 * Reversing them silently downgrades the Core Web Vitals rules.
 */
const config = [
  {
    ignores: [
      "node_modules/",
      ".next/",
      "reports/",
      "coverage/",
      "next-env.d.ts",
      "drizzle/",
    ],
  },
  ...next,
  ...coreWebVitals,

  {
    /**
     * Tests are not a React app. Two `react-hooks` rules misfire on legitimate
     * Playwright and Node code:
     *
     *  - Playwright names its fixture callback parameter `use`, which
     *    `react-hooks/rules-of-hooks` reads as React's `use` hook;
     *  - `for (const module of [...])` in a Node test is ordinary shadowing,
     *    which `@next/next/no-assign-module-variable` reads as assigning the
     *    CommonJS `module` global.
     *
     * Scoped to `tests/` rather than disabled globally, so an app file cannot
     * use these as a loophole. `no-assign-module-variable` is a correctness
     * rule for app code and stays enabled there.
     */
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
      "@next/next/no-assign-module-variable": "off",
    },
  },
];

export default config;
