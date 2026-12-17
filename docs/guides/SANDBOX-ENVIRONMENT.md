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

## Rust and offline Cargo dependencies

Restricted agent sandboxes (e.g. Arena.ai) block `crates.io`,
`static.crates.io`, `index.crates.io` and `sh.rustup.rs` at the TLS layer
while allowing `github.com` and `registry.npmjs.org`. Rust therefore uses the
**`sandbox-vendor` orphan-branch protocol**: the toolchain comes from npm,
and `cargo vendor` output travels on a separate `sandbox-vendor` git branch
(never on `main`), produced outside the sandbox.

Audit snapshot, 2026-12-17 (this sandbox): `https://index.crates.io/config.json`
and `https://sh.rustup.rs` both fail with curl exit 35 (`SSL_ERROR_SYSCALL`);
`github.com` and `registry.npmjs.org` answer normally; `rustc`/`cargo` were
absent from `PATH`; `git ls-remote --heads origin sandbox-vendor` returned
nothing (branch not provisioned). This repo had no `Cargo.toml`/`Cargo.lock`
at audit time — a Next.js app — so the branch is intentionally absent until
the first lockfile lands on the default branch (see lifecycle below).

### Consumer: `scripts/bootstrap_rust_npm.sh`

Run once per sandbox session (`npm run rust:bootstrap` is the same thing):

```bash
./scripts/bootstrap_rust_npm.sh                 # toolchain + vendored deps
./scripts/bootstrap_rust_npm.sh --no-vendor     # toolchain only
./scripts/bootstrap_rust_npm.sh --vendor-only   # vendored deps only
./scripts/bootstrap_rust_npm.sh --toolchain     # force toolchain even without a Cargo workspace
```

Toolchain step (skipped when `rustc`+`cargo` are already on `PATH`, and — to
avoid a ~700 MB download for non-Rust work — skipped with a notice when no
`Cargo.toml`/`Cargo.lock`/`rust-toolchain.toml` exists at the repo root,
unless `--toolchain` is passed):

1. Resolve the version: `$RUST_VERSION`, else the `channel` in
   `rust-toolchain.toml`/`rust-toolchain` (a two-component pin such as `1.85`
   is resolved to its latest published patch), else the latest
   `@toolchain-bin/rustc-<ver>-<host-triple>` found via the npm registry
   search API, else the verified fallback `1.99.0`.
2. `npm install --ignore-scripts` the single-component packages
   `@toolchain-bin/{rustc,cargo,rust-std-<host>,rustfmt,clippy}-<ver>-<triple>`
   (each tarball is the official Rust component distribution, `install.sh`
   included), plus `rust-std-<ver>-wasm32-unknown-unknown` when a Cargo
   manifest/`rust-toolchain.toml` mentions `wasm32-unknown-unknown` or
   `INSTALL_WASM_STD=1`. Verified published for 1.99.0 on 2026-12-17
   (package sizes ≈150/15/51/35/3/7 MB; the per-component npm _package_
   versions differ — e.g. cargo is `0.100.0` — the Rust version is in the
   package _name_, which is what gets pinned).
