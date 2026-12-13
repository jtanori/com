import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isFreshEmptyDatabaseUrl } from "@/infrastructure/db/fresh-database";
import { runPreflight } from "../../scripts/deploy/preflight";
import { createDisposableDatabase } from "../helpers/disposable-database";

let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;

beforeAll(async () => {
  fixture = await createDisposableDatabase();
});

afterAll(async () => {
  await fixture?.close();
});

describe("fresh-database detection (release bootstrap)", () => {
  it("accepts a pending contract migration in preflight only before the first migration", async () => {
    const result = await runPreflight(process.cwd(), {
      env: {
        DATABASE_URL: "postgres://fixture@production.invalid/fixture",
        DATABASE_URL_UNPOOLED: fixture.url,
        NEXT_PUBLIC_APP_URL: "https://store.test",
        APP_URL: "https://store.test",
        CRON_SECRET: randomUUID(),
        S3_ACCESS_KEY_ID: randomUUID(),
        S3_SECRET_ACCESS_KEY: randomUUID(),
        S3_ENDPOINT: "https://storage.test",
        EMAIL_PROVIDER: "resend",
        RESEND_API_KEY: "re_fixture_key",
        EMAIL_FROM: "Store <orders@store.test>",
        CONTACT_EMAIL: "support@store.test",
        UNSUBSCRIBE_SECRET: "fixture-unsubscribe-secret-value",
        SMTP_HOST: "smtp.test",
      },
    });
    const check = result.checks.find((entry) => entry.name === "pending-contract");
    expect(check).toMatchObject({ status: "pass" });
    expect(check?.detail).toContain("fresh empty database");
  }, 60_000);

  it("defaults a pristine install with only the governance bootstrap row to MXN", async () => {
    const fresh = await createDisposableDatabase();
    try {
      await fresh.migrateThrough("0023_store_currency_profile");
      const [profile] = await fresh.client`
        select currency from store_currency_settings where id = 1
      `;
      const [governance] = await fresh.client`
        select value from app_settings where key = 'owner_governance'
      `;

      expect(governance?.value).toEqual({});
      expect(profile?.currency).toBe("MXN");
    } finally {
      await fresh.close();
    }
  }, 60_000);

  it("leaves a database with pre-existing settings unconfigured for owner reconciliation", async () => {
    const legacy = await createDisposableDatabase();
    try {
      await legacy.migrateThrough("0021_booking_valid_time_range");
      await legacy.client`
        insert into app_settings (key, value) values ('legacy_setting', '{}'::jsonb)
      `;
      await legacy.migrateThrough("0023_store_currency_profile");
      const [profile] = await legacy.client`
        select currency from store_currency_settings where id = 1
      `;

      expect(profile?.currency).toBeNull();
    } finally {
      await legacy.close();
    }
  }, 60_000);

  it("recognizes a database with no journal and no public relations", async () => {
    expect(await isFreshEmptyDatabaseUrl(fixture.url)).toBe(true);
  });

  it("does not treat a public table without a journal as fresh", async () => {
    await fixture.client`create table public_fixture (id integer)`;
    try {
      expect(await isFreshEmptyDatabaseUrl(fixture.url)).toBe(false);
    } finally {
      await fixture.client`drop table public_fixture`;
    }
  });

  it("does not treat an applied journal as fresh", async () => {
    await fixture.migrateThrough(1);
    expect(await isFreshEmptyDatabaseUrl(fixture.url)).toBe(false);
  });
});
