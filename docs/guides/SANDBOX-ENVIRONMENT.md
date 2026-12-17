# Provisioning tools in a restricted sandbox

For **Chromium, PostgreSQL, Mailpit or S3**, start with the
[service map](SANDBOX-TOOLCHAINS.md#service-map). For other missing binaries,
check the [verified catalog](#verified-package-registry-catalog) before searching.

## Check before installing

Run `bash scripts/sandbox/probe-environment.sh` from the repository root.
It reads local resources and PATH without installing, contacting registries or
starting services. Missing from PATH does not mean absent: check project binaries,
caches and existing services. `npm run doctor` checks the standard Docker stack;
`npm run verify` checks the project. The probe replaces neither.

Observed here on 2026-12-15: Debian 12 x86_64, two CPUs, 3.8 GiB RAM, no swap,
2 GiB `/dev/shm`, GCC/G++ and Make installed. Recheck each session. Host totals
may exceed cgroup limits; the probe also reports readable root cgroup v2 limits.

## Choose a distribution channel

1. Prefer a working local tool or the repository recipe. **Sudo does not grant
   network access.** Here apt indexes were empty and Debian mirrors outside the
   allowlist. Don't change system configuration to fix an inaccessible download.
2. Check `registry.npmjs.org`, `pypi.org` and `files.pythonhosted.org` for trusted,
   pinned artifacts matching CPU, libc and runtime ABI. Inspect npm contents with
   `npm pack --dry-run --ignore-scripts NAME@VERSION`. Prefer a package containing
   the binary to a wrapper fetching it in postinstall. Disabling scripts prevents
   that fetch but does not make a wrapper functional or its payload safe.
3. `github.com`, `api.github.com` and `codeload.github.com` are also accessible.
   A release URL can redirect to `release-assets.githubusercontent.com` or
   `objects.githubusercontent.com`, outside this list. A source archive from
   `https://codeload.github.com/OWNER/REPO/tar.gz/COMMIT` can supply files actually
   committed at that revision (including binaries or language data), **not**
   release attachments. Check for LFS pointers and omitted submodules. Verify
   provenance, checksums and licensing before use. Build from source only if
   headers, dependencies and build-time downloads are available too.
4. Smoke-test the required behavior, not just `--version`. A substitute proves
   only what it implements: DuckDB cannot establish PostgreSQL migration parity.
   Record the failing step, coverage gap and required CI or provider check rather
   than weakening a gate.

## Isolate tools and diagnose loading

Use a fresh `TOOLS=$(mktemp -d) || exit 1` in a disposable shell. Keep its path
for subsequent commands (new shells lose variables). Do not edit project manifests,
install globally or commit artifacts. Stop only your own processes and remove only
owned temporary files. Expect `/tmp` to disappear on reset.

- npm: `npm install --prefix "$TOOLS/npm" --ignore-scripts --no-audit --no-fund NAME@VERSION`.
  Check `node_modules/.bin` under that prefix or the package's own binary path.
- Wheels: `python3 -m pip install --target "$TOOLS/py" --only-binary=:all: NAME==VERSION`.
  `PATH="$TOOLS/py/bin:$PATH"` finds installed commands. `PYTHONPATH="$TOOLS/py"`
  enables imports. Python entry-point wrappers may need **both**; some wheels put
  native programs inside the module rather than `bin`. Inspect before assuming a
  command name or that Python is unnecessary. Use separate targets for unrelated tools.
- For `Exec format error` compare `uname -m` with `readelf -h BINARY`. For an
  existing file that reports `No such file or directory`, inspect its shebang or
  ELF interpreter (`readelf -l BINARY`). Inspect dependencies with `readelf -d`;
  use `ldd` only on trusted binaries.
- For `not found`, inspect matching trusted npm payloads or unpacked wheels with
  `find "$TOOLS" -name '*.so*'`. Some manylinux wheels bundle libraries under
  `*.libs`, but system dependencies may be omitted and bundled names rewritten.
  Check SONAME, architecture, symbol versions and transitive dependencies. Preserve
  relative paths and scope `LD_LIBRARY_PATH="$TOOLS/libs" /path/to/program` to one
  invocation using the actual compatible library directory. Never alias incompatible
  versions or replace system libc; choose a compatible build instead.

## Project service binaries: one-command provisioning

The project's sandbox fallbacks in [Sandbox Toolchains](SANDBOX-TOOLCHAINS.md)
(PostgreSQL §2, Chromium §1, s3rver §5) were manual `/tmp` recipes re-derived
per session. They are now scripted:

```bash
bash scripts/sandbox/bootstrap-tools.sh            # install + smoke-test
bash scripts/sandbox/bootstrap-tools.sh --check    # verify only (exit 1 if missing/stale)
bash scripts/sandbox/bootstrap-tools.sh --only postgres,chromium
source ~/.cache/commerce-sandbox/env.sh            # PGBIN, DATABASE_URL, Chromium paths
```

It installs three pinned npm packages into
`${SANDBOX_TOOLS_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/commerce-sandbox}`
(PostgreSQL 16.16 via `@embedded-postgres/linux-x64`, Chromium 158 via
`@sparticuz/chromium`, `s3rver@3.7.1` shared with `start-s3rver-stub.sh`),
smoke-tests the real binaries (PostgreSQL `initdb` boot + query, Chromium
launch via Playwright, s3rver `--version`), and writes `env.sh` plus the
gitignored standalone `playwright.local.config.ts` (never overwriting an
existing one). Two gotchas the script encodes, both verified 2026-12-17:
embedded-postgres needs its `hydrate-symlinks.js` postinstall run explicitly
(an `--ignore-scripts` install fails with `libicui18n.so.60` missing), and
`@sparticuz/chromium` 158 is ESM-only and extracts sibling `.so` files next
to the binary — keep the extracted directory together. The script starts no
services, inits no database, and migrates nothing; §§2-5 of the toolchains
guide still govern starting services and evidence limits. FFmpeg is not
provisioned: no project code uses it (catalog fixture only).

Evaluated and rejected for this stack (2026-12-17):

- **Vendoring `node_modules` on an orphan branch** (the crates.io analogue):
  unnecessary — `registry.npmjs.org` is reachable here, and a cold `npm ci`
  measured ~16s for the 752 MB tree. A tarball would also lock in
  platform-native binaries (sharp, esbuild, SWC) sight-unseen.
- **Provisioning a pinned Node**: the sandbox Node 22 satisfies
  `engines >=20.9.0` (`.nvmrc`/CI use 20; the bootstrap warns on the major
  mismatch). No `@toolchain-bin/node-*` exists on npm, `nodejs.org` is
  TLS-blocked, and nodejs GitHub releases carry no binary assets (404
  probe) — so accept the sandbox Node and record its version as evidence.

## Memory budgeting

Finish the production build **before** launching the server and browser. Keep
required services running, stop unused owned workers, and reduce Playwright
concurrency (`--workers=1`) under pressure. If needed, try
`NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=1536" npm run build`.
This limits V8 old space per process, not total RSS; it can cause heap failures.
Check `df -h /dev/shm /tmp`: the Chromium recipe uses `--disable-dev-shm-usage`
to use temporary storage instead of constrained shared memory, not as a RAM cap.
Exit 137 suggests SIGKILL, not proof of OOM. Compare readable cgroup
`memory.events` counters before and after, check logs and rule out timeouts.

## Verified package registry catalog

Linux x86_64 smoke tests, 2026-12-15. Run each example with a fresh `TOOLS`
as above. These pins document evidence, not production dependency recommendations.

**Ruff CLI via wheel** — native command on PATH; expected `All checks passed!`.

```bash
python3 -m pip install --target "$TOOLS/py" --only-binary=:all: ruff==0.11.12
echo 'x = 1' | PATH="$TOOLS/py/bin:$PATH" ruff check -
```

**DuckDB via wheel** — Python import and embedded SQL; expected `[(45,)]`.

```bash
python3 -m pip install --target "$TOOLS/py" --only-binary=:all: --no-deps duckdb==1.4.3
PYTHONPATH="$TOOLS/py" python3 -c 'import duckdb; print(duckdb.sql("select sum(i) from range(10) t(i)").fetchall())'
```

**FFmpeg via npm** — legacy build for synthetic fixtures only, not untrusted input.
Expected 4,410 frames at 44,100 Hz.

```bash
npm install --prefix "$TOOLS/npm" --ignore-scripts --no-audit --no-fund @ffmpeg-installer/linux-x64@4.1.0
"$TOOLS/npm/node_modules/@ffmpeg-installer/linux-x64/ffmpeg" -v error -f lavfi -i sine=duration=0.1 "$TOOLS/test.wav"
python3 -c 'import sys,wave; w=wave.open(sys.argv[1]); print(w.getnframes(), w.getframerate())' "$TOOLS/test.wav"
```

When adding a tool, record date, platform, exact package, isolated command,
observed result and limits. Recheck stale entries before relying on them. Keep
multi-step service recipes in [Sandbox Toolchains](SANDBOX-TOOLCHAINS.md).
