import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readLocaleProfile } from "../../src/i18n/profile";
import { main as checkMaintenance } from "../../scripts/deploy/maintenance-check";
import {
  buildCreateDeploymentRequest,
  createVercelApiClient,
  main as deploy,
  rollbackAndVerifyProductionTarget,
} from "../../scripts/deploy/vercel";
import { main as smoke, LEGAL_SMOKE_PATHS } from "../../scripts/deploy/smoke";
import { readState, updateState } from "../../scripts/deploy/state";
import {
  configuredStorefrontProfile,
  profileKey,
  targetStorefrontProfile,
} from "../../scripts/deploy/storefront-profile";
import { legalSmokePaths } from "../../scripts/deploy/storefront-smoke";

const documents = ["privacy", "terms", "cookies", "shipping", "refunds", "accessibility"];
const project = { id: "prj_fixture", name: "local", link: { repoId: 123 } };
const sha = "a".repeat(40);
const origin = "https://shop.example.com";
const tag = "v275-fixture";

describe("#275 release URL profile", () => {
  it.each([
    ["en,es-MX", "always", ["/en", "/es-MX"]],
    ["en", "always", ["/en"]],
    ["en", "never", [""]],
    ["es-MX", "always", ["/es-MX"]],
    ["es-MX", "never", [""]],
  ] as const)(
    "records only validated, public deployment metadata for %s/%s",
    (languages, prefix, roots) => {
      const profile = configuredStorefrontProfile({
        PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: languages,
        PROD_NEXT_PUBLIC_LOCALE_PREFIX: prefix,
        NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
      });
      const request = buildCreateDeploymentRequest(project, sha, "", profile);
      expect(request.body.meta).toEqual({ commerceStorefront: `${languages}:${prefix}` });
      const target = targetStorefrontProfile(profileKey(profile));
      expect(target).toEqual(profile);
      expect(legalSmokePaths(target)).toEqual(
        roots.flatMap((root) => documents.map((page) => `${root}/${page}`)),
      );
    },
  );

  it("treats missing optional production secrets as absent but rejects ambiguous metadata", () => {
    expect(
      configuredStorefrontProfile({
        PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: "",
        PROD_NEXT_PUBLIC_LOCALE_PREFIX: "",
      }),
    ).toEqual(readLocaleProfile());
    expect(legalSmokePaths(targetStorefrontProfile(undefined))).toEqual(LEGAL_SMOKE_PATHS);
    for (const value of [
      "en",
      "en:",
      "es-MX:never:always",
      "",
      "en,es-MX:never",
      "en :never",
      "fr:always",
      null,
      [],
    ]) {
      expect(() => targetStorefrontProfile(value)).toThrow();
    }
    expect(() => configuredStorefrontProfile({ NEXT_PUBLIC_STOREFRONT_LOCALES: "" })).toThrow();
  });

  it("wires preflight, deployment and both maintenance checks, not the current pair into rollback", () => {
    const workflow = readFileSync(".github/workflows/release.yml", "utf8");
    const contract = readFileSync(".github/workflows/contract-migration.yml", "utf8");
    for (const [file, marker] of [
      ["vercel", "GH_275_DEPLOYMENT_PROFILE_VERSION = 1"],
      ["smoke", "GH_275_STOREFRONT_SMOKE_VERSION = 1"],
    ] as const) {
      expect(readFileSync(`scripts/deploy/${file}.ts`, "utf8")).toContain(marker);
      expect(workflow.split("- name: Preflight")[0]).toContain(marker);
      if (file === "smoke") expect(contract.split("- name: Preflight")[0]).toContain(marker);
    }
    expect(contract).not.toContain("LEGAL_ROUTES_ENABLED");
    const rollback = readFileSync(".github/workflows/rollback.yml", "utf8");
    for (const step of [workflow.split("- name: Smoke after rollback")[1], rollback]) {
      expect(step).toContain(
        '--tested-sha "$ROLLBACK_TESTED_SHA" --deployment-id "$ROLLBACK_TARGET_ID" --allowed-hosts "$ROLLBACK_ALIASES"',
      );
    }
    for (const name of ["PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", "PROD_NEXT_PUBLIC_LOCALE_PREFIX"]) {
      for (const title of ["Preflight", "Deploy exact SHA to Vercel"]) {
        expect(workflow.split(`- name: ${title}`)[1]?.split("- name:")[0]).toContain(`${name}:`);
      }
      expect(workflow.split("- name: Smoke after rollback")[1]?.split("- name:")[0]).not.toContain(
        name,
      );
      const guarded = contract
        .split("- name:")
        .filter((step) =>
          /npx tsx scripts\/deploy\/(?:maintenance-check|smoke|preflight)\.ts/.test(step),
        );
      expect(guarded).toHaveLength(4);
      for (const step of guarded) expect(step).toContain(`${name}:`);
    }
  });
});

