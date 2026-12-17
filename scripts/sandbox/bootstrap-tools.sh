#!/usr/bin/env bash
# bootstrap-tools.sh — one-command provisioning of this project's sandbox
# service binaries (PostgreSQL, Chromium, s3rver) from npm.
#
# Why: in the restricted Arena sandbox there is no Docker and no apt access,
# and Playwright's CDN (cdn.playwright.dev) is TLS-blocked — but
# registry.npmjs.org is reachable. The binaries therefore come from npm
# packages that bundle them (@embedded-postgres/linux-x64,
# @sparticuz/chromium, s3rver). This script is the mandatory setup defined
# canonically in docs/guides/SANDBOX-TOOLCHAINS.md ("Mandatory sandbox
# tooling setup") and automates the §§1-2,5 recipes. It pins those packages,
# installs them once into a stable tools dir, smoke-tests each binary, and
# writes the shell env + local Playwright config the guides describe — so a
# fresh sandbox takes minutes, not a re-derivation of the recipe.
#
# What it does NOT do (deliberately):
#   - start any service, initdb a data directory, migrate, or seed anything
#     (stateful; follow SANDBOX-TOOLCHAINS §§2-5 and check port ownership);
#   - provision Node itself (the sandbox Node satisfies engines >=20.9.0; no
#     clean allowed-host route to a pinned Node was found — see
#     SANDBOX-ENVIRONMENT.md. A major-version mismatch with .nvmrc warns);
#   - touch .env.local, playwright.config.ts, or any tracked file. It writes
#     only under the tools dir, plus the gitignored playwright.local.config.ts
#     (never overwriting an existing one).
#
# Usage:
#   bash scripts/sandbox/bootstrap-tools.sh [--check] [--only a,b] [--force]
#                                           [--no-playwright-config]
#
# Flags:
#   --check                 Verify only: report OK/MISSING per tool, write
#                           nothing, exit 1 if anything is missing/stale.
#   --only postgres,chromium,s3rver
#                           Provision/check a subset (default: all three).
#   --force                 Reinstall even when a tool already passes.
#   --no-playwright-config  Skip generating playwright.local.config.ts.
#   -h, --help              Show this help.
#
# Environment overrides:
#   SANDBOX_TOOLS_DIR     Install root
#                         (default ${XDG_CACHE_HOME:-$HOME/.cache}/commerce-sandbox).
#   EMBEDDED_POSTGRES_VERSION  npm pin (default 16.16.0-beta.19, PG16 = CI major).
#   SPARTICUZ_CHROMIUM_VERSION npm pin (default 158.0.0 -> Chromium 158.0.8127.0).
#   S3RVER_VERSION        npm pin (default 3.7.1, same as start-s3rver-stub.sh).

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null || printf '%s/../..\n' "$SCRIPT_DIR")"
REPO_ROOT="$(cd "$REPO_ROOT" && pwd)"
cd "$REPO_ROOT"

TOOLS_DIR="${SANDBOX_TOOLS_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/commerce-sandbox}"
POSTGRES_PIN="${EMBEDDED_POSTGRES_VERSION:-16.16.0-beta.19}"
CHROMIUM_PIN="${SPARTICUZ_CHROMIUM_VERSION:-158.0.0}"
S3RVER_PIN="${S3RVER_VERSION:-3.7.1}"

CHECK_ONLY=0
FORCE=0
WRITE_PLAYWRIGHT_CONFIG=1
ONLY=""

usage() {
  sed -n '2,43p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

info() { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --check) CHECK_ONLY=1 ;;
    --force) FORCE=1 ;;
    --no-playwright-config) WRITE_PLAYWRIGHT_CONFIG=0 ;;
    --only)
      [[ $# -ge 2 ]] || { printf 'error: --only needs a value\n\n' >&2; usage >&2; exit 2; }
      ONLY="$2"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown argument: %s\n\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done

ALL_TOOLS=(postgres chromium s3rver)
SELECTED=()
if [[ -n "$ONLY" ]]; then
  IFS=',' read -r -a _only_parts <<< "$ONLY"
  for _t in "${_only_parts[@]}"; do
    case " ${ALL_TOOLS[*]} " in
      *" $_t "*) SELECTED+=("$_t") ;;
      *) die "unknown tool '$_t' (expected one of: postgres, chromium, s3rver)" ;;
    esac
  done
else
  SELECTED=("${ALL_TOOLS[@]}")
fi

pin_for() {
  case "$1" in
    postgres) printf '%s\n' "$POSTGRES_PIN" ;;
    chromium) printf '%s\n' "$CHROMIUM_PIN" ;;
    s3rver) printf '%s\n' "$S3RVER_PIN" ;;
  esac
}

