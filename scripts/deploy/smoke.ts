#!/usr/bin/env npx tsx
/**
 * Post-deploy smoke (ISS-128 §G). Read-only: it never creates orders, users,
 * bookings, or contact messages. Secrets, cookies, and tokens are never printed.
 */
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { postgresJsConnectionString } from "../../src/infrastructure/db/urls";
import type { LocaleProfile } from "../../src/i18n/profile";
import { readMigrationPlan, type MigrationPlan } from "../migrations/plan";
import { readState, releaseDir, updateState, type SmokeCheckResult } from "./state";
import {
  configuredStorefrontProfile,
  profileKey,
  targetStorefrontProfile,
} from "./storefront-profile";
import {
  compiledProfileMatches,
  probeStorefront,
  responseUsesConfiguredHost,
  storefrontOrigin,
} from "./storefront-smoke";
import { createVercelApiClient, verifySmokeDeploymentTarget } from "./vercel";

/** Workflow guard paired with the deployment-tool version marker. */
export const ISS_269_SMOKE_VERIFICATION_VERSION = 1;
export const GH_275_STOREFRONT_SMOKE_VERSION = 2;

/** The only contract this repository defers to the app-first contract workflow. */
export const DEFERRED_BOOKING_CONTRACT = "0021_booking_valid_time_range";

export type SmokeMode = "strict" | "deferred-contract" | "contract";

/**
 * Contract smoke runs in maintenance mode and remains strict about the applied
 * journal; `--deferred-contract` is the narrow app-first mode that expects the
 * booking contract to be the one pending entry. Combining them is a mistake,
 * not a broader exemption.
 */
export function resolveSmokeMode(argv: readonly string[]): SmokeMode {
  const contract = argv.includes("--contract");
  const deferred = argv.includes("--deferred-contract");
  if (contract && deferred) {
    throw new Error("--contract and --deferred-contract are mutually exclusive");
  }
  if (contract) return "contract";
  if (deferred) return "deferred-contract";
  return "strict";
}

/**
 * Pure migration-count expectation. Normal and contract smoke require every
 * journaled migration; deferred smoke requires exactly booking 0021 to be the
 * sole pending contract, one applied count behind the tag journal.
 */
export function evaluateSmokeMigrationCount(
  plan: Pick<MigrationPlan, "applied" | "journalCount" | "pending" | "expand" | "contract">,
  mode: SmokeMode,
): { ok: boolean; detail: string } {
  const summary = `${plan.applied}/${plan.journalCount} applied`;
  if (mode !== "deferred-contract") {
    const fullyApplied = plan.applied === plan.journalCount && plan.pending.length === 0;
    return {
      ok: fullyApplied,
      detail: fullyApplied
        ? summary
        : `${summary}; pending: ${plan.pending.join(", ") || "(none)"}`,
    };
  }

  const exactlyBookingPending =
    plan.applied === plan.journalCount - 1 &&
    plan.pending.length === 1 &&
    plan.pending[0] === DEFERRED_BOOKING_CONTRACT &&
    plan.contract.length === 1 &&
    plan.contract[0] === DEFERRED_BOOKING_CONTRACT &&
    plan.expand.length === 0;

  return {
    ok: exactlyBookingPending,
    detail: exactlyBookingPending
      ? `${summary} (deferred contract: ${DEFERRED_BOOKING_CONTRACT})`
      : `${summary}; deferred contract requires ${DEFERRED_BOOKING_CONTRACT} as the sole pending migration; pending: ${
          plan.pending.join(", ") || "(none)"
        }`,
  };
}

export {
  findLocalhostLeak,
  LEGAL_SMOKE_PATHS,
  responseUsesConfiguredHost,
  redirectLocationUsesConfiguredHost,
} from "./storefront-smoke";

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(15_000) });
}

function check(name: string, ok: boolean, detail: string): SmokeCheckResult {
  return { name, ok, detail };
}