// Run the actual release CLI and artifact writer; only the network is
// synthetic. The real Next pages are exercised in storefront-smoke.spec.ts.
describe("#275 deploy/rollback smoke decisions", () => {
  let root: string;
  const argv = process.argv;
  const testedId = "dpl_target";
  let calls: string[];
  beforeEach(() => {
    calls = [];
    root = mkdtempSync(join(tmpdir(), "smoke-275-"));
    vi.stubEnv("RELEASE_STATE_DIR", root);
    vi.stubEnv("GITHUB_OUTPUT", join(root, "outputs"));
    vi.stubEnv("VERCEL_TOKEN", "fixture-only");
    vi.stubEnv("VERCEL_PROJECT_ID", project.id);
    vi.stubEnv("VERCEL_ORG_ID", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", origin);
    vi.stubEnv("PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", undefined);
    vi.stubEnv("PROD_NEXT_PUBLIC_LOCALE_PREFIX", undefined);
    vi.stubEnv("PROD_DATABASE_URL_UNPOOLED", undefined);
    vi.stubEnv("DATABASE_URL_UNPOOLED", undefined);
    // Today's settings must not pick the URL list for an older deployment.
    vi.stubEnv("NEXT_PUBLIC_STOREFRONT_LOCALES", "en");
    vi.stubEnv("NEXT_PUBLIC_LOCALE_PREFIX", "always");
    process.argv = [
      "node",
      "smoke.ts",
      "--tag",
      tag,
      "--sha",
      sha,
      "--base-url",
      origin,
      "--allowed-hosts",
      "shop.example.com",
      "--deployment-id",
      testedId,
      "--tested-sha",
      sha,
    ];
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((status) => {
      throw new Error(`exit:${status}`);
    });
    updateState(tag, sha, {
      deployment: { id: "dpl_candidate", sha, storefrontProfile: "en:always" },
    });
  });
  afterEach(() => {
    process.argv = argv;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    rmSync(root, { recursive: true, force: true });
  });

  function transport(
    marker: string | undefined,
    options: {
      after?: string;
      wrongId?: boolean;
      active?: string;
      wrongSha?: boolean;
      loseAlias?: boolean;
      edit?: (path: string, reply: { status: number; headers: Headers; body: string }) => void;
    } = {},
  ) {
    let reads = 0;
    let active = options.active ?? testedId;
    const mutations: string[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const { pathname, search, origin: host } = new URL(url);
      if (host === "https://api.vercel.com") {
        if (init.method === "POST") {
          mutations.push(pathname);
          if (pathname === "/v13/deployments") {
            const body = JSON.parse(String(init.body));
            expect(body.meta).toEqual({ commerceStorefront: "es-MX:never" });
            expect(body.gitSource.ref).toBe(sha);
            return Response.json({ id: testedId, url: "fixture.vercel.app" });
          }
          if (
            pathname === `/v9/projects/${project.id}/rollback/${testedId}` ||
            pathname === `/v10/projects/${project.id}/promote/${testedId}`
          ) {
            active = testedId;
            return Response.json({});
          }
          throw new Error("Unexpected control-plane operation");
        }
        if (pathname === "/v13/deployments/dpl_previous") {
          return Response.json({
            id: "dpl_previous",
            projectId: project.id,
            readyState: "READY",
            target: "production",
            gitSource: { sha: "c".repeat(40) },
          });
        }
        if (pathname === `/v13/deployments/${testedId}`) {
          const commerceStorefront = reads++ === 0 ? marker : (options.after ?? marker);
          return Response.json({
            id: options.wrongId ? "dpl_other" : testedId,
            readyState: "READY",
            target: "production",
            projectId: project.id,
            url: "fixture.vercel.app",
            gitSource: { sha: options.wrongSha ? "b".repeat(40) : sha },
            meta: { commerceStorefront },
          });
        }
        if (pathname === `/v9/projects/${project.id}`)
          return Response.json({
            ...project,
            autoAssignCustomDomains: true,
            gitProviderOptions: { createDeployments: "disabled" },
            targets: {
              production: {
                id: active,
                alias: options.loseAlias && reads > 1 ? [] : ["shop.example.com"],
              },
            },
          });
      }
      if (host !== origin) throw new Error("Unexpected network destination");
      calls.push(pathname + search);
      const headers = new Headers({
        "strict-transport-security": "max-age=86400",
        "x-content-type-options": "nosniff",
        "referrer-policy": "same-origin",
        "content-security-policy": "default-src 'self'",
      });
      const spanish = marker === "es-MX:never";
      const lang = spanish || pathname.startsWith("/es-MX") ? "es-MX" : "en";
      const reply = {
        status: 200,
        headers,
        body: `<html lang="${lang}"><input type="password"></html>`,
      };
      if (pathname === "/api/ready") reply.body = JSON.stringify({ checks: { database: "ok" } });
      else if (pathname === "/api/jobs/process") reply.status = 401;
      else if (pathname !== "/api/health") {
        expect(init.redirect).toBe("manual");
        if (spanish && /^\/en(?:\/|$)/.test(pathname)) reply.status = 404;
        else if (spanish && /^\/es-MX(?:\/|$)/.test(pathname)) {
          reply.status = 308;
          headers.set("location", (pathname.slice(6) || "/") + search);
        } else if (pathname === (spanish ? "/admin" : "/en/admin")) {
          reply.status = 307;
          headers.set("location", spanish ? "/login" : "/en/login");
        }
      }
      options.edit?.(pathname, reply);
      const response = new Response(reply.body, { status: reply.status, headers });
      Object.defineProperty(response, "url", { value: url });
      return response;
    });
    return mutations;
  }

  it.each(["es-MX:never", "en:always", undefined])(
    "checks the returned marker %s before promotion and persists the verified candidate",
    async (marker) => {
      vi.stubEnv("PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", "es-MX");
      vi.stubEnv("PROD_NEXT_PUBLIC_LOCALE_PREFIX", "never");
      process.argv[process.argv.indexOf("--tag") + 1] = "new-release";
      const mutations = transport(marker, { active: "dpl_previous" });
      if (marker !== "es-MX:never") {
        await expect(deploy()).rejects.toThrow(/profile does not match/);
        expect(mutations).toEqual(["/v13/deployments"]);
        expect(readState("new-release")?.deployment?.status).not.toBe("verified");
        return;
      }
      await deploy();
      expect(mutations).toEqual([
        "/v13/deployments",
        `/v10/projects/${project.id}/promote/${testedId}`,
      ]);
      expect(readState("new-release")?.deployment).toMatchObject({
        status: "verified",
        id: testedId,
        previousId: "dpl_previous",
        previousVerified: true,
        previousAliases: ["shop.example.com"],
        previousSha: "c".repeat(40),
        storefrontProfile: marker,
      });
      await smoke();
      expect(readState("new-release")?.smoke?.passed).toBe(true);
    },
  );

  it("refuses to move the pointer if the previous deployment has malformed metadata", async () => {
    const mutations = transport("bad-value", { active: "dpl_candidate" });
    await expect(
      rollbackAndVerifyProductionTarget({
        client: createVercelApiClient(project.id, "", "fixture-only"),
        projectId: project.id,
        targetId: testedId,
        expectedCurrentId: "dpl_candidate",
        expectedHosts: ["shop.example.com"],
      }),
    ).rejects.toThrow("no Vercel mutation");
    expect(mutations).toEqual([]);
  });

  it("rejects non-HTTPS and non-origin base URLs before any request", async () => {
    transport(undefined);
    for (const value of [
      "http://shop.example.com",
      "https://login@shop.example.com",
      `${origin}:8043`,
      `${origin}/en`,
      `${origin}?bad=1`,
    ]) {
      process.argv[process.argv.indexOf("--base-url") + 1] = value;
      await expect(smoke()).rejects.toThrow("HTTPS origin");
    }
    expect(calls).toEqual([]);
  });

  it("uses the verified previous deployment even for a same-SHA rollback to bare Spanish", async () => {
    const mutations = transport("es-MX:never", { active: "dpl_candidate" });
    const target = await rollbackAndVerifyProductionTarget({
      client: createVercelApiClient(project.id, "", "fixture-only"),
      projectId: project.id,
      targetId: testedId,
      expectedCurrentId: "dpl_candidate",
      expectedHosts: ["shop.example.com"],
    });
    expect(mutations).toEqual([`/v9/projects/${project.id}/rollback/${testedId}`]);
    expect(target).toMatchObject({ deploymentId: testedId, sha, aliases: ["shop.example.com"] });
    await smoke();
    const result = readState(tag)?.smoke;
    expect(result).toMatchObject({
      passed: true,
      testedDeploymentId: testedId,
      testedSha: sha,
      verificationFailed: false,
    });
    for (const path of ["", ...documents.map((doc) => `/${doc}`), "/admin"]) {
      for (const prefix of ["", "/en", "/es-MX"]) expect(calls).toContain(prefix + path || "/");
    }
    expect(calls).toContain("/login");
    expect(result?.checks.find((row) => row.name === "storefront-profile")?.detail).toContain(
      "es-MX:never",
    );
    expect(calls.filter((path) => path === "/api/jobs/process")).toHaveLength(2);
    expect(result?.checks.filter((row) => row.name.startsWith("header:"))).toHaveLength(4);
  });

  it("observes the contract window before migration and fails on a false admin redirect", async () => {
    process.argv = [
      "node",
      "smoke.ts",
      "--tag",
      tag,
      "--sha",
      sha,
      "--base-url",
      origin,
      "--contract",
    ];
    vi.stubEnv("PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", "es-MX");
    vi.stubEnv("PROD_NEXT_PUBLIC_LOCALE_PREFIX", "never");
    let wrongAdmin = false;
    transport("es-MX:never", {
      edit(path, reply) {
        if (path === "/admin") {
          if (wrongAdmin) reply.headers.set("location", "/catalog");
        } else if (path !== "/login" && path !== "/es-MX/admin" && !path.startsWith("/api/")) {
          reply.status = 503;
          reply.headers.delete("location");
          reply.body = '<html lang="en">paused</html>';
        }
      },
    });
    await checkMaintenance();
    expect(calls).toEqual(["/", "/api/ready", "/admin"]);
    await smoke();
    expect(readState(tag)?.smoke?.passed).toBe(true);
    wrongAdmin = true;
    await expect(checkMaintenance()).rejects.toThrow("exit:1");
    await expect(smoke()).rejects.toThrow("exit:1");
  });

  it("requires both homes and all twelve pages for a pre-profile rollback", async () => {
    transport(undefined);
    await smoke();
    expect(calls).toContain("/en");
    expect(calls).toContain("/es-MX");
    expect(calls).toContain("/en/admin");
    expect(calls).toContain("/en/login");
    for (const path of LEGAL_SMOKE_PATHS) expect(calls).toContain(path);
    expect(
      readState(tag)?.smoke?.checks.filter((row) => row.name.startsWith("page:")),
    ).toHaveLength(14);
  });

  it.each([
    "malformed",
    "mismatch",
    "missing",
    "wrong ID",
    "wrong SHA",
    "alias drift",
    "profile drift",
  ])("fails closed for %s deployment metadata and records the failed target", async (kind) => {
    if (kind === "mismatch" || kind === "missing") {
      updateState(tag, sha, {
        deployment: { id: testedId, sha, storefrontProfile: "en:always" },
      });
    }
    transport(kind === "missing" ? undefined : kind === "malformed" ? "bad-value" : "es-MX:never", {
      wrongId: kind === "wrong ID",
      wrongSha: kind === "wrong SHA",
      loseAlias: kind === "alias drift",
      after: kind === "profile drift" ? "en:never" : undefined,
    });
    await expect(smoke()).rejects.toThrow("exit:1");
    expect(calls.length > 0).toBe(kind.endsWith("drift"));
    expect(readState(tag)?.smoke).toMatchObject({
      passed: false,
      probesRun: kind.endsWith("drift"),
      verificationFailed: true,
    });
    expect(readFileSync(join(root, "outputs"), "utf8")).toContain(
      "target_verification_failed=true",
    );
  });

  it("reports every bad route, guard and header without following or logging the location", async () => {
    updateState(tag, sha, { deployment: { id: testedId, sha, storefrontProfile: "es-MX:never" } });
    transport("es-MX:never", {
      edit(path, reply) {
        if (path === "/admin") reply.headers.set("location", "/catalog?token=do-not-print");
        if (path === "/login") reply.body = '<html lang="es-MX">wrong form</html>';
        if (path === "/privacy") reply.body = '<html lang="es-MX">http://localhost</html>';
        if (path === "/terms") reply.body = '<html lang="en"></html>';
        if (path === "/cookies") {
          reply.status = 307;
          reply.headers.set("location", "/terms");
        }
        if (path === "/es-MX/shipping")
          reply.headers.set("location", "https://example.net/shipping");
        if (path === "/es-MX/refunds") reply.headers.set("location", "/es-MX/refunds");
        if (path === "/es-MX/catalog")
          reply.headers.set("location", "/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest");
        if (path === "/en/accessibility") reply.status = 200;
        if (path === "/") reply.headers.delete("strict-transport-security");
      },
    });
    await expect(smoke()).rejects.toThrow("exit:1");
    const result = readState(tag)?.smoke;
    expect(result).toMatchObject({ passed: false, verificationFailed: false, probesRun: true });
    expect(result?.checks.filter((row) => !row.ok).map((row) => row.name)).toEqual(
      expect.arrayContaining([
        "admin-redirect",
        "admin-login",
        "page:/terms",
        "page:/privacy",
        "page:/cookies",
        "alias:/es-MX/shipping",
        "alias:/es-MX/refunds",
        "disabled:/en/accessibility",
        "alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o",
        "header:strict-transport-security",
      ]),
    );
    expect(JSON.stringify(result)).not.toContain("do-not-print");
    expect(calls.join(" ")).not.toContain("do-not-print");
  });
});
