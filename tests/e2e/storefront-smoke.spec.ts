import { readLocaleProfile } from "../../src/i18n/profile";
import { probeStorefront } from "../../scripts/deploy/storefront-smoke";
import { expect, SMOKE_ORIGIN, test as base } from "../helpers/legal-app";

// Exercise the release runner against the real production build. Only the
// transport maps the reserved HTTPS origin onto this worker's HTTP listener.
// Don't follow or rewrite Location, response bodies, statuses or headers.
for (const maintenance of [false, true]) {
  const test = base.extend({ appScenario: maintenance ? "contract-smoke" : "release-smoke" });
  test.describe(maintenance ? "Contract smoke" : "Release smoke", () => {
    test("checks the built page profile, disabled URLs and admin login", async ({ legalApp }) => {
      const profile = readLocaleProfile(
        process.env.NEXT_PUBLIC_STOREFRONT_LOCALES,
        process.env.NEXT_PUBLIC_LOCALE_PREFIX,
      );
      const health = await fetch(`${legalApp.url}/api/health`, {
        redirect: "manual",
        headers: { "x-commerce-storefront": "untrusted" },
      });
      expect(health.status).toBe(200);
      expect
        .soft(health.headers.get("x-commerce-storefront"))
        .toBe(`${profile.locales.join(",")}:${profile.localePrefix}`);
      const { checks, home } = await probeStorefront({
        profile,
        baseUrl: SMOKE_ORIGIN,
        allowedHosts: [new URL(SMOKE_ORIGIN).host],
        maintenance,
        request: async (url, init) => {
          const target = new URL(url);
          expect(target.origin).toBe(SMOKE_ORIGIN);
          expect(init.redirect).toBe("manual");
          const response = await fetch(legalApp.url + target.pathname + target.search, {
            ...init,
            redirect: "manual",
          });
          const actual = new URL(response.url);
          expect(actual.origin).toBe(legalApp.url);
          return {
            url: SMOKE_ORIGIN + actual.pathname + actual.search,
            status: response.status,
            headers: response.headers,
            text: () => response.text(),
          };
        },
      });
      expect(checks.filter((row) => !row.ok)).toEqual([]);
      expect(
        checks.filter((row) => row.name.startsWith("page:") && !row.name.includes("catalog")),
      ).toHaveLength(7 * profile.locales.length);
      expect(home.status).toBe(maintenance ? 503 : 200);
      for (const header of [
        "strict-transport-security",
        "x-content-type-options",
        "referrer-policy",
        "content-security-policy",
      ]) {
        expect(home.headers.get(header), header).toBeTruthy();
      }
    });
  });
}
