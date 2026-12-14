import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  prepareFixtures,
  snapshotCase,
  checkStage,
} from "../../scripts/payments/acceptance-fixtures";
import { createDisposableDatabase } from "../helpers/disposable-database";
// A separate process is needed for application DB binding: the repository's
// global DB client intentionally reuses the configured test database. Instead,
// validate isolated seed/read safety here; execute checkout through the same
// schema on an application-bound connection in the subprocess below.
import { execFileSync } from "node:child_process";

for (const currency of ["USD", "MXN"] as const) {
  describe(`acceptance ${currency} fixture preparation on real PostgreSQL`, () => {
    let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
    let manifest: Awaited<ReturnType<typeof prepareFixtures>>;
    beforeAll(async () => {
      fixture = await createDisposableDatabase();
      await fixture.migrateThrough();
      manifest = await prepareFixtures(fixture.connection, currency);
    }, 60000);
    afterAll(async () => {
      await fixture?.close();
    });
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    });
    it("creates the complete isolated matrix and refuses destructive reseeding", async () => {
      expect(manifest.cases).toHaveLength(currency === "USD" ? 4 : 8);
      await expect(prepareFixtures(fixture.connection, currency)).rejects.toThrow(
        "database is not empty",
      );
      const snapshot = await snapshotCase(fixture.connection, manifest, manifest.cases[0]!.label);
      expect(snapshot.order).toBeNull();
      expect(snapshot.cartLineCount).toBe(2);
      expect(snapshot.totalsMatch).toBe(false);
      expect(checkStage(snapshot, "paid")).toBe(false);
      expect(
        snapshot.stock.every((s) => s.total === 20 && s.available === 20 && s.reserved === 0),
      ).toBe(true);
      expect(JSON.stringify(snapshot)).not.toContain(manifest.cases[0]!.cartId);
    });
    it("exercises every seeded case through real checkout, persistence, signed settlement and replay", () => {
      // Runs a test worker, not the operator CLI. No remote HTTP: worker stubs
      // native fetch and labels its evidence as synthetic. No production data.
      execFileSync(
        process.execPath,
        [
          "--conditions=react-server",
          "--import",
          "tsx",
          "tests/helpers/payment-acceptance-worker.ts",
        ],
        {
          env: {
            ...process.env,
            DATABASE_URL: fixture.url,
            PAYMENT_FIXTURE_MANIFEST: JSON.stringify(manifest),
          },
          stdio: "pipe",
          timeout: 60000,
        },
      );
    }, 65000);
  });
}
