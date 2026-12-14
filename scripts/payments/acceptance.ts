import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../../src/infrastructure/db/schema";
import {
  acceptanceTarget,
  checkStage,
  Currency,
  prepareFixtures,
  snapshotCase,
  validateManifest,
} from "./acceptance-fixtures";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      currency: { type: "string" },
      out: { type: "string" },
      manifest: { type: "string" },
      case: { type: "string" },
      stage: { type: "string" },
      "confirm-disposable": { type: "boolean" },
    },
  });
  const command = positionals[0];
  if (positionals.length !== 1 || !["prepare", "snapshot"].includes(command ?? "")) {
    throw new Error(
      "Usage: npx tsx scripts/payments/acceptance.ts prepare --currency USD|MXN --out .cache/payment-acceptance/USD --confirm-disposable OR snapshot --manifest <path> --case <label> --stage session|paid --confirm-disposable",
    );
  }
  if (!values["confirm-disposable"])
    throw new Error("Check database ownership, then pass --confirm-disposable.");
  const manifest =
    command === "snapshot"
      ? validateManifest(JSON.parse(await readFile(values.manifest ?? "", "utf8")))
      : null;
  const currency = Currency.parse(manifest?.currency ?? values.currency);
  const url = acceptanceTarget(
    { ...process.env, PAYMENT_ACCEPTANCE_CONFIRM: "disposable-local-test-database" },
    currency,
  );
  if (
    command === "snapshot" &&
    (!values.case || !["session", "paid"].includes(values.stage ?? ""))
  ) {
    throw new Error("snapshot requires --case and --stage session|paid.");
  }
  let out: string | undefined;
  if (command === "prepare") {
    if (!values.out)
      throw new Error("prepare requires a NEW --out directory under .cache/payment-acceptance/.");
    const root = path.resolve(".cache/payment-acceptance");
    out = path.resolve(values.out);
    if (!out.startsWith(`${root}${path.sep}`))
      throw new Error(
        "Output must be below .cache/payment-acceptance/ (local-only possession credentials).",
      );
    await mkdir(root, { recursive: true, mode: 0o700 });
    // Exclusive directory: never overwrite an earlier manifest or run.
    await mkdir(out, { mode: 0o700 });
  }
  const connection = postgres(url, { max: 1, connect_timeout: 5, onnotice: () => {} });
  try {
    const [identity] = await connection`select current_database() as name`;
    if (identity?.name !== `commerce_payment_acceptance_${currency.toLowerCase()}`)
      throw new Error(
        "Connected database identity does not match the dedicated acceptance target.",
      );
    const db = drizzle(connection, { schema });
    if (command === "prepare") {
      const prepared = await prepareFixtures(db, currency);
      await writeFile(path.join(out!, "manifest.json"), JSON.stringify(prepared, null, 2) + "\n", {
        flag: "wx",
        mode: 0o600,
      });
      for (const entry of prepared.cases) {
        const request = {
          guestEmail: "payment-acceptance@example.test",
          locale: "en",
          paymentProvider: entry.provider,
          acceptTerms: true,
          acceptPrivacy: true,
          shippingAddress: {
            fullName: "Synthetic Payment Fixture",
            line1: "1 Test Street",
            city: "Test City",
            state: "Sonora",
            postalCode: "83550",
            country: "MX",
          },
        };
        await writeFile(
          path.join(out!, `${entry.label}.request.json`),
          JSON.stringify(request, null, 2) + "\n",
          { flag: "wx", mode: 0o600 },
        );
      }
      console.log(
        `Prepared ${prepared.cases.length} ${currency} cases. Local-only manifest: ${path.join(out!, "manifest.json")}`,
      );
      console.log(
        "No provider calls or payments were made. Follow docs/guides/PAYMENT-SANDBOX-ACCEPTANCE.md.",
      );
    } else {
      const snapshot = await snapshotCase(db, manifest!, values.case!);
      const localChecksPassed = checkStage(snapshot, values.stage as "session" | "paid");
      console.log(
        JSON.stringify(
          {
            ...snapshot,
            stage: values.stage,
            localChecksPassed,
            providerAcceptance: "requires independent test-dashboard and webhook evidence",
          },
          null,
          2,
        ),
      );
      if (!localChecksPassed) process.exitCode = 1;
    }
  } finally {
    await connection.end({ timeout: 5 });
  }
}
main().catch(() => {
  // Database/driver errors can contain URLs, query parameters or fixture IDs.
  // Do not forward arbitrary exception text into shareable terminal evidence.
  console.error(
    "Acceptance command failed. Check arguments, local DB ownership/name, migration state, fresh-database requirement and runbook. No raw exception was printed; do not rerun prepare against a populated database.",
  );
  process.exitCode = 1;
});
