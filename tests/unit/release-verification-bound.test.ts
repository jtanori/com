import fs from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The release workflow's verification bound (ISS-201).
 *
 * Gate 6 runs the production build and the full E2E suite. Before the bound,
 * a missing fixture or a wedged Playwright run left the release "in progress"
 * until an operator cancelled it. This file pins the two properties that make
 * the bound trustworthy instead of incidental:
 *
 *  - the verification step and the whole job each have a timeout;
 *  - the Mailpit/signing fixtures used by Gate 6 stay local to that step, while
 *    the production preflight still reads the real `PROD_*` secrets.
 *
 * It reads the workflow as text rather than parsing YAML: the repository ships
 * no YAML parser, and the assertions are about indentation-scoped lines.
 */
const workflow = fs.readFileSync(".github/workflows/release.yml", "utf8");
const lines = workflow.split("\n");

function indentation(line: string): number {
  return line.length - line.trimStart().length;
}

/** Lines belonging to the block opened by `header`, until indentation drops. */
function blockAfter(header: RegExp, from = 0): { start: number; body: string[] } {
  const start = lines.findIndex((line, index) => index >= from && header.test(line));
  if (start === -1) throw new Error(`missing workflow section: ${header}`);
  const base = indentation(lines[start]!);
  const body: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index]!;
    if (line.trim() === "") {
      body.push(line);
      continue;
    }
    if (indentation(line) <= base) break;
    body.push(line);
  }
  return { start, body };
}

function stepNamed(name: string): string[] {
  const { start } = blockAfter(new RegExp(`^\\s*- name: ${name}$`), jobsStart);
  const body: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index]!;
    if (/^\s{6}- name:/.test(line)) break;
    body.push(line);
  }
  return body;
}

// `release:` is also an event name under `on:`; scope the lookup to `jobs:`.
const jobsStart = lines.indexOf("jobs:");
if (jobsStart === -1) throw new Error("release workflow has no jobs section");
const releaseJob = blockAfter(/^  release:$/, jobsStart);

function timeoutAtIndent(block: string[], spaces: number): number | null {
  // Match the property at exactly this indentation. A nested step timeout must
  // not satisfy the job-level assertion if the job bound is removed.
  const prefix = `${" ".repeat(spaces)}timeout-minutes:`;
  const line = block.find((entry) => entry.startsWith(prefix));
  if (!line) return null;
  const value = Number(line.slice(prefix.length).trim());
  return Number.isFinite(value) ? value : null;
}

describe("Unit: release verification is bounded (ISS-201)", () => {
  it("bounds the whole release job, not only the verify step", () => {
    const jobTimeout = timeoutAtIndent(releaseJob.body, 4);
    expect(jobTimeout).not.toBeNull();
    expect(jobTimeout!).toBeLessThanOrEqual(60);
  });

  it("only counts a timeout at the requested indentation", () => {
    // Guards the assertion above: a nested step timeout (8 spaces) must not be
    // mistaken for the job-level property.
    expect(timeoutAtIndent(["        timeout-minutes: 20"], 4)).toBeNull();
    expect(timeoutAtIndent(["    timeout-minutes: 60"], 4)).toBe(60);
  });

  it("keeps the tighter step-level bound on the six verification gates", () => {
    const step = stepNamed("Six Verification Gates");
    expect(timeoutAtIndent(step, 8)).toBe(20);
    expect(step.some((line) => line.trim() === "run: bash scripts/verify.sh")).toBe(true);
  });

  it("selects Mailpit only for that verification step", () => {
    const step = stepNamed("Six Verification Gates");
    expect(step.some((line) => line.trim() === "EMAIL_PROVIDER: mailpit")).toBe(true);
    expect(step.some((line) => line.trim() === 'EMAIL_ALLOW_MAILPIT_IN_PRODUCTION: "true"')).toBe(
      true,
    );

    // No job-level override: the job's runtime email must stay unchanged.
    // Comments mentioning EMAIL_PROVIDER are ignored; only active keys count.
    const jobEnv = blockAfter(/^    env:$/, releaseJob.start).body;
    const activeEnv = jobEnv.filter((line) => !line.trim().startsWith("#"));
    expect(activeEnv.some((line) => line.includes("EMAIL_PROVIDER"))).toBe(false);
  });

  it("keeps the production preflight on the real PROD_* contract", () => {
    const preflight = stepNamed("Preflight");
    expect(preflight.some((line) => line.includes("PROD_DATABASE_URL:"))).toBe(true);
    expect(preflight.some((line) => line.includes("PROD_EMAIL_PROVIDER:"))).toBe(true);
    expect(preflight.some((line) => line.includes("PROD_EMAIL_ALLOW_MAILPIT_IN_PRODUCTION:"))).toBe(
      true,
    );

    // The CI-only signing fixtures stay job-scoped and never become a PROD_*.
    const preflightText = preflight.join("\n");
    expect(preflightText).not.toContain("ci-only-session-signing-secret");
    expect(preflightText).not.toContain("ci-only-order-proof-secret");
  });

  it("does not name Mailpit anywhere else in the workflow", () => {
    const occurrences = lines.filter((line) => line.trim() === "EMAIL_PROVIDER: mailpit").length;
    expect(occurrences).toBe(1);
  });
});
