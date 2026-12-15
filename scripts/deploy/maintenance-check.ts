#!/usr/bin/env npx tsx
/**
 * Contract-window precondition: MAINTENANCE_MODE must be active and verified
 * before a contract migration (ISS-128 §I.2). Storefront 503; readiness/admin
 * reachable.
 */
import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pagePrefix } from "../../src/i18n/profile";
import { configuredStorefrontProfile } from "./storefront-profile";
import { compiledProfileMatches, matchesRedirect, storefrontOrigin } from "./storefront-smoke";

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

export async function main(): Promise<void> {
  const base = (
    argValue("--base-url") ??
    process.env.APP_URL ??
    process.env.PROD_APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    ""
  ).replace(/\/+$/, "");

  if (!base) {
    console.error("[release:maintenance] a base URL is required");
    process.exit(1);
  }

  const baseUrl = storefrontOrigin(base);
  const fetchWithTimeout = (pathname: string, init: RequestInit = {}) =>
    fetch(`${baseUrl}${pathname}`, { ...init, signal: AbortSignal.timeout(15_000) });

  const profile = configuredStorefrontProfile();
  const prefix = pagePrefix(profile);
  const storefront = await fetchWithTimeout(prefix || "/", { redirect: "manual" });
  const ready = await fetchWithTimeout("/api/ready", { redirect: "manual" });
  const adminPath = `${prefix}/admin`;
  const admin = await fetchWithTimeout(adminPath, { redirect: "manual" });
  const login = matchesRedirect(admin, baseUrl + adminPath, 307, `${prefix}/login`, [baseUrl]);

  const health = await fetchWithTimeout("/api/health", { redirect: "manual", cache: "no-store" });
  const compiled = await compiledProfileMatches(health, baseUrl, profile, false);
  const ok = storefront.status === 503 && ready.status === 200 && login && compiled;

  console.log(
    `[release:maintenance] storefront=${storefront.status} ready=${ready.status} admin=${admin.status} login-redirect=${login} compiled-profile=${compiled}`,
  );

  if (!ok) {
    console.error(
      "[release:maintenance] maintenance mode is not active/verified; enable MAINTENANCE_MODE and redeploy",
    );
    process.exit(1);
  }
}

function isEntryPoint(): boolean {
  if (!process.argv[1]) return false;
  const entry = resolve(process.argv[1]);
  const self = fileURLToPath(import.meta.url);
  if (self === entry) return true;
  try {
    return realpathSync(self) === realpathSync(entry);
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  main().catch((error) => {
    console.error("[release:maintenance] error:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
