#!/usr/bin/env npx tsx
/**
 * Out-of-band executor for due account deletions.
 *
 * The normal path is the `/api/jobs/process` sweep. During a rollback that must
 * keep the shared trigger paused (see `docs/guides/BACKGROUND-JOBS.md`), run
 * this script instead so 30-day deletions are not delayed:
 *
 *   npx tsx scripts/privacy-deletions.ts --enforce
 *   npx tsx scripts/privacy-deletions.ts --enforce --limit 5
 *
 * Prints counts only, never request ids, emails, or row contents.
 */
import { executeDueAccountDeletions } from "../src/modules/privacy/deletion";

function numericArg(name: string): number | undefined {
  const index = process.argv.indexOf(name);
  if (index < 0) return undefined;
  const value = Number(process.argv[index + 1]);
  return Number.isInteger(value) && value > 0 ? value : undefined;
}

async function main(): Promise<void> {
  if (!process.argv.includes("--enforce")) {
    console.error("[deletions] refusing to run without --enforce");
    process.exitCode = 1;
    return;
  }

  const results = await executeDueAccountDeletions({ limit: numericArg("--limit") });
  const counts: Record<string, number> = {};
  for (const result of results) {
    counts[result.status] = (counts[result.status] ?? 0) + 1;
  }
  console.log(`[deletions] processed=${results.length} ${JSON.stringify(counts)}`);
  if (results.some((result) => result.status === "failed")) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  // The error message is a status, not row data; keep the log terse.
  console.error(
    "[deletions] execution error:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
});
