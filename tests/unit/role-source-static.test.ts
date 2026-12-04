import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

/**
 * ISS-124 static guards (Test requirements → "Static"):
 *
 * 1. No hard-coded `role === "admin"` / `role !== "admin"` remains in server
 *    authorization paths. Every such check became an `isStaff`/capability
 *    check; the single intentional exception is `assertAdmin` itself, which
 *    exists only for code that genuinely means "exactly admin".
 * 2. No `role` is read from `formData` outside the user-management
 *    target-role validation (the one form field that is data, never authority).
 *
 * If a future change adds a hit, it must either use the capability/staff
 * helpers or be added to the allowlist below with a written justification.
 */

const SRC_DIR = path.resolve(process.cwd(), "src");

/** Intentional, documented exceptions: file (repo-relative, forward slashes) → max hits. */
const ADMIN_LITERAL_ALLOWLIST: Record<string, number> = {
  // assertAdmin: the strict-"admin" guard itself (guards.ts documents that
  // staff intent must use assertStaff/isStaff instead).
  "src/modules/authorization/guards.ts": 1,
};

const FORMDATA_ROLE_ALLOWLIST: Record<string, number> = {
  // updateUserRoleAction: the ONLY role-like form field in the app. It is the
  // *target* role, validated against the isUserRole allowlist and the actor's
  // capabilities inside changeUserRole (ISS-124 security invariant).
  "src/app/actions/portal.ts": 1,
};

function walkSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(fullPath, out);
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      out.push(fullPath);
    }
  }
  return out;
}

/** Strip line comments and JSDoc so documentation mentions don't count as code. */
function stripComments(source: string): string {
  return source
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      return !(trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*"));
    })
    .join("\n");
}

function countHits(source: string, pattern: RegExp): number {
  return source.match(pattern)?.length ?? 0;
}

describe("Role source-of-truth static guards (ISS-124)", () => {
  const files = walkSourceFiles(SRC_DIR);

  it("scans a non-trivial number of source files", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("has no hard-coded admin-role literals outside the documented allowlist", () => {
    const pattern = /\brole\s*[!=]==\s*"admin"/g;
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
      const hits = countHits(stripComments(fs.readFileSync(file, "utf8")), pattern);
      const allowed = ADMIN_LITERAL_ALLOWLIST[rel] ?? 0;
      if (hits > allowed) {
        violations.push(`${rel}: ${hits} hit(s), allowlisted ${allowed}`);
      }
    }

    expect(violations, `unintentional hard-coded admin-role checks:\n${violations.join("\n")}`).toEqual(
      []
    );
  });

  it("reads a role from formData only in the user-management target-role validation", () => {
    const pattern = /formData\.get\(\s*["']role["']\s*\)/g;
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
      const hits = countHits(stripComments(fs.readFileSync(file, "utf8")), pattern);
      const allowed = FORMDATA_ROLE_ALLOWLIST[rel] ?? 0;
      if (hits > allowed) {
        violations.push(`${rel}: ${hits} hit(s), allowlisted ${allowed}`);
      }
    }

    expect(violations, `role read from formData outside target-role validation:\n${violations.join("\n")}`).toEqual(
      []
    );
  });

  it("keeps the auth-authority invariant: roles resolve via session/DB helpers, not request payloads", () => {
    // The registration API schema must not accept a role field.
    const registerRoute = fs.readFileSync(
      path.join(SRC_DIR, "app/api/v1/auth/register/route.ts"),
      "utf8"
    );
    const schemaBody = registerRoute.match(/const RegisterSchema = z\.object\(\{([\s\S]*?)\}\);/);
    expect(schemaBody, "RegisterSchema not found in register route").toBeTruthy();
    expect(schemaBody?.[1]).not.toMatch(/\brole\b/);
    expect(registerRoute).not.toMatch(/input\.role/);

    // The public registration helper hard-codes the customer role.
    const authSession = fs.readFileSync(
      path.join(SRC_DIR, "modules/identity/auth-session.ts"),
      "utf8"
    );
    expect(authSession).toMatch(/role:\s*"customer"/);
  });
});