import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Execute the real shell, not a source-text check. No call, even an unintended
// command substitution in a Markdown row, should reach a real npm or npx.
const commands = [
  "npm run typecheck",
  "npm run lint",
  "npm run catalog:check",
  "npm run audit:design-system -- --error",
  "npm run theme:check",
  "npm run test:unit",
  "npm run test:integration",
  "npm run build",
  "npx playwright test",
  "npm run test:e2e:theme:screens",
];
const report = "reports/FINAL_RELEASE_REPORT.md";
const latest = "reports/latest.md";
const banner = "ALL 9 VERIFICATION STAGES PASSED";
let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "verify-"));
  mkdirSync(join(root, "scripts"));
  mkdirSync(join(root, "reports"));
  copyFileSync("scripts/verify.sh", join(root, "scripts/verify.sh"));
  writeFileSync(join(root, latest), "previous run: PASS");
  for (const tool of ["npm", "npx"]) {
    writeFileSync(
      join(root, tool),
      `#!/usr/bin/env bash
set -eu
command="${tool} $*"
printf '%s\\n' "$command" >> calls
echo 'tool output, not command text'
echo 'tool diagnostic' >&2
if [[ "$command" == "$BREAK_REPORT" ]]; then
  mv ${report} partial.md
  mkdir ${report}
fi
if [[ "$command" == "$FAIL_COMMAND" ]]; then exit 17; fi
`,
      { mode: 0o755 },
    );
  }
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

function read(file: string) {
  const path = join(root, file);
  return existsSync(path) && statSync(path).isFile() ? readFileSync(path, "utf8") : "";
}

function verify(failCommand = "", breakReport = "") {
  const result = spawnSync("bash", ["scripts/verify.sh"], {
    cwd: root,
    encoding: "utf8",
    env: {
      NODE_ENV: "test",
      PATH: `${root}:${process.env.PATH}`,
      FAIL_COMMAND: failCommand,
      BREAK_REPORT: breakReport,
    },
  });
  expect(result.error).toBeUndefined();
  expect(result.signal).toBeNull();
  const calls = read("calls").split("\n").filter(Boolean);
  expect(result.stdout.match(/tool output/g) ?? []).toHaveLength(calls.length);
  expect(result.stderr.match(/tool diagnostic/g) ?? []).toHaveLength(calls.length);
  expect(result.stdout).not.toContain("tool diagnostic");
  expect(result.stderr).not.toContain("tool output");
  expect(result.stderr).not.toContain(banner);
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    calls,
    report: read(report),
    latest: read(latest),
  };
}

describe("scripts/verify.sh (#275 HIGH-05)", () => {
  it("runs nine gates once, including both 2c checks and the two-pack runner", () => {
    const run = verify();
    expect(run.status).toBe(0);
    expect(run.calls).toEqual(commands);
    expect(run.stdout).toContain(banner);
    expect(run.latest).toBe(run.report);
    expect(run.report.match(/\| PASS \|/g)).toHaveLength(9);
    expect(run.report).not.toContain("tool output");
    expect(run.report).not.toContain("tool diagnostic");
    expect(run.stderr).not.toContain("FAIL");
    expect(run.report.match(/`[^`]+`/g)).toEqual(commands.map((command) => `\`${command}\``));
  });

  it.each(commands)("stops at %s and reports its real failure", (command) => {
    const run = verify(command);
    expect(run.status).toBe(17);
    expect(run.stdout).not.toContain("FAIL");
    expect(run.stderr).toMatch(/^Gate [\da-z]+: .+ — FAIL \(exit 17\)$/m);
    expect(run.calls).toEqual(commands.slice(0, commands.indexOf(command) + 1));
    expect(run.stdout).not.toContain(banner);
    expect(run.latest).toBe(run.report);
    const row = run.report.split("\n").find((line) => line.includes(`\`${command}\``));
    expect(row).toContain("FAIL (exit 17)");
    expect(row).not.toContain("PASS");
    if (command === "npm run audit:design-system -- --error") {
      expect(run.report).not.toContain("theme:check");
    }
  });

  it("cannot start with an unwritable report", () => {
    mkdirSync(join(root, report));
    const run = verify();
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain(report);
    expect(run.calls).toEqual([]);
    expect(run.stdout).not.toContain(banner);
    expect(run.latest).not.toContain("PASS");
  });

  it("stops when a row cannot be appended, even after a successful command", () => {
    const run = verify("", "npm run lint");
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain(report);
    expect(run.calls).toEqual(commands.slice(0, 2));
    expect(run.stdout).not.toContain(banner);
    expect(read("partial.md")).not.toContain("npm run lint");
    expect(run.latest).not.toContain("PASS");
  });

  it.each(["append", "copy"])(
    "preserves the original gate error if report %s also fails",
    (stage) => {
      if (stage === "copy") {
        writeFileSync(
          join(root, "cp"),
          "#!/usr/bin/env bash\necho publication-error >&2\nexit 23\n",
          { mode: 0o755 },
        );
      }
      const run = verify("npm run lint", stage === "append" ? "npm run lint" : "");
      expect(run.status).toBe(17);
      expect(run.stderr).toContain("FAIL (exit 17)");
      expect(run.stderr).toContain(stage === "copy" ? "publication-error" : report);
      expect(run.calls).toEqual(commands.slice(0, 2));
      expect(run.stdout).not.toContain(banner);
      expect(run.latest).not.toContain("PASS");
    },
  );

  it("propagates a report publication failure instead of printing the banner", () => {
    writeFileSync(join(root, "cp"), "#!/usr/bin/env bash\necho publication-error >&2\nexit 23\n", {
      mode: 0o755,
    });
    const run = verify();
    expect(run.status).toBe(23);
    expect(run.stderr).toContain("publication-error");
    expect(run.stdout).not.toContain("publication-error");
    expect(run.calls).toEqual(commands);
    expect(run.stdout).not.toContain(banner);
    expect(run.latest).not.toContain("PASS");
  });
});
