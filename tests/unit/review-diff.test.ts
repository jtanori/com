import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";

const script = resolve("scripts/review/check-diff.sh");
// Keep hooks, signing settings and inherited Git index paths out of disposable repositories.
const env: NodeJS.ProcessEnv = {
  NODE_ENV: "test",
  PATH: process.env.PATH,
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
};
let cwd: string;
function git(...args: string[]) {
  execFileSync("git", args, { cwd, env });
}
function write(path: string, contents: string) {
  writeFileSync(resolve(cwd, path), contents + "\n");
}
function scan(...args: string[]) {
  return spawnSync("bash", [script, ...args], { cwd, env, encoding: "utf8" });
}

beforeEach(() => {
  cwd = mkdtempSync(resolve(tmpdir(), "review-diff-"));
  git("init", "-q");
  mkdirSync(resolve(cwd, "src"));
  mkdirSync(resolve(cwd, "tests/e2e"), { recursive: true });
  write("src/a.ts", "export const x = 1;");
  git("add", ".");
  git("-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-qm", "base");
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it("finds a staged violation even when the working tree matches HEAD", () => {
  write("src/a.ts", "console.log(1)");
  git("add", ".");
  write("src/a.ts", "export const x = 1;");
  expect(scan()).toMatchObject({
    status: 1,
    stderr: expect.stringContaining("ERROR index: src/a.ts"),
  });
});

it("checks unstaged and untracked additions and excludes source tests", () => {
  write("src/example.test.ts", "console.log(1)");
  expect(scan().status).toBe(0);
  write("src/a.ts", "debugger;");
  write("tests/e2e/new test.ts", "page.waitForTimeout(100)");
  const result = scan();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("ERROR working-tree: src/a.ts");
  expect(result.stderr).toContain("ERROR untracked: tests/e2e/new test.ts");
});

it("warns on staged client environment access and intentional diagnostics without printing values", () => {
  write("src/a.ts", '"use client";\nconsole.warn(process.env.PRIVATE);\nconsole.error(1);');
  git("add", ".");
  rmSync(resolve(cwd, "src/a.ts"));
  const result = scan();
  expect(result.status).toBe(0);
  expect(result.stderr).toContain("diagnostic");
  expect(result.stderr).toContain("client boundary");
  expect(result.stderr).not.toContain("PRIVATE");
});

it("checks committed additions relative to the selected base and rejects invalid refs", () => {
  write("src/a.ts", "debugger;");
  git("-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-qam", "change");
  expect(scan().status).toBe(0);
  expect(scan("HEAD^").status).toBe(1);
  expect(scan("no-such-ref").status).not.toBe(0);
});
