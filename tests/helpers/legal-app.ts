import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import postgres from "postgres";
import { readLocaleProfile } from "../../src/i18n/profile";
import { migrationDatabaseUrl } from "../../src/infrastructure/db/urls";
import { seedLegalDefaults } from "../../src/modules/compliance/seed";
import { createDisposableDatabase } from "./disposable-database";

// Reserved, unreachable public origin for the loopback release-smoke bridge.
export const SMOKE_ORIGIN = "https://shop.example.test";

type DatabaseFixture = Awaited<ReturnType<typeof createDisposableDatabase>>;
export interface LegalApp {
  url: string;
  database: DatabaseFixture["connection"];
  /** Inspect the bounded log tail without exposing it in test reports. */
  serverLogged: (fragment: string) => boolean;
}

async function freePort() {
  const probe = net.createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = (probe.address() as net.AddressInfo).port;
  await new Promise<void>((resolve, reject) =>
    probe.close((error) => (error ? reject(error) : resolve())),
  );
  return port;
}
async function stop(server: ChildProcess) {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = once(server, "exit");
  server.kill("SIGTERM");
  await Promise.race([exited, delay(5000, undefined, { ref: false })]);
  if (server.exitCode === null && server.signalCode === null) {
    server.kill("SIGKILL");
    await exited;
  }
}

/** Owner mutation journeys must not alter the normal E2E application's settings,
 * revision or immutable history. A separate database AND .next cache isolate the
 * entire HTTP app, not only a test-side DB connection. Teardown drops only the
 * guarded test-owned database; immutable-history triggers are never disabled. */
export const test = base.extend<
  Record<never, never>,
  {
    legalApp: LegalApp;
    legalSettingsUnavailable: boolean;
    appScenario:
      | "shared"
      | "settings-fault"
      | "gallery"
      | "catalog"
      | "cart-usd"
      | "cart-mxn"
      | "facts"
      | "configured-facts"
      | "draft-facts"
      | "mxn-facts"
      | "unsupported-facts"
      | "checkout"
      | "checkout-retry"
      | "media"
      | "consent"
      | "locales"
      | "profile-drift"
      | "release-smoke"
      | "contract-smoke";
  }