tool_dir() {
  # s3rver's dir is named s3-stub: it is the root start-s3rver-stub.sh uses
  # by default (it also holds the stub's data/), so both scripts share it.
  case "$1" in
    s3rver) printf '%s/s3-stub\n' "$TOOLS_DIR" ;;
    *) printf '%s/%s\n' "$TOOLS_DIR" "$1" ;;
  esac
}
marker_for() { printf '%s/.provisioned-version\n' "$(tool_dir "$1")"; }

pg_bin() { printf '%s\n' "$(tool_dir postgres)/npm/node_modules/@embedded-postgres/linux-x64/native/bin"; }
chromium_bin() { printf '%s\n' "$(tool_dir chromium)/bin/chromium"; }
chromium_libs() { printf '%s\n' "$(tool_dir chromium)/libs/lib"; }
s3rver_bin() { printf '%s\n' "$(tool_dir s3rver)/node_modules/.bin/s3rver"; }

# --- Node gate -------------------------------------------------------------
# The sandbox Node is used as-is (see header). Fail only when it cannot run
# this project at all (< engines >=20.9.0); warn on .nvmrc major mismatch.
check_node() {
  command -v node >/dev/null 2>&1 || die "node not found on PATH; this sandbox is expected to ship Node (see SANDBOX-ENVIRONMENT.md)"
  command -v npm >/dev/null 2>&1 || die "npm not found on PATH"
  local ver major minor
  ver="$(node --version)"                       # e.g. v22.22.3
  major="$(printf '%s' "$ver" | sed -E 's/^v([0-9]+).*/\1/')"
  minor="$(printf '%s' "$ver" | sed -E 's/^v[0-9]+\.([0-9]+).*/\1/')"
  if [[ "$major" -lt 20 || ( "$major" -eq 20 && "$minor" -lt 9 ) ]]; then
    die "Node >=20.9.0 required (package.json engines), found $ver"
  fi
  local expected=""
  [[ -f .nvmrc ]] && expected="$(tr -d '[:space:]' < .nvmrc)"
  if [[ -n "$expected" && "$major" != "$expected" ]]; then
    warn "Node $ver differs from .nvmrc ($expected) / CI (20.x); engines (>=20.9.0) are satisfied, but native-dependency or runtime differences are possible — record the version in your evidence"
  else
    info "Node $ver / npm $(npm --version) (engines satisfied)"
  fi
}

# --- Smoke tests -------------------------------------------------------------
smoke_postgres() {
  local bin; bin="$(pg_bin)"
  [[ -x "$bin/postgres" && -x "$bin/initdb" ]] || return 1
  "$bin/postgres" --version 2>/dev/null | grep -q "PostgreSQL) ${POSTGRES_PIN%%.*}\."
}
smoke_chromium() {
  local bin libs; bin="$(chromium_bin)"; libs="$(chromium_libs)"
  [[ -x "$bin" && -d "$libs" ]] || return 1
  LD_LIBRARY_PATH="$libs" "$bin" --version 2>/dev/null | grep -q '^Chromium '
}
smoke_s3rver() {
  local bin; bin="$(s3rver_bin)"
  [[ -x "$bin" ]] || return 1
  "$bin" --version 2>/dev/null | grep -q "$S3RVER_PIN"
}
smoke_for() {
  case "$1" in
    postgres) smoke_postgres ;;
    chromium) smoke_chromium ;;
    s3rver) smoke_s3rver ;;
  esac
}

tool_ok() {
  local tool="$1"
  [[ -f "$(marker_for "$tool")" ]] || return 1
  [[ "$(cat "$(marker_for "$tool")")" == "$(pin_for "$tool")" ]] || return 1
  smoke_for "$tool"
}

# --- Installers --------------------------------------------------------------
npm_install_into() {
  # $1 = prefix dir, $2 = package@version
  mkdir -p "$1"
  npm install --prefix "$1" --ignore-scripts --no-audit --no-fund "$2"
}