export async function main(): Promise<void> {
  const tag = argValue("--tag") ?? process.env.RELEASE_TAG;
  const sha = argValue("--sha") ?? process.env.RELEASE_SHA ?? process.env.GITHUB_SHA ?? "unknown";
  const mode = resolveSmokeMode(process.argv);
  // Contract migrations run while MAINTENANCE_MODE is active, so storefront
  // pages are expected to answer 503 rather than 200.
  const contractMode = mode === "contract";
  const base = (
    argValue("--base-url") ??
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    ""
  ).replace(/\/+$/, "");

  if (!tag || !base) {
    console.error("[release:smoke] --tag and --base-url (or APP_URL) are required");
    process.exit(1);
  }

  const baseUrl = storefrontOrigin(base);
  const baseHost = new URL(baseUrl).host;
  const configuredHosts = (argValue("--allowed-hosts") ?? baseHost)
    .split(",")
    .map((host) => {
      try {
        return new URL(host.includes("://") ? host : `https://${host}`).host.toLowerCase();
      } catch {
        return "";
      }
    })
    .filter(Boolean);
  const allowedHosts = new Set(configuredHosts);
  if (!allowedHosts.has(baseHost)) {
    throw new Error(`Smoke base host ${baseHost} is not among verified production aliases`);
  }
  const testedDeploymentId = argValue("--deployment-id");
  const testedSha = argValue("--tested-sha") ?? sha;
  const previewSmoke = process.argv.includes("--preview");
  if (!testedDeploymentId && mode !== "contract" && !previewSmoke) {
    throw new Error("--deployment-id is required for release and rollback smoke");
  }
  if (testedDeploymentId && (!argValue("--tested-sha") || !argValue("--allowed-hosts"))) {
    throw new Error("--tested-sha and --allowed-hosts are required to verify the smoke target");
  }
  const vercelToken = process.env.VERCEL_TOKEN;
  const vercelProjectId = process.env.VERCEL_PROJECT_ID;
  if (testedDeploymentId && (!vercelToken || !vercelProjectId)) {
    throw new Error("VERCEL_TOKEN and VERCEL_PROJECT_ID are required to verify the smoke target");
  }
  const vercelClient = testedDeploymentId
    ? createVercelApiClient(vercelProjectId!, process.env.VERCEL_ORG_ID ?? "", vercelToken!)
    : undefined;
  const responseHost = (response: Pick<Response, "url">): string => {
    try {
      return new URL(response.url).host.toLowerCase();
    } catch {
      return "unknown";
    }
  };
  const sameHost = (response: Pick<Response, "url">): boolean =>
    responseUsesConfiguredHost(response.url, [...allowedHosts]);
  const hostDetail = (response: Pick<Response, "url">): string =>
    `final host ${responseHost(response)}${sameHost(response) ? "" : ` (expected one of ${[...allowedHosts].join(", ")})`}`;

  const checks: SmokeCheckResult[] = [];
  let profile: LocaleProfile;
  let deploymentMarker: unknown;
  if (testedDeploymentId && vercelClient) {
    try {
      const target = await verifySmokeDeploymentTarget({
        client: vercelClient,
        projectId: vercelProjectId!,
        deploymentId: testedDeploymentId,
        sha: testedSha,
        expectedHosts: [...allowedHosts],
      });
      // The failed candidate's state is retained during rollback. Its profile
      // belongs to its ID only, even when both deployments share a Git SHA.
      const record = readState(tag)?.deployment;
      deploymentMarker = target.storefrontProfile;
      profile = targetStorefrontProfile(
        deploymentMarker,
        record?.id === testedDeploymentId ? record.storefrontProfile : undefined,
      );
      checks.push(
        check(
          "deployment-target-before-smoke",
          true,
          `${testedDeploymentId} (${testedSha}) owns configured aliases`,
        ),
      );
    } catch (error) {
      checks.push(
        check(
          "deployment-target-before-smoke",
          false,
          error instanceof Error ? error.message : String(error),
        ),
      );
      const failed = {
        baseUrl,
        allowedHosts: [...allowedHosts],
        requestedDeploymentId: testedDeploymentId,
        requestedSha: testedSha,
        probesRun: false,
        verificationFailed: true,
        passed: false,
        checks,
      };
      fs.mkdirSync(releaseDir(tag), { recursive: true });
      fs.writeFileSync(
        path.join(releaseDir(tag), "smoke.json"),
        `${JSON.stringify(failed, null, 2)}\n`,
        "utf8",
      );
      if (process.env.GITHUB_OUTPUT) {
        fs.appendFileSync(process.env.GITHUB_OUTPUT, "target_verification_failed=true\n", "utf8");
      }
      updateState(tag, sha, {
        smoke: {
          passed: false,
          checks,
          baseUrl,
          requestedDeploymentId: testedDeploymentId,
          requestedSha: testedSha,
          probesRun: false,
          verificationFailed: true,
          allowedHosts: [...allowedHosts],
        },
      });
      console.error(
        `[FAIL] deployment-target-before-smoke: ${checks.at(-1)?.detail ?? "verification failed"}`,
      );
      process.exit(1);
    }
  } else {
    // Preview drills and the protected contract window have no deployment ID.
    profile = configuredStorefrontProfile();
  }
  const source = !testedDeploymentId
    ? "configured"
    : deploymentMarker === undefined
      ? "legacy bilingual"
      : "verified deployment";
  checks.push(check("storefront-profile", true, `${profileKey(profile)} (${source})`));

  const health = await fetchWithTimeout(`${baseUrl}/api/health`, {
    redirect: "manual",
    cache: "no-store",
  });
  const allowLegacy = !contractMode && deploymentMarker === undefined;
  checks.push(
    check(
      "compiled-storefront",
      await compiledProfileMatches(health, baseUrl, profile, allowLegacy),
      `expected ${profileKey(profile)}${allowLegacy && profile.locales.length === 2 ? " (legacy header optional)" : ""}`,
    ),
  );
  checks.push(
    check(
      "health",
      health.status === 200 && sameHost(health),
      `status ${health.status}; ${hostDetail(health)}`,
    ),
  );

  const ready = await fetchWithTimeout(`${baseUrl}/api/ready`);
  let readyBody: { checks?: { database?: string } } = {};
  try {
    readyBody = (await ready.json()) as typeof readyBody;
  } catch {
    // The status check below reports the failure without printing the body.
  }
  checks.push(
    check(
      "ready",
      ready.status === 200 && readyBody.checks?.database === "ok" && sameHost(ready),
      `status ${ready.status}, database ${readyBody.checks?.database ?? "unknown"}; ${hostDetail(ready)}`,
    ),
  );

  const { checks: pages, home } = await probeStorefront({
    baseUrl,
    allowedHosts: [...allowedHosts],
    profile,
    maintenance: contractMode,
    request: fetchWithTimeout,
  });
  checks.push(...pages);

  for (const method of ["GET", "POST"] as const) {
    const response = await fetchWithTimeout(`${baseUrl}/api/jobs/process`, { method });
    checks.push(
      check(
        `cron:${method}`,
        (response.status === 401 || response.status === 503) && sameHost(response),
        `status ${response.status}; ${hostDetail(response)}`,
      ),
    );
  }

  checks.push(check("production-host", sameHost(home), hostDetail(home)));
  const headers = home.headers;
  for (const header of [
    "strict-transport-security",
    "x-content-type-options",
    "referrer-policy",
    "content-security-policy",
  ]) {
    const present = Boolean(headers.get(header));
    checks.push(check(`header:${header}`, present, present ? "present" : "missing"));
  }

  const directUrl = process.env.DATABASE_URL_UNPOOLED ?? process.env.PROD_DATABASE_URL_UNPOOLED;
  if (directUrl) {
    const sql = postgres(postgresJsConnectionString(directUrl), {
      max: 1,
      connect_timeout: 10,
      onnotice: () => {},
    });
    try {
      const rows = await sql<{ count: number }[]>`
        select count(*)::int as count from drizzle.__drizzle_migrations
      `;
      const applied = rows[0]?.count ?? 0;
      const plan = readMigrationPlan(process.cwd(), applied);
      const expectation = evaluateSmokeMigrationCount(plan, mode);
      checks.push(check("migration-count", expectation.ok, expectation.detail));
    } finally {
      await sql.end();
    }
  } else {
    checks.push(check("migration-count", true, "skipped: no direct URL in this step"));
  }

  if (testedDeploymentId && vercelClient) {
    try {
      const target = await verifySmokeDeploymentTarget({
        client: vercelClient,
        projectId: vercelProjectId!,
        deploymentId: testedDeploymentId,
        sha: testedSha,
        expectedHosts: [...allowedHosts],
      });
      if (target.storefrontProfile !== deploymentMarker) {
        throw new Error("Storefront profile changed during smoke");
      }
      checks.push(
        check(
          "deployment-target-after-smoke",
          true,
          `${testedDeploymentId} (${testedSha}) remained active`,
        ),
      );
    } catch (error) {
      checks.push(
        check(
          "deployment-target-after-smoke",
          false,
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }

  const passed = checks.every((entry) => entry.ok);
  // A healthy origin advertising a different build is a target mismatch,
  // not an ordinary page failure eligible for blind automatic rollback.
  const verificationFailed = checks.some(
    (entry) =>
      !entry.ok &&
      (entry.name === "deployment-target-before-smoke" ||
        entry.name === "deployment-target-after-smoke" ||
        (testedDeploymentId && health.status === 200 && entry.name === "compiled-storefront")),
  );
  fs.mkdirSync(releaseDir(tag), { recursive: true });
  fs.writeFileSync(
    path.join(releaseDir(tag), "smoke.json"),
    `${JSON.stringify({ baseUrl, allowedHosts: [...allowedHosts], testedDeploymentId, testedSha, requestedDeploymentId: testedDeploymentId, requestedSha: testedSha, probesRun: true, verificationFailed, passed, checks }, null, 2)}\n`,
    "utf8",
  );
  updateState(tag, sha, {
    smoke: {
      passed,
      checks,
      baseUrl,
      testedDeploymentId,
      testedSha,
      requestedDeploymentId: testedDeploymentId,
      requestedSha: testedSha,
      probesRun: true,
      verificationFailed,
      allowedHosts: [...allowedHosts],
    },
  });
  // Only a completed proof can explicitly clear the automatic rollback
  // interlock. An interrupted HTTP probe or an artifact write error cannot.
  if (testedDeploymentId && process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `target_verification_failed=${verificationFailed}\n`,
      "utf8",
    );
  }

  for (const entry of checks) {
    const line = `[${entry.ok ? "PASS" : "FAIL"}] ${entry.name}: ${entry.detail}`;
    if (entry.ok) console.log(line);
    else console.error(line);
  }

  if (!passed) {
    console.error("[release:smoke] FAILED");
    process.exit(1);
  }
  console.log("[release:smoke] passed");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error("[release:smoke] error:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
