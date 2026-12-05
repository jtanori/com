import { defineConfig } from "vitest/config";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    testTimeout: 20000,
    hookTimeout: 20000,
    fileParallelism: false,
    pool: "forks",
    poolOptions: {
      forks: {
        isolate: false,
      },
    },
    // Audit G-T01: coverage floors, ratcheted up as Sprint 0/1 issues land.
    // Run with `npm run test:coverage` (requires @vitest/coverage-v8).
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.d.ts", "src/themes/**", "src/**/types.ts"],
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 50,
        statements: 60,
      },
    },
  },
  // next-intl's ESM build imports `next/server` without an extension. Next 16
  // ships no exports map, so Node's ESM resolver rejects it — the Next bundler
  // is happy, vitest is not.
  // `ssr.noExternal` is what actually does the work: it makes Vite *transform*
  // next-intl instead of externalising it. Inlining alone was not enough,
  // because the module still got handed to Node's resolver. Once transformed,
  // the `next/server` alias below applies. Production is unaffected — the Next
  // build resolves this itself; only the test environment needs the repair.
  ssr: {
    noExternal: ["next-intl"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      /** Explicit extension, because Node's ESM resolver requires one when a
       * package declares no `exports` map. Project code is unaffected. */
      "next/server": require.resolve("next/server.js"),
    },
  },
});
