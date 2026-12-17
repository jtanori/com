import { spawnSync } from "node:child_process";
import {
  chmodSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = resolve("scripts/sandbox/start-minio.sh");
let directory: string;

function launch(root: string, extra: Record<string, string | undefined> = {}) {
  return spawnSync("bash", [script], {
    encoding: "utf8",
    env: {
      ...process.env,
      MINIO_SANDBOX_ROOT: root,
      MINIO_SANDBOX_DATA_DIR: join(directory, "data"),
      ...extra,
    },
  });
}

function privateRoot() {
  const root = join(directory, "cache");
  mkdirSync(root, { mode: 0o700 });
  return root;
}

function binary(root: string) {
  const path = join(root, "minio");
  writeFileSync(path, "untrusted", { mode: 0o700 });
  return path;
}

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "minio-launcher-"));
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

describe.skipIf(process.platform !== "linux" || process.arch !== "x64")(
  "standalone MinIO path security",
  () => {
    it("rechecks an ancestor adopted during recursive creation before downloading", () => {
      const bin = join(directory, "bin");
      mkdirSync(bin);
      const adopted = join(directory, "adopted");
      const root = join(adopted, "cache");
      writeFileSync(
        join(bin, "mkdir"),
        '#!/usr/bin/env bash\n/bin/mkdir "$@"\nif [[ "${!#}" == "$TEST_MINIO_ROOT" ]]; then chmod 777 "$TEST_MINIO_ADOPTED"; fi\n',
        { mode: 0o700 },
      );
      writeFileSync(
        join(bin, "curl"),
        '#!/usr/bin/env bash\necho "unexpected download" >&2\nexit 97\n',
        { mode: 0o700 },
      );
      const result = launch(root, {
        PATH: `${bin}:${process.env.PATH}`,
        TEST_MINIO_ROOT: root,
        TEST_MINIO_ADOPTED: adopted,
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("ancestor writable by others without a sticky bit");
      expect(result.stderr).not.toContain("unexpected download");
    });

    it("rejects a symlink ancestor before using the cache", () => {
      const target = join(directory, "target");
      mkdirSync(target, { mode: 0o700 });
      const linked = join(directory, "linked");
      symlinkSync(target, linked);
      const result = launch(join(linked, "cache"));
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("symlink ancestor");
    });

    it("rejects a symlinked cached binary", () => {
      const root = privateRoot();
      const target = join(directory, "outside-binary");
      writeFileSync(target, "untrusted", { mode: 0o700 });
      symlinkSync(target, join(root, "minio"));
      const result = launch(root);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("symlink");
    });

    it("rejects hard-linked and other-writable cached binaries", () => {
      const root = privateRoot();
      const path = binary(root);
      linkSync(path, join(directory, "linked-binary"));
      const hardLink = launch(root);
      expect(hardLink.status).toBe(1);
      expect(hardLink.stderr).toContain("binary has other hard links");
      rmSync(join(directory, "linked-binary"));
      chmodSync(path, 0o777);
      const writable = launch(root);
      expect(writable.status).toBe(1);
      expect(writable.stderr).toContain("binary writable by others");
    });
  },
);