3. Run each package's `install.sh --prefix=$HOME/.rust-<ver> --disable-ldconfig`
   in the order rustc, cargo, rust-std, rustfmt, clippy (sequential
   single-component installs merge into one prefix; rustfmt/clippy need
   rustc's `librustc_driver`). Then `chmod +x` the prefix `bin/*` and nested
   `lib/rustlib/*/bin/{rust-lld,wasm-ld,ld.lld,ld64.lld,lld-link,rust-objcopy,wasm-component-ld}`
   — npm tarballs strip the executable bit there (observed: `rust-lld`
   arrived `-rw-r--r--`). If npm cannot provide the version, the script
   falls back to `rustup` when `sh.rustup.rs` is reachable, else fails loudly.
4. The script prints `export PATH="$HOME/.rust-<ver>/bin:$PATH"` for the
   current shell; scripts cannot modify a parent shell's `PATH`. Re-running
   in a fresh shell reuses the existing install.

Vendor step (skipped with `--no-vendor`; exit 0 with a notice when there is
no `Cargo.lock`, or when the branch below does not exist yet):

1. `LOCK_HASH="$(sha256sum Cargo.lock | cut -c1-12)"`;
   `VENDOR_DIR="${VENDOR_DIR:-$HOME/.cargo-vendor-$LOCK_HASH}"` — one extract
   dir per lockfile, so a changed lockfile never reuses a stale vendor tree.
2. `git ls-remote --exit-code "$VENDOR_REMOTE" "refs/heads/$VENDOR_BRANCH"`
   (`VENDOR_REMOTE=${VENDOR_REMOTE:-origin}`,
   `VENDOR_BRANCH=${VENDOR_BRANCH:-sandbox-vendor}`; a local path also works,
   which is how the protocol is tested offline). Absent ⇒ notice, exit 0.
3. Present ⇒ `git fetch --depth=1 "$VENDOR_REMOTE" "refs/heads/$VENDOR_BRANCH"`
   into a throwaway repo (the worktree and its `FETCH_HEAD` are untouched),
   extract `FETCH_HEAD:vendor.tar.gz` (and `sha256sum.txt` / `bin.tar.gz` when
   present) to a temp dir, verify `sha256sum -c` — mismatch aborts before
   anything is extracted or configured — then extract into `$VENDOR_DIR` and
   confirm `$VENDOR_DIR/vendor` exists. If the branch also carries
   `bin.tar.gz`, its checksum is verified the same way and its binaries are
   installed (`chmod +x`) into the active toolchain's `bin/`.
4. Write/update the managed block in `${CARGO_HOME:-$HOME/.cargo}/config.toml`,
   preserving all unrelated settings outside the markers (a malformed marker
   pair is a loud error, not a guess):

   ```toml
   # >>> sandbox-vendor (managed by bootstrap_rust_npm.sh) >>>
   [source.crates-io]
   replace-with = "vendored-sources"

   [source.vendored-sources]
   directory = "<expanded $VENDOR_DIR>/vendor"
   # <<< sandbox-vendor <<<
   ```

5. Use Cargo offline from then on: `cargo check --workspace --offline`,
   `cargo clippy --workspace --offline`, `cargo test --workspace --offline`.

Verified 2026-12-17 against a simulated bare remote in `/tmp`: extraction,
checksum pass, idempotent re-run (single marker block), tampered
`vendor.tar.gz` rejected with exit 1 and nothing extracted/configured,
missing branch exits 0, and a real vendored crate compiled with
`cargo check/clippy/test --offline` using only the extracted tree; the
script-driven npm toolchain install produced working
`rustc/cargo 1.99.0`, `rustfmt`, and `clippy`. The `wasm32` std package's
existence was verified on npm; a wasm-target build was not exercised.

### Producer: `scripts/update_sandbox_vendor.sh` + workflow

`cargo vendor` needs crates.io, so the archive is produced outside the
sandbox — by a developer/host or by `.github/workflows/sandbox-vendor.yml`
(checkout → ensure Rust → the same script; triggers on `workflow_dispatch`
and on pushes to `main`/`master` touching `**/Cargo.lock`, `**/Cargo.toml`,
the workflow, or the producer script; `contents: write`).

The producer fails fast when `index.crates.io` is unreachable (“Run this
script outside the restricted sandbox or via GitHub Actions”) — unless the
lockfile references no registry/git sources, in which case no network is
needed. It then runs `cargo vendor "$WORK_DIR/vendor"`, creates
`vendor.tar.gz` (top-level `vendor/`) and `sha256sum.txt`, commits them (plus
`bin.tar.gz` when `BIN_TARBALL_SRC` is set) on a temp orphan
`sandbox-vendor` repo as
`chore: update cargo vendor archive for Cargo.lock <sha256[:12]>`, and
force-pushes `sandbox-vendor:sandbox-vendor`. `--dry-run` builds and commits
locally without pushing. With no `Cargo.lock` it is a no-op (exit 0), so the
workflow can be dispatched safely before any Rust workspace exists; the
branch appears with the first real lockfile on the default branch.

### Caveats and troubleshooting

- **Pinned to `Cargo.lock`.** Adding/upgrading a `crates.io` dependency
  inside the sandbox will not fetch it — refresh `sandbox-vendor` via the
  workflow (merge the lockfile change to the default branch, or dispatch it)
  or from a host. A new lock hash automatically selects a new
  `$VENDOR_DIR`; delete stale `~/.cargo-vendor-*` dirs freely.
- **Checksum mismatch** means the branch archive is truncated/tampered or
  was produced by something other than the producer — re-provision it; do not
  bypass `sha256sum -c`.
- **`PATH` does not persist** across sandbox shells: re-run the bootstrap
  (fast when the toolchain/vendor tree already exist) or export the printed
  `PATH` line in your session env file.
- **Pinned version not on npm:** `@toolchain-bin/*` exists only for versions
  someone published (1.99.0 at audit time). Set `RUST_VERSION` to a published
  version, relax the `rust-toolchain.toml` pin, install Rust on the host, or
  provision binaries via `bin.tar.gz` on the branch.
- Do not commit a repo-local `.cargo/config.toml` source replacement or a
  `vendor/` tree aimed at this protocol — the global managed block is the
  mechanism, and the worktree stays clean.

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
