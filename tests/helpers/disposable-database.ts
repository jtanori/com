import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import * as schema from "../../src/infrastructure/db/schema";
import { migrationDatabaseUrl } from "../../src/infrastructure/db/urls";

/** Test-owned LOCAL database, with real migrations/triggers/journal. The caller
 * explicitly requests this fixture; cleanup can drop only the generated DB,
 * never the configured database or any shared application's schema/history. */
export async function createDisposableDatabase() {
  const base = new URL(migrationDatabaseUrl());
  if (
    process.env.NODE_ENV === "production" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)
  ) {
    throw new Error("Disposable fixtures require a local development PostgreSQL instance");
  }
  const name = `iss126_test_${randomUUID().replaceAll("-", "")}`;
  const admin = postgres(base.toString(), { max: 1, onnotice: () => {} });
  try {
    await admin.unsafe(`create database "${name}"`);
  } catch (error) {
    await admin.end({ timeout: 2 });
    throw error;
  }
  base.pathname = `/${name}`;
  base.searchParams.delete("search_path");
  const url = base.toString();
  const client = postgres(url, { max: 4, prepare: false, onnotice: () => {} });
  const connection = drizzle(client, { schema });
  return {
    url,
    client,
    connection,
    /** Stops after the given journal index, or after the entry whose tag
     * matches, so a test can pin "the schema as of this migration" without
     * hard-coding an index that shifts when migrations are inserted earlier. */
    async migrateThrough(through: number | string = Number.POSITIVE_INFINITY) {
      const folder = fs.mkdtempSync(path.join(os.tmpdir(), "iss126-migrations-"));
      try {
        const journal = JSON.parse(fs.readFileSync("drizzle/meta/_journal.json", "utf8")) as {
          entries: { idx: number; tag: string }[];
        };
        let lastIndex: number = typeof through === "number" ? through : Number.POSITIVE_INFINITY;
        if (typeof through === "string") {
          const match = journal.entries.find((entry) => entry.tag === through);
          // Fail loudly: silently migrating everything would let a test that
          // pins an earlier schema run against a later one and pass vacuously.
          if (!match) throw new Error(`Unknown migration tag: ${through}`);
          lastIndex = match.idx;
        }
        journal.entries = journal.entries.filter((entry) => entry.idx <= lastIndex);
        fs.mkdirSync(path.join(folder, "meta"));
        fs.writeFileSync(path.join(folder, "meta/_journal.json"), JSON.stringify(journal));
        for (const entry of journal.entries) {
          fs.copyFileSync(`drizzle/${entry.tag}.sql`, path.join(folder, `${entry.tag}.sql`));
        }
        await migrate(connection, { migrationsFolder: folder });
      } finally {
        fs.rmSync(folder, { recursive: true, force: true });
      }
    },
    /** Only for suites exercising prices on this disposable, migrated store.
     * A real fresh store starts in MXN without a reviewed MXN shipping policy. */
    async configureCheckout(
      currency: "USD" | "MXN",
      policy = { freeThresholdInCents: 10_000, standardInCents: 500 },
    ) {
      const profile = schema.storeCurrencySettings;
      const rows = await connection
        .update(profile)
        .set({ currency, shippingPolicies: { [currency]: policy } })
        .where(eq(profile.id, 1))
        .returning({ id: profile.id });
      if (rows.length !== 1) throw new Error("Missing disposable store currency profile");
    },
    // The real owner publication path requires react-server conditions. The
    // child also verifies the loopback URL and the generated database name.
    async publishReviewedStorefront() {
      await promisify(execFile)(
        process.execPath,
        [
          "--conditions=react-server",
          "--import",
          "tsx",
          "tests/helpers/seed-reviewed-storefront.ts",
        ],
        {
          // Leave room for the 60s server deadline and fixture teardown
          // inside the 90s worker budget, even if a query never returns.
          timeout: 15_000,
          killSignal: "SIGKILL",
          env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url },
        },
      );
    },
    async close() {
      await client.end({ timeout: 2 });
      if (!/^iss126_test_[a-f0-9]{32}$/.test(name)) throw new Error("Invalid test-owned database");
      try {
        await admin.unsafe(`drop database "${name}" with (force)`);
      } finally {
        await admin.end({ timeout: 2 });
      }
    },
  };
}
