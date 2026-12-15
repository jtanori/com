import { randomBytes, randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import type { Page } from "@playwright/test";
import { test, expect } from "../helpers/legal-app";
import { adminAuditLog, appSettings, sessions, users } from "../../src/infrastructure/db/schema";
import { CONFIGURATION_KEY } from "../../src/modules/settings/registry";
import { waitForStreamedContent } from "./helpers/streaming";

// This fixture owns a separate migrated database and production Next cache. The
// two reversible faults below must never run against the shared E2E database.
const path = "/admin/settings/configuration";
const budget = "llm.dailyTokenBudget";
const perOrder = "llm.maxTokensPerOrder";
const initial = { [budget]: 1267, unrelated: { keep: true } };
const input = (page: Page, key: string) => page.locator(`input[name="${key}"]`);

async function open(page: Page, locale = "en") {
  await page.goto(`/${locale}${path}`);
  await waitForStreamedContent(page);
}

async function save(page: Page) {
  const response = page.waitForResponse(
    (res) => res.request().method() === "POST" && new URL(res.url()).pathname.endsWith(path),
  );
  await page.getByTestId("settings-save").click();
  return (await response).request();
}

test.beforeEach(async ({ page, legalApp }) => {
  const db = legalApp.database;
  const [admin] = await db
    .insert(users)
    .values({ email: `settings-${randomUUID()}@example.test`, role: "admin" })
    .returning();
  const token = randomBytes(32).toString("hex");
  await db.insert(sessions).values({
    userId: admin!.id,
    token,
    expiresAt: new Date(Date.now() + 600000),
  });
  await page
    .context()
    .addCookies([{ name: "commerce_session_user", value: token, url: legalApp.url }]);
  await db
    .insert(appSettings)
    .values({ key: CONFIGURATION_KEY, value: initial })
    .onConflictDoUpdate({ target: appSettings.key, set: { value: initial } });
});

test("two tabs submit only intentional edits and keep both changes on the same tier", async ({
  page,
  legalApp,
}) => {
  const other = await page.context().newPage();
  await open(page);
  await open(other, "es-MX");
  await expect(input(other, budget)).toHaveValue("1267");
  await input(page, budget).fill("2157");
  const request = await save(page);
  await expect(page.getByTestId("settings-saved")).toBeVisible();
  await input(other, perOrder).fill("1048");
  const toggle = other.getByTestId("setting-toggle-module.generatedDeliverables");
  const original = await toggle.inputValue();
  await toggle.selectOption(original === "true" ? "false" : "true");
  await toggle.selectOption(original);
  const second = await save(other);
  await expect(other.getByTestId("settings-saved")).toBeVisible();

  const [row] = await legalApp.database
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, CONFIGURATION_KEY));
  expect(row!.value).toEqual({ ...initial, [budget]: 2157, [perOrder]: 1048 });
  expect(request.postData()).toContain(budget);
  expect(request.postData()).not.toContain(perOrder);
  expect(second.postData()).toContain(perOrder);
  expect(second.postData()).not.toContain(budget);
  expect(second.postData()).not.toContain("module.generatedDeliverables");
  await expect(input(other, budget)).toHaveValue("2157");
});

test("a stale edit cannot overwrite another tab; reload before explicitly restoring defaults", async ({
  page,
  legalApp,
}) => {
  const other = await page.context().newPage();
  await open(page);
  await open(other, "es-MX");
  await input(page, budget).fill("3391");
  await save(page);
  await expect(page.getByTestId("settings-saved")).toBeVisible();
  await input(other, budget).fill("4223");
  await input(other, perOrder).fill("2222");
  await save(other);
  await expect(other.getByTestId("settings-conflict")).toContainText("No se guardó ningún cambio");
  await expect(input(other, budget)).toHaveAttribute("aria-invalid", "true");
  await expect(input(other, budget)).toHaveValue("4223");
  const read = async () =>
    (
      await legalApp.database
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, CONFIGURATION_KEY))
    )[0]!.value;
  expect(await read()).toEqual({ ...initial, [budget]: 3391 });
  await other.getByTestId("settings-reload").click();
  await expect(input(other, budget)).toHaveValue("3391");
  await other.getByTestId(`setting-reset-${budget}`).check();
  await expect(input(other, budget)).toBeDisabled();
  const preview = await input(other, budget).inputValue();
  await save(other);
  await expect(other.getByTestId("settings-saved")).toBeVisible();
  await expect(other.getByTestId(`setting-row-${budget}`)).toHaveAttribute(
    "data-source",
    /env|fallback/,
  );
  await expect(input(other, budget)).toHaveValue(preview);
  expect(await read()).toEqual({ unrelated: initial.unrelated });
});

