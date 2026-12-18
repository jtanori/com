# Provisioning tools in a restricted sandbox

For **Chromium, PostgreSQL, Mailpit or S3** (project services), the single
source of truth is [Sandbox Toolchains](SANDBOX-TOOLCHAINS.md) — start with
its [mandatory setup](SANDBOX-TOOLCHAINS.md#mandatory-sandbox-tooling-setup)
and service map. This guide covers only general sandbox provisioning
(channels, isolation, memory) and the verified standalone-tool catalog; it
intentionally does not restate project service setup. For other missing
binaries, check the [verified catalog](#verified-package-registry-catalog)
before searching.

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

## Project service binaries

Canonical and mandatory in a sandbox:
[Sandbox Toolchains — Mandatory sandbox tooling setup](SANDBOX-TOOLCHAINS.md#mandatory-sandbox-tooling-setup)
(run via `scripts/sandbox/bootstrap-tools.sh`). This guide does not restate
project service steps; the evaluated-and-rejected alternatives
(`node_modules` vendoring, pinned Node provisioning) and their evidence live
with that decision in the toolchains guide.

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
observed result and limits. Recheck stale entries before relying on them.
Project service recipes/tooling live canonically in
[Sandbox Toolchains](SANDBOX-TOOLCHAINS.md) (single source of truth); keep
only general provisioning principles and standalone catalog entries here.