>({
  // Playwright groups files with identical worker options. A suite that
  // needs a pristine database must not inherit other files' seeded rows.
  appScenario: ["shared", { scope: "worker", option: true }],
  legalSettingsUnavailable: [false, { scope: "worker", option: true }],
  legalApp: [
    async ({ browserName, legalSettingsUnavailable, appScenario }, use) => {
      const root = process.cwd();
      const fixture = await createDisposableDatabase();
      const directory = path.join(
        root,
        ".cache",
        `legal-app-${appScenario}-${browserName}-${randomUUID()}`,
      );
      const shared = postgres(migrationDatabaseUrl(), { max: 1, onnotice: () => {} });
      let server: ChildProcess | undefined;
      const sharedState = async () =>
        JSON.stringify(
          await shared`select
      (select jsonb_agg(to_jsonb(s)) from legal_settings s) as settings,
      (select jsonb_agg(to_jsonb(d) order by d.id) from legal_documents d) as documents,
      (select count(*) from legal_document_versions) as versions,
      (select count(*) from admin_audit_log where action like 'legal.%') as audits`,
        );
      let before: string | undefined;
      try {
        before = await sharedState();
        await fixture.migrateThrough();
        const captureCheckout = [
          "checkout",
          "checkout-retry",
          "locales",
          "cart-usd",
          "cart-mxn",
        ].includes(appScenario);
        const conektaOnly = appScenario === "mxn-facts" || appScenario === "unsupported-facts";
        const reviewedStore =
          (appScenario === "configured-facts" || conektaOnly) && !legalSettingsUnavailable;
        if (captureCheckout || reviewedStore || appScenario === "draft-facts") {
          const currency =
            appScenario === "cart-mxn" || appScenario === "mxn-facts" ? "MXN" : "USD";
          await fixture.configureCheckout(
            currency,
            appScenario === "mxn-facts"
              ? { standardInCents: 875, freeThresholdInCents: 13457 }
              : undefined,
          );
        }
        await seedLegalDefaults(fixture.connection);
        if (reviewedStore) await fixture.publishReviewedStorefront();
        if (legalSettingsUnavailable) {
          // Cold-start failure after MX was configured, only inside this test DB.
          await fixture.client`update legal_settings set jurisdiction_packs = '["mx"]'::jsonb`;
          await fixture.client`alter table legal_settings rename to unavailable_settings_fixture`;
        }
        fs.mkdirSync(directory, { recursive: true });
        // Separate build copy avoids sharing Next's persistent legal cache with
        // the normal app on port 3000. Dependencies/public/source are read-only links.
        const build = path.join(root, ".next");
        fs.cpSync(build, path.join(directory, ".next"), {
          recursive: true,
          filter: (source) => !path.relative(build, source).split(path.sep).includes("cache"),
        });
        for (const name of [
          "node_modules",
          "public",
          "src",
          "messages",
          "package.json",
          "next.config.ts",
          "tsconfig.json",
        ]) {
          if (fs.existsSync(path.join(root, name)))
            fs.symlinkSync(path.join(root, name), path.join(directory, name));
        }
        const port = await freePort();
        const url = `http://localhost:${port}`;
        const smoke = appScenario === "release-smoke" || appScenario === "contract-smoke";
        const buildProfile = readLocaleProfile(
          process.env.NEXT_PUBLIC_STOREFRONT_LOCALES,
          process.env.NEXT_PUBLIC_LOCALE_PREFIX,
        );
        const bilingualBuild = buildProfile.locales.length > 1;
        server = spawn(
          process.execPath,
          [
            ...(captureCheckout
              ? ["--require", path.join(root, "tests/helpers/capture-checkout.cjs")]
              : []),
            ...(appScenario === "settings-fault"
              ? ["--require", path.join(root, "tests/helpers/reject-settings-invalidation.cjs")]
              : []),
            path.join(root, "node_modules/next/dist/bin/next"),
            "start",
            directory,
            "--hostname",
            "0.0.0.0",
            "--port",
            String(port),
          ],
          {
            cwd: directory,
            env: {
              ...process.env,
              // Local checkout journeys must never inherit an external payment account.
              TEST_PENDING_ONCE: appScenario === "checkout-retry" ? "true" : "false",
              STRIPE_SECRET_KEY: captureCheckout
                ? "local-session-only"
                : appScenario === "configured-facts" || appScenario === "draft-facts"
                  ? "render-fixture-only"
                  : "",
              CONEKTA_PRIVATE_KEY: conektaOnly ? "render-fixture-only" : "",
              // A consent journey may send notifications, but never to a live provider.
              ...(appScenario === "consent" || appScenario === "locales"
                ? {
                    RESEND_API_KEY: "",
                    EMAIL_PROVIDER: "mailpit",
                    MAILPIT_URL: "http://127.0.0.1:8026",
                    CONTACT_EMAIL: "support@commerce.test",
                    // Capture signed welcome links on this disposable server only.
                    EMAIL_ALLOW_MAILPIT_IN_PRODUCTION: "true",
                    UNSUBSCRIBE_SECRET: randomUUID(),
                  }
                : {}),
              ...(appScenario === "locales" ? { SESSION_TOKEN_LEGACY_ACCEPT: "false" } : {}),
              DATABASE_URL: fixture.url,
              DATABASE_URL_UNPOOLED: fixture.url,
              APP_URL: smoke ? SMOKE_ORIGIN : url,
              NEXT_PUBLIC_APP_URL: smoke ? SMOKE_ORIGIN : url,
              // A rollback can start a single-language build under the new bilingual
              // environment or vice versa. Reproduce both, not just a locale swap.
              ...(appScenario === "profile-drift"
                ? {
                    NEXT_PUBLIC_STOREFRONT_LOCALES: bilingualBuild ? "es-MX" : "en,es-MX",
                    NEXT_PUBLIC_LOCALE_PREFIX: bilingualBuild ? "never" : "always",
                  }
                : {}),
              ...(smoke
                ? {
                    MAINTENANCE_MODE: String(appScenario === "contract-smoke"),
                    // Deliberately disagree with the build: neither the release
                    // header nor public route behavior can follow runtime settings.
                    NEXT_PUBLIC_STOREFRONT_LOCALES:
                      buildProfile.defaultLocale === "en" ? "es-MX" : "en",
                    NEXT_PUBLIC_LOCALE_PREFIX: "always",
                  }
                : {}),
            },
            stdio: ["ignore", "pipe", "pipe"],
          },
        );
        let log = "";
        server.stdout?.on("data", (chunk) => {
          log = (log + String(chunk)).slice(-16000);
        });
        server.stderr?.on("data", (chunk) => {
          log = (log + String(chunk)).slice(-16000);
        });
        let ready = false;
        const deadline = Date.now() + 60000;
        while (Date.now() < deadline) {
          if (server.exitCode !== null || server.signalCode !== null) break;
          try {
            if ((await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(1000) })).ok) {
              ready = true;
              break;
            }
          } catch {
            /* startup only, bounded by the deadline */
          }
          await delay(100);
        }
        if (!ready) throw new Error(`Isolated legal app failed to start: ${log}`);
        await use({
          url,
          database: fixture.connection,
          serverLogged: (text) => log.includes(text),
        });
      } finally {
        if (server) await stop(server);
        await fixture.close();
        fs.rmSync(directory, { recursive: true, force: true });
        const unchanged = before === undefined || before === (await sharedState());
        await shared.end({ timeout: 2 });
        if (!unchanged)
          throw new Error("Owner E2E changed shared legal settings/content/history/audit");
      }
    },
    { scope: "worker", timeout: 90000 },
  ],
  baseURL: async ({ legalApp }, provide) => provide(legalApp.url),
});
export { expect };

/** Follow the app's actual serialized return URL in capture-checkout.cjs.
 * This is a local navigation check, NOT evidence of a provider or settlement. */
export async function submitAndReturn(
  page: Page,
  submit: Locator,
  prefix: string,
  beforeReturn?: () => Promise<void>,
) {
  const origin = new URL(page.url()).origin;
  const hosted = "https://checkout.example.test/**";
  await page.route(
    hosted,
    async (route) => {
      const { pathname, search } = new URL(route.request().url());
      await beforeReturn?.();
      await route.fulfill({ status: 303, headers: { location: `${origin}${pathname}${search}` } });
    },
    { times: 1 },
  );
  const [handoff] = await Promise.all([page.waitForRequest(hosted), submit.click()]);
  const { pathname, search } = new URL(handoff.url());
  expect(pathname.startsWith(`${prefix}/orders/ORD-`)).toBe(true);
  expect(search).toBe("?placed=1");
  await page.waitForURL(`${origin}${pathname}${search}`);
  await expect(page.locator("main")).toContainText(pathname.split("/").at(-1)!);
  await expect(page.getByTestId("payment-notice")).toHaveCount(0);
}