test("a failed editor read never turns defaults into an editable baseline", async ({
  page,
  legalApp,
}) => {
  const db = legalApp.database;
  await open(page);
  await expect(input(page, budget)).toHaveValue("1267");
  await db.execute(sql`alter table app_settings rename to unavailable_settings`);
  try {
    await open(page);
    const failure = page.locator('[data-slot="admin-state"][data-state="error"]');
    await expect(failure.getByRole("alert")).toContainText("Settings could not be loaded");
    await expect(page.getByTestId("settings-form")).toHaveCount(0);
    await expect(failure).not.toContainText("app_settings");
  } finally {
    await db.execute(sql`alter table unavailable_settings rename to app_settings`);
  }
  await page.getByRole("link", { name: "Try again" }).click();
  await expect(input(page, budget)).toHaveValue("1267");
});

test("an audit failure rolls back the value, preserves the draft and permits one retry", async ({
  page,
  legalApp,
}) => {
  const db = legalApp.database;
  await open(page);
  await input(page, budget).fill("6189");
  await db.execute(sql`alter table admin_audit_log rename to unavailable_audit`);
  try {
    await save(page);
    await expect(page.getByTestId("settings-error")).toContainText("could not be saved");
    await expect(page.getByTestId("settings-saved")).toHaveCount(0);
    await expect(input(page, budget)).toHaveValue("6189");
    const [row] = await db.select().from(appSettings).where(eq(appSettings.key, CONFIGURATION_KEY));
    expect(row!.value).toEqual(initial);
  } finally {
    await db.execute(sql`alter table unavailable_audit rename to admin_audit_log`);
  }
  await save(page);
  await expect(page.getByTestId("settings-saved")).toBeVisible();
  const rows = await db.select().from(adminAuditLog).where(eq(adminAuditLog.entityId, budget));
  expect(rows.filter((row) => row.after?.value === 6189)).toHaveLength(1);
});

test("a session lost after load cannot save the draft", async ({ page, legalApp }) => {
  await open(page);
  await input(page, budget).fill("9113");
  await page.context().clearCookies();
  await save(page);
  await expect(page.getByTestId("settings-error")).toContainText("no longer have permission");
  const [row] = await legalApp.database
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, CONFIGURATION_KEY));
  expect(row!.value).toEqual(initial);
});

const cacheFault = test.extend({ appScenario: "settings-fault" });

cacheFault(
  "a deferred cache failure after commit allows only an authorized refresh",
  async ({ page, legalApp }) => {
    await open(page);
    const posts: { status: number; payload: string | null }[] = [];
    page.on("response", (res) => {
      if (res.request().method() === "POST" && new URL(res.url()).pathname.endsWith(path)) {
        posts.push({ status: res.status(), payload: res.request().postData() });
      }
    });
    await input(page, budget).fill("3869");
    await save(page);
    const notice = page.getByTestId("settings-refresh-pending");
    const retry = page.getByTestId("settings-retry-refresh");
    await expect(notice).toContainText("Settings were saved");
    await expect(page.getByTestId("settings-save")).toHaveCount(0);
    expect(legalApp.serverLogged("deferred-settings-outage-1")).toBe(true);
    expect(posts.map((post) => post.status)).toEqual([200, 500]);
    const [stored] = await legalApp.database
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, CONFIGURATION_KEY));
    expect(stored!.value).toEqual({ ...initial, [budget]: 3869 });

    await retry.click();
    await expect(notice).toContainText("The refresh failed again");
    expect(legalApp.serverLogged("deferred-settings-outage-2")).toBe(true);
    await expect(notice).not.toContainText("Test-only");
    await retry.click();
    await expect(page.getByTestId("settings-saved")).toContainText("Settings refreshed");
    await expect(input(page, budget)).toHaveValue("3869");
    expect(posts.map((post) => post.status)).toEqual([200, 500, 500, 200]);
    expect(posts[0]!.payload).toContain(budget);
    for (const post of posts.slice(1)) expect(post.payload).not.toContain(budget);
    const rows = await legalApp.database
      .select()
      .from(adminAuditLog)
      .where(eq(adminAuditLog.entityId, budget));
    expect(rows.filter((row) => row.after?.value === 3869)).toHaveLength(1);
  },
);

test("a lost write acknowledgement asks the operator to reload instead of claiming success or rollback", async ({
  page,
  legalApp,
}) => {
  await open(page, "es-MX");
  await input(page, budget).fill("5106");
  await page.route(
    page.url(),
    async (route) => {
      const response = await route.fetch();
      expect(response.ok()).toBe(true);
      await route.abort("failed");
    },
    { times: 1 },
  );
  await page.getByTestId("settings-save").click();
  await expect(page.getByTestId("settings-unconfirmed")).toContainText("No pudimos confirmar");
  await expect(page.getByTestId("settings-save")).toHaveCount(0);
  await expect(input(page, budget)).toHaveValue("5106");
  await page.getByTestId("settings-reload").click();
  await expect(input(page, budget)).toHaveValue("5106");
  const rows = await legalApp.database
    .select()
    .from(adminAuditLog)
    .where(eq(adminAuditLog.entityId, budget));
  expect(rows.filter((row) => row.after?.value === 5106)).toHaveLength(1);
});