remove_tool_dir() {
  # Guarded: only ever the three known tool dirs directly under TOOLS_DIR.
  local tool="$1" dir; dir="$(tool_dir "$tool")"
  case "$tool" in
    postgres|chromium|s3rver) ;;
    *) die "refusing to remove unknown tool dir: $dir" ;;
  esac
  case "$dir" in
    "$TOOLS_DIR"/*) rm -rf "$dir" ;;
    *) die "refusing to remove path outside tools dir: $dir" ;;
  esac
}

install_postgres() {
  local prefix; prefix="$(tool_dir postgres)/npm"
  info "Installing @embedded-postgres/linux-x64@$POSTGRES_PIN ..."
  npm_install_into "$prefix" "@embedded-postgres/linux-x64@$POSTGRES_PIN"
  # The package's postinstall (hydrate-symlinks.js) creates the SONAME
  # symlinks (libicui18n.so.60 -> .so.60.2, ...) its binaries need via
  # RUNPATH $ORIGIN/../lib. --ignore-scripts skips it, so run it explicitly.
  local pkg="$prefix/node_modules/@embedded-postgres/linux-x64"
  [[ -f "$pkg/scripts/hydrate-symlinks.js" ]] \
    || die "embedded-postgres layout changed: scripts/hydrate-symlinks.js missing under $pkg (see SANDBOX-TOOLCHAINS §8)"
  node "$pkg/scripts/hydrate-symlinks.js"
}

install_chromium() {
  local prefix; prefix="$(tool_dir chromium)/npm"
  info "Installing @sparticuz/chromium@$CHROMIUM_PIN ..."
  npm_install_into "$prefix" "@sparticuz/chromium@$CHROMIUM_PIN"
  local pkg="$prefix/node_modules/@sparticuz/chromium"
  local bin_dir libs_dir
  bin_dir="$(tool_dir chromium)/bin"
  libs_dir="$(tool_dir chromium)/libs"
  mkdir -p "$bin_dir" "$libs_dir"
  # 158.x is ESM-only: dynamic-import build/index.js and let executablePath()
  # extract chromium + sibling .so files into TMPDIR (= our bin dir, so the
  # layout the binary expects is preserved — copy the whole dir, not one file).
  info "Extracting Chromium into $bin_dir ..."
  TMPDIR="$bin_dir" node --input-type=module -e '
    const [pkg] = process.argv.slice(1);
    const Chromium = (await import(pkg + "/build/index.js")).default;
    await Chromium.executablePath();
  ' "$pkg" || die "Chromium extraction failed (package layout changed? see SANDBOX-TOOLCHAINS §8)"
  [[ -x "$bin_dir/chromium" ]] || die "Chromium extraction did not produce $bin_dir/chromium"
  # NSS/NSPR libraries ship brotli-compressed in the same package.
  info "Decompressing bundled libraries into $libs_dir ..."
  node -e '
    const fs = require("fs"), zlib = require("zlib");
    const [src, dst] = process.argv.slice(1);
    fs.writeFileSync(dst, zlib.brotliDecompressSync(fs.readFileSync(src)));
  ' "$pkg/bin/al2023.tar.br" "$(tool_dir chromium)/al2023.tar"
  tar -xf "$(tool_dir chromium)/al2023.tar" -C "$libs_dir"
}

install_s3rver() {
  # Layout matches start-s3rver-stub.sh (node_modules at the stub root) so
  # the stub reuses this install instead of reinstalling under /tmp.
  local root; root="$(tool_dir s3rver)"
  info "Installing s3rver@$S3RVER_PIN into $root ..."
  mkdir -p "$root"
  if [[ ! -f "$root/package.json" ]]; then
    (cd "$root" && npm init -y >/dev/null)
  fi
  (cd "$root" && npm install --ignore-scripts --no-audit --no-fund "s3rver@$S3RVER_PIN")
}

install_tool() {
  local tool="$1"
  if [[ $FORCE -eq 0 ]] && tool_ok "$tool"; then
    info "$tool: already provisioned ($(pin_for "$tool")) — skipping (use --force to reinstall)"
    return 0
  fi
  if [[ -e "$(tool_dir "$tool")" ]]; then
    warn "$tool: existing install is missing/stale; reinstalling"
    remove_tool_dir "$tool"
  fi
  case "$tool" in
    postgres) install_postgres ;;
    chromium) install_chromium ;;
    s3rver) install_s3rver ;;
  esac
  mkdir -p "$(tool_dir "$tool")"
  printf '%s\n' "$(pin_for "$tool")" > "$(marker_for "$tool")"
  smoke_for "$tool" || die "$tool installed but failed its smoke test; see SANDBOX-TOOLCHAINS §8 (package layouts change) and re-run with --force after fixing"
  info "$tool: OK ($(pin_for "$tool"))"
}

# --- Generated env + Playwright config ---------------------------------------
write_env_file() {
  local env_file="$TOOLS_DIR/env.sh"
  {
    printf '# Generated by scripts/sandbox/bootstrap-tools.sh — source me, do not edit.\n'
    printf '# Tools root: %s\n' "$TOOLS_DIR"
    # One entry per *installed* tool (not just this run's selection), so a
    # later `--only` run never strips another tool's exports from env.sh.
    for tool in "${ALL_TOOLS[@]}"; do
      tool_ok "$tool" || continue
      case "$tool" in
        postgres)
          printf 'export PGBIN=%q\n' "$(pg_bin)"
          printf 'export PATH=%q:"$PATH"\n' "$(pg_bin)"
          printf 'export DATABASE_URL=%q\n' "postgres://commerce@localhost:5433/commerce"
          printf 'export DATABASE_URL_UNPOOLED=%q\n' "postgres://commerce@localhost:5433/commerce"
          ;;
        chromium)
          printf 'export SANDBOX_CHROMIUM_BIN=%q\n' "$(chromium_bin)"
          printf 'export SANDBOX_CHROMIUM_LIBS=%q\n' "$(chromium_libs)"
          printf 'export LD_LIBRARY_PATH=%q:"${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"\n' "$(chromium_libs)"
          ;;
        s3rver)
          printf 'export SANDBOX_S3RVER_BIN=%q\n' "$(s3rver_bin)"
          ;;
      esac
    done
  } > "$env_file"
  info "Wrote $env_file (source it for PGBIN / PATH / Chromium paths)"
}

json_quote() {
  node -e 'console.log(JSON.stringify(process.argv[1]))' "$1"
}

write_playwright_config() {
  local target="$REPO_ROOT/playwright.local.config.ts"
  if [[ -e "$target" ]]; then
    warn "$target already exists; leaving it untouched"
    return 0
  fi
  local exec_json libs_json
  exec_json="$(json_quote "$(chromium_bin)")"
  libs_json="$(json_quote "$(chromium_libs)")"
  cat > "$target" <<EOF
// GENERATED by scripts/sandbox/bootstrap-tools.sh — local sandbox only.
// Gitignored: never commit this file (it hardcodes sandbox Chromium paths).
// Standalone on purpose: do NOT spread playwright.config.ts (its webServer
// block changes behaviour under CI=true). See docs/guides/SANDBOX-TOOLCHAINS.md §§1,4.
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
    screenshot: "off",
    video: "off", // @sparticuz/chromium ships no ffmpeg binary
    launchOptions: {
      executablePath: $exec_json,
      // Never add --single-process or --no-zygote (see SANDBOX-TOOLCHAINS §1).
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
      env: {
        ...process.env,
        LD_LIBRARY_PATH: $libs_json + (process.env.LD_LIBRARY_PATH ? ":" + process.env.LD_LIBRARY_PATH : ""),
      },
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
EOF
  info "Wrote $target (gitignored local Playwright config)"
}

print_next_steps() {
  info ""
  info "Tools ready under $TOOLS_DIR. This script started no services; next steps per the canonical guide (docs/guides/SANDBOX-TOOLCHAINS.md):"
  for tool in "${SELECTED[@]}"; do
    case "$tool" in
      postgres)
        info "  Postgres: source env.sh, then initdb/start per §2 (binaries: initdb, pg_ctl, postgres — no psql/createdb)"
        ;;
      chromium)
        info "  E2E: LD_LIBRARY_PATH is set by env.sh / the generated local config; run: npx playwright test --config=playwright.local.config.ts"
        ;;
      s3rver)
        info "  S3 stub: scripts/sandbox/start-s3rver-stub.sh (reuses this install; starts the server)"
        ;;
    esac
  done
  info "  Full CI env file: SANDBOX-TOOLCHAINS §4 (align it with the env: block in ci.yml)"
}

# --- Main ----------------------------------------------------------------------
check_node

if [[ $CHECK_ONLY -eq 1 ]]; then
  failures=0
  for tool in "${SELECTED[@]}"; do
    if tool_ok "$tool"; then
      info "$tool: OK ($(pin_for "$tool"))"
    else
      warn "$tool: MISSING or stale (pin $(pin_for "$tool")) under $(tool_dir "$tool")"
      failures=1
    fi
  done
  [[ $failures -eq 0 ]] || die "tool check failed — run: bash scripts/sandbox/bootstrap-tools.sh$( [[ ${#SELECTED[@]} -lt ${#ALL_TOOLS[@]} ]] && printf ' --only %s' "${SELECTED[*]}" )"
  info "All selected tools OK."
  exit 0
fi

for tool in "${SELECTED[@]}"; do
  install_tool "$tool"
done

write_env_file
for tool in "${SELECTED[@]}"; do
  if [[ "$tool" == "chromium" && $WRITE_PLAYWRIGHT_CONFIG -eq 1 ]]; then
    write_playwright_config
  fi
done
print_next_steps
