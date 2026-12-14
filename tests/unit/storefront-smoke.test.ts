import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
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

it("runs the maintenance CLI even under a space-containing checkout path", () => {
  const root = mkdtempSync(join(tmpdir(), "maintenance guard "));
  try {
    const dir = join(root, "scripts/deploy");
    mkdirSync(dir, { recursive: true });
    symlinkSync(join(process.cwd(), "src"), join(root, "src"), "dir");
    for (const file of ["storefront-profile.ts", "storefront-smoke.ts"]) {
      symlinkSync(join(process.cwd(), "scripts/deploy", file), join(dir, file));
    }
    const entry = join(dir, "maintenance-check.ts");
    copyFileSync("scripts/deploy/maintenance-check.ts", entry);
    const result = spawnSync(process.execPath, ["--import", "tsx", entry, "--base-url", ""], {
      encoding: "utf8",
      timeout: 10000,
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("a base URL is required");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const documents = ["privacy", "terms", "cookies", "shipping", "refunds", "accessibility"];
const project = { id: "prj_fixture", name: "local", link: { repoId: 123 } };
const sha = "a".repeat(40);
const origin = "https://shop.example.com";
const tag = "v275-fixture";
const buildOrigin = "https://fixture.vercel.app";
const login =
  '<form><input name="email" type="email"><input name="password" type="password"></form>';
function legalDocument(key: string, lang: string) {
  return `<div data-testid="legal-document" data-legal-key="${key}" data-legal-pack="base">
      <span data-testid="legal-version">base/${key}/${lang}@1</span>
      <h1>Fixture</h1><section id="intro"><h2>Introduction</h2><p>Document text</p></section>
    </div>`;
}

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

  it("binds the bilingual fallback to the release without relaxing public profile validation", () => {
    const profile = configuredStorefrontProfile({ LOCALES: "en,es-MX", DEFAULT_LOCALE: "es-MX" });
    expect(profile.defaultLocale).toBe("es-MX");
    expect(profileKey(profile)).toBe("en,es-MX:always:es-MX");
    expect(targetStorefrontProfile(profileKey(profile))).toEqual(profile);
    expect(() => targetStorefrontProfile("en,es-MX:always", profileKey(profile))).toThrow();
    for (const key of ["en,es-MX:always:fr", "en,es-MX:always:en", "es-MX:never:en"]) {
      expect(() => targetStorefrontProfile(key)).toThrow();
    }
    expect(() =>
      configuredStorefrontProfile({ LOCALES: "en", NEXT_PUBLIC_STOREFRONT_LOCALES: "" }),
    ).toThrow();
  });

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
      ["vercel", "GH_275_DEPLOYMENT_PROFILE_VERSION = 2"],
      ["smoke", "GH_275_STOREFRONT_SMOKE_VERSION = 2"],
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
      buildUrl?: string;
      buildStatus?: number;
      offline?: boolean;
      substate?: string;
      disableAssignment?: boolean;
      enableGitDeployments?: boolean;
      compiled?: string | null;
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
            expect(body.autoAssignCustomDomains).toBe(false);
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
            url: options.buildUrl ?? "fixture.vercel.app",
            readySubstate: options.substate ?? "STAGED",
            gitSource: { sha: options.wrongSha ? "b".repeat(40) : sha },
            meta: { commerceStorefront },
          });
        }
        if (pathname === `/v9/projects/${project.id}`)
          return Response.json({
            ...project,
            autoAssignCustomDomains: !(options.disableAssignment && reads > 0),
            gitProviderOptions: {
              createDeployments: options.enableGitDeployments && reads > 0 ? "enabled" : "disabled",
            },
            targets: {
              production: {
                id: active,
                alias: options.loseAlias && reads > 1 ? [] : ["shop.example.com"],
              },
            },
          });
      }
      if (host !== origin && host !== buildOrigin)
        throw new Error("Unexpected network destination");
      if (host === buildOrigin) {
        expect(init.redirect).toBe("manual");
        expect(init.credentials).toBe("omit");
        expect(init.cache).toBe("no-store");
        if (options.offline) throw new Error("build origin offline");
        expect(new Headers(init.headers).has("authorization")).toBe(false);
        expect(new Headers(init.headers).has("cookie")).toBe(false);
        expect(mutations.some((path) => /promote|rollback/.test(path))).toBe(false);
      }
      calls.push(pathname + search);
      const headers = new Headers({
        "content-type": "text/html; charset=utf-8",
        "strict-transport-security": "max-age=86400",
        "x-content-type-options": "nosniff",
        "referrer-policy": "same-origin",
        "content-security-policy": "default-src 'self'",
      });
      const spanish = marker === "es-MX:never";
      const lang = spanish || pathname.startsWith("/es-MX") ? "es-MX" : "en";
      const key = pathname.split("/").at(-1)!;
      const content = documents.includes(key)
        ? legalDocument(key, lang)
        : key === "login"
          ? login
          : "<main>Fixture</main>";
      const reply = {
        status: 200,
        headers,
        body: `<html lang="${lang}">${content}</html>`,
      };
      if (pathname === "/api/health") {
        if (host === buildOrigin) reply.status = options.buildStatus ?? 200;
        const compiled = options.compiled === undefined ? marker : options.compiled;
        if (compiled !== null && compiled !== undefined)
          headers.set("x-commerce-storefront", compiled);
        headers.set("content-type", "application/json");
        reply.body = JSON.stringify({ status: "ok", service: "commerce-starter" });
      } else if (pathname === "/api/ready")
        reply.body = JSON.stringify({ checks: { database: "ok" } });
      else if (pathname === "/api/jobs/process") reply.status = 401;
      else {
        expect(init.redirect).toBe("manual");
        if (spanish && /^\/en(?:\/|$)/.test(pathname)) reply.status = 404;
        else if (spanish && /^\/es-MX(?:\/|$)/.test(pathname)) {
          reply.status = 308;
          headers.set("location", (pathname.slice(6).replace(/\/$/, "") || "/") + search);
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

  it.each([
    { substate: "ROLLING" },
    { substate: "PROMOTED" },
    { substate: "" },
    { disableAssignment: true },
    { enableGitDeployments: true },
  ])("quarantines a candidate if staging or live assignment is unsafe: %j", async (options) => {
    vi.stubEnv("PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", "es-MX");
    vi.stubEnv("PROD_NEXT_PUBLIC_LOCALE_PREFIX", "never");
    process.argv[process.argv.indexOf("--tag") + 1] = "staging";
    const mutations = transport("es-MX:never", { active: "dpl_previous", ...options });
    await expect(deploy()).rejects.toThrow(/STAGED|autoAssignCustomDomains|createDeployments/);
    expect(mutations).toEqual(["/v13/deployments"]);
    expect(readState("staging")?.deployment).toMatchObject({
      status: "promotion-unverified",
      reconciliation: { status: "quarantined" },
      projectSettings: { autoAssignCustomDomains: true, createDeployments: "disabled" },
    });
  });

  it("does not accept matching headers on a sign-in page pretending to be health", async () => {
    const mutations = transport("es-MX:never", {
      active: "dpl_candidate",
      edit(path, reply) {
        if (path === "/api/health") {
          reply.headers.set("content-type", "text/html");
          reply.body = login;
        }
      },
    });
    await expect(
      rollbackAndVerifyProductionTarget({
        client: createVercelApiClient(project.id, "", "fixture-only"),
        projectId: project.id,
        targetId: testedId,
        expectedCurrentId: "dpl_candidate",
        expectedHosts: ["shop.example.com"],
      }),
    ).rejects.toThrow(/no Vercel mutation.*build profile/i);
    expect(mutations).toEqual([]);
  });

  it.each([
    { compiled: "en:always" },
    { offline: true },
    { compiled: null },
    { buildStatus: 307 },
    { buildStatus: 401 },
    { buildUrl: "changed.vercel.app" },
    { buildUrl: "fixture.vercel.app.example.com" },
    { buildUrl: "https://ignored@fixture.vercel.app" },
  ])("cannot promote a declaration without independent build proof: %j", async (options) => {
    vi.stubEnv("PROD_NEXT_PUBLIC_STOREFRONT_LOCALES", "es-MX");
    vi.stubEnv("PROD_NEXT_PUBLIC_LOCALE_PREFIX", "never");
    process.argv[process.argv.indexOf("--tag") + 1] = "new-release";
    const mutations = transport("es-MX:never", { active: "dpl_previous", ...options });
    await expect(deploy()).rejects.toThrow(/build profile/i);
    expect(mutations).toEqual(["/v13/deployments"]);
    expect(readState("new-release")?.deployment?.status).not.toBe("verified");
    expect(calls).toEqual("buildUrl" in options || "offline" in options ? [] : ["/api/health"]);
  });

  it.each(["en:never", null])(
    "does not roll back to an inconsistent build (%s)",
    async (compiled) => {
      const mutations = transport("es-MX:never", { active: "dpl_candidate", compiled });
      await expect(
        rollbackAndVerifyProductionTarget({
          client: createVercelApiClient(project.id, "", "fixture-only"),
          projectId: project.id,
          targetId: testedId,
          expectedCurrentId: "dpl_candidate",
          expectedHosts: ["shop.example.com"],
        }),
      ).rejects.toThrow(/no Vercel mutation.*build profile/i);
      expect(mutations).toEqual([]);
      expect(calls).toEqual(["/api/health"]);
    },
  );

  it("verifies every bilingual document on an unmarked rollback destination before moving the pointer", async () => {
    const mutations = transport(undefined, {
      active: "dpl_candidate",
      edit(path, reply) {
        if (path === "/es-MX/refunds") reply.body = `<html lang="es-MX">${login}</html>`;
      },
    });
    await expect(
      rollbackAndVerifyProductionTarget({
        client: createVercelApiClient(project.id, "", "fixture-only"),
        projectId: project.id,
        targetId: testedId,
        expectedCurrentId: "dpl_candidate",
        expectedHosts: ["shop.example.com"],
      }),
    ).rejects.toThrow(/no Vercel mutation.*build profile/i);
    expect(mutations).toEqual([]);
    for (const path of LEGAL_SMOKE_PATHS) expect(calls).toContain(path);
  });

  it("supports a real pre-header bilingual rollback target after checking all 12 documents", async () => {
    const mutations = transport(undefined, { active: "dpl_candidate" });
    await rollbackAndVerifyProductionTarget({
      client: createVercelApiClient(project.id, "", "fixture-only"),
      projectId: project.id,
      targetId: testedId,
      expectedCurrentId: "dpl_candidate",
      expectedHosts: ["shop.example.com"],
    });
    expect(mutations).toEqual([`/v9/projects/${project.id}/rollback/${testedId}`]);
    for (const path of LEGAL_SMOKE_PATHS) expect(calls).toContain(path);
    expect(calls).toContain("/en/login");
  });

  it.each([{ enableGitDeployments: true }, { disableAssignment: true }])(
    "rejects changed project settings after proving a rollback build (%j)",
    async (options) => {
      const mutations = transport("es-MX:never", { active: "dpl_candidate", ...options });
      await expect(
        rollbackAndVerifyProductionTarget({
          client: createVercelApiClient(project.id, "", "fixture-only"),
          projectId: project.id,
          targetId: testedId,
          expectedCurrentId: "dpl_candidate",
          expectedHosts: ["shop.example.com"],
        }),
      ).rejects.toThrow(/no .*mutation|no rollback request/i);
      expect(mutations).toEqual([]);
      expect(calls).toEqual(["/api/health"]);
    },
  );

  it("does not accept drift between the verified target marker and the serving origin", async () => {
    transport("es-MX:never", { compiled: "en,es-MX:always" });
    await expect(smoke()).rejects.toThrow("exit:1");
    expect(readState(tag)?.smoke?.verificationFailed).toBe(true);
    expect(readState(tag)?.smoke?.checks).toContainEqual(
      expect.objectContaining({ name: "compiled-storefront", ok: false }),
    );
    for (const key of documents) expect(calls).toContain(`/${key}`);
  });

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
      await expect(checkMaintenance()).rejects.toThrow("HTTPS origin");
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
    let wrongBuild = false;
    transport("es-MX:never", {
      edit(path, reply) {
        if (path === "/api/health" && wrongBuild)
          reply.headers.set("x-commerce-storefront", "en:never");
        if (path === "/admin") {
          if (wrongAdmin) reply.headers.set("location", "/catalog");
        } else if (
          path !== "/login" &&
          path.replace(/\/$/, "") !== "/es-MX/admin" &&
          !path.startsWith("/api/")
        ) {
          reply.status = 503;
          reply.headers.delete("location");
          reply.body = '<html lang="en">paused</html>';
        }
      },
    });
    await checkMaintenance();
    expect(calls).toEqual(["/", "/api/ready", "/admin", "/api/health"]);
    await smoke();
    expect(readState(tag)?.smoke?.passed).toBe(true);
    wrongBuild = true;
    await expect(checkMaintenance()).rejects.toThrow("exit:1");
    await expect(smoke()).rejects.toThrow("exit:1");
    wrongBuild = false;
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

  it("does not let same-language login HTML pass any legal probe", async () => {
    transport(undefined, {
      edit(path, reply) {
        if (LEGAL_SMOKE_PATHS.includes(path))
          reply.body = `<html lang="${path.startsWith("/en/") ? "en" : "es-MX"}">${login}</html>`;
      },
    });
    await expect(smoke()).rejects.toThrow("exit:1");
    const checks = readState(tag)?.smoke?.checks ?? [];
    expect(checks.filter((r) => !r.ok).map((r) => r.name)).toEqual(
      LEGAL_SMOKE_PATHS.map((path) => `page:${path}`),
    );
    expect(checks.filter((r) => r.ok && r.name.startsWith("admin-"))).toHaveLength(2);
  });

  it.each([
    legalDocument("terms", "en"),
    legalDocument("privacy", "es-MX"),
    legalDocument("privacy", "en").replace('data-legal-key="privacy"', 'data-legal-key="terms"'),
    legalDocument("privacy", "en").replace("Document text", " "),
    `<template>${legalDocument("privacy", "en")}</template>`,
    `<main inert>${legalDocument("privacy", "en")}</main>`,
    `<textarea>${legalDocument("privacy", "en")}</textarea>`,
    legalDocument("privacy", "en").replace("<span", "</div><span"),
    legalDocument("privacy", "en").replace("<section", "</div><section"),
    `<script>${legalDocument("privacy", "en")}</script>`,
    `<!--${legalDocument("privacy", "en")}-->`,
    '<div data-testid="legal-document" data-legal-key="privacy"></div>',
  ])("rejects swapped, empty, or non-rendered legal content (%#)", async (html) => {
    transport(undefined, {
      edit(path, reply) {
        if (path === "/en/privacy") reply.body = `<html lang="en">${html}</html>`;
      },
    });
    await expect(smoke()).rejects.toThrow("exit:1");
    expect(
      readState(tag)
        ?.smoke?.checks.filter((r) => !r.ok)
        .map((r) => r.name),
    ).toEqual(["page:/en/privacy"]);
  });

  it.each([
    '<form><input type="email"></form><input type="password">',
    '<form><input type="password"></form>',
    `<script>${login}</script>`,
    `<div inert>${login}</div>`,
    `<fieldset disabled>${login}</fieldset>`,
    login.replace('name="email"', 'name="email" form="another"'),
    `<template>${login}</template>`,
  ])("does not recognize a missing or inert login form (%#)", async (html) => {
    transport(undefined, {
      edit(path, reply) {
        if (path === "/en/login") reply.body = `<html lang="en">${html}</html>`;
      },
    });
    await expect(smoke()).rejects.toThrow("exit:1");
    expect(
      readState(tag)
        ?.smoke?.checks.filter((r) => !r.ok)
        .map((r) => r.name),
    ).toEqual(["admin-login"]);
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

  it("keeps automatic rollback ineligible if proof is interrupted after a build mismatch", async () => {
    transport("es-MX:never", {
      compiled: "en:never",
      edit(path) {
        if (path === "/terms") throw new Error("interrupted while reading pages");
      },
    });
    await expect(smoke()).rejects.toThrow("interrupted while reading pages");
    expect(calls).toContain("/api/health");
    expect(calls).toContain("/terms");
    const workflow = readFileSync(".github/workflows/release.yml", "utf8");
    const rollback = workflow
      .split("- name: Roll back schema-compatible release")[1]
      ?.split("env:")[0];
    expect(rollback).toContain("steps.smoke.outputs.target_verification_failed == 'false'");
    expect(existsSync(join(root, "outputs"))).toBe(false);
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
    expect(readFileSync(join(root, "outputs"), "utf8")).toContain(
      "target_verification_failed=false",
    );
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
    for (const output of [console.log, console.error]) {
      expect(JSON.stringify(vi.mocked(output).mock.calls)).not.toContain("do-not-print");
    }
  });
});
