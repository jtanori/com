#!/usr/bin/env bash
# bootstrap_rust_npm.sh — Rust toolchain + offline Cargo dependencies for
# restricted agent sandboxes (e.g. Arena.ai).
#
# Why: in those sandboxes crates.io / static.crates.io / index.crates.io and
# sh.rustup.rs are blocked at the TLS layer, while github.com and
# registry.npmjs.org are reachable. So:
#   1. Toolchain: if rustc/cargo are missing, install the official
#      single-component Rust distributions published on npm as
#      @toolchain-bin/<component>-<version>-<triple> (each tarball ships the
#      standard install.sh) into $HOME/.rust-<version>. rustup is only a
#      fallback for environments where sh.rustup.rs is reachable.
#   2. Dependencies: fetch the `sandbox-vendor` orphan branch from the git
#      remote, verify its vendor.tar.gz against sha256sum.txt, extract it to
#      $HOME/.cargo-vendor-<Cargo.lock sha256[:12]>, and point Cargo at it via
#      a managed block in ${CARGO_HOME:-~/.cargo}/config.toml. The repo itself
#      is never dirtied (no .cargo/config.toml, no vendor/ in the worktree).
#
# Usage:
#   bash scripts/bootstrap_rust_npm.sh [--no-vendor | --vendor-only] [--toolchain]
#
# Flags:
#   --no-vendor    Toolchain only; skip the sandbox-vendor step.
#   --vendor-only  Vendor dependencies only; skip the toolchain step.
#   --toolchain    Force toolchain bootstrap even when no Cargo workspace is
#                  detected at the repo root (see "Workspace gate" below).
#   -h, --help     Show this help.
#
# Environment overrides:
#   RUST_VERSION        Pin the Rust version (e.g. 1.85.0). Default: channel
#                       from rust-toolchain.toml / rust-toolchain, else the
#                       latest @toolchain-bin/rustc-<ver>-x86_64-unknown-linux-gnu
#                       on npm, else the known-good fallback in resolve_rust_version.
#   RUST_PREFIX         Install prefix (default $HOME/.rust-<version>).
#   HOST_TRIPLE         Target triple for npm packages (default from uname).
#   INSTALL_WASM_STD    1/true to also install rust-std for wasm32-unknown-unknown
#                       (auto-detected when a Cargo manifest mentions wasm32).
#   VENDOR_REMOTE       Git remote or URL/path for sandbox-vendor (default origin).
#   VENDOR_BRANCH       Branch name (default sandbox-vendor).
#   VENDOR_DIR          Extract dir (default $HOME/.cargo-vendor-<lockhash12>).
#   CARGO_HOME          Cargo home (default $HOME/.cargo).
#
# Workspace gate: this repository currently has no Cargo workspace. To avoid
# downloading a ~700 MB toolchain for purely non-Rust work, the toolchain step
# is skipped (exit 0, with a notice) when no Cargo.toml / Cargo.lock /
# rust-toolchain.toml exists at the repo root, unless --toolchain is given or
# rustc/cargo are already on PATH. The vendor step likewise exits 0 with a
# notice when there is no Cargo.lock or when origin/sandbox-vendor has not
# been provisioned yet — standalone rustc/rustfmt usage keeps working, and
# online `cargo` use simply remains unavailable inside the sandbox.
#
# Exit codes: 0 = success or documented non-fatal notice; 1 = loud failure
# (toolchain install failed, checksum mismatch, malformed vendor branch or
# cargo config marker block); 2 = bad arguments.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null || printf '%s/..\n' "$SCRIPT_DIR")"
REPO_ROOT="$(cd "$REPO_ROOT" && pwd)"
cd "$REPO_ROOT"

NO_VENDOR=0
VENDOR_ONLY=0
FORCE_TOOLCHAIN=0
VENDOR_REMOTE="${VENDOR_REMOTE:-origin}"
VENDOR_BRANCH="${VENDOR_BRANCH:-sandbox-vendor}"
TOOLCHAIN_BIN_DIR=""

usage() {
  sed -n '2,54p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

info() { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

TMPDIRS=()
register_tmp() { TMPDIRS+=("$1"); }
cleanup_tmp() {
  local d
  local tmp_root="${TMPDIR:-/tmp}"
  for d in "${TMPDIRS[@]:-}"; do
    # Defense in depth: only remove paths this script itself created via
    # mktemp (a direct $TMPDIR/tmp.* entry). Never recurse into TMPDIR.
    case "$d" in
      "$tmp_root"/tmp.*)
        if [[ -e "$d" ]]; then
          rm -rf "$d"
        fi
        ;;
      "")
        ;;
      *)
        warn "refusing to clean up unexpected temp path: $d"
        ;;
    esac
  done
  return 0
}
trap cleanup_tmp EXIT

while [[ $# -gt 0 ]]; do
  case "$1" in
    --no-vendor) NO_VENDOR=1 ;;
    --vendor-only) VENDOR_ONLY=1 ;;
    --toolchain) FORCE_TOOLCHAIN=1 ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown argument: %s\n\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done

if [[ $NO_VENDOR -eq 1 && $VENDOR_ONLY -eq 1 ]]; then
  printf 'error: --no-vendor and --vendor-only are contradictory\n\n' >&2
  usage >&2
  exit 2
fi

# ---------------------------------------------------------------------------
# Detection helpers
# ---------------------------------------------------------------------------

has_rust_workspace() {
  [[ -f Cargo.toml || -f Cargo.lock || -f rust-toolchain.toml || -f rust-toolchain ]]
}

resolve_host_triple() {
  if [[ -n "${HOST_TRIPLE:-}" ]]; then
    printf '%s\n' "$HOST_TRIPLE"
    return 0
  fi
  local arch os
  arch="$(uname -m)"
  os="$(uname -s)"
  case "$arch" in
    x86_64|amd64) arch="x86_64" ;;
    aarch64|arm64) arch="aarch64" ;;
    *) die "unsupported machine architecture '$arch'; set HOST_TRIPLE or use a host-provided toolchain (the @toolchain-bin npm packages cover x86_64/aarch64 Linux)" ;;
  esac
  [[ "$os" == "Linux" ]] || die "the @toolchain-bin npm install path supports Linux hosts only (uname -s = $os); use a host-provided toolchain elsewhere"
  printf '%s-unknown-linux-gnu\n' "$arch"
}

wasm_std_needed() {
  case "${INSTALL_WASM_STD:-}" in
    1|true|TRUE|yes|YES) return 0 ;;
    0|false|FALSE|no|NO) return 1 ;;
  esac
  grep -Rqs --include='Cargo.toml' --include='rust-toolchain.toml' --include='rust-toolchain' \
    'wasm32-unknown-unknown' . \
    --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=target 2>/dev/null
}

# Query the npm registry search API for @toolchain-bin/rustc-<ver>-<triple>
# package names and print the highest matching <ver> (optionally restricted
# to a "major.minor" prefix). Returns 1 when discovery is unavailable.
discover_latest_rust_version() {
  local triple="$1" prefix="${2:-}"
  local json="" names="" versions=""
  command -v curl >/dev/null 2>&1 || return 1
  if ! json="$(curl -fsSL --connect-timeout 10 \
      "https://registry.npmjs.org/-/v1/search?text=@toolchain-bin/rustc-&size=25" 2>/dev/null)"; then
    return 1
  fi
  if command -v jq >/dev/null 2>&1; then
    names="$(printf '%s' "$json" | jq -r '.objects[].package.name' 2>/dev/null || true)"
  elif command -v python3 >/dev/null 2>&1; then
    names="$(printf '%s' "$json" | python3 -c \
      'import json,sys; d=json.load(sys.stdin); print("\n".join(o["package"]["name"] for o in d.get("objects", [])))' \
      2>/dev/null || true)"
  else
    return 1
  fi
  [[ -n "$names" ]] || return 1
  versions="$(printf '%s\n' "$names" \
    | sed -n -E "s|^@toolchain-bin/rustc-([0-9][0-9.]*)-${triple}\$|\1|p" \
    | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' || true)"
  if [[ -n "$prefix" ]]; then
    versions="$(printf '%s\n' "$versions" | awk -v p="$prefix" \
      -v pp="${prefix}." '$0 == p || index($0, pp) == 1' || true)"
  fi
  [[ -n "$versions" ]] || return 1
  printf '%s\n' "$versions" | sort -V | tail -n 1
}

resolve_rust_version() {
  local triple="$1"
  if [[ -n "${RUST_VERSION:-}" ]]; then
    printf '%s\n' "$RUST_VERSION"
    return 0
  fi
  local pinned="" raw=""
  if [[ -f rust-toolchain.toml ]]; then
    raw="$(grep -E '^[[:space:]]*channel[[:space:]]*=' rust-toolchain.toml 2>/dev/null \
      | head -n 1 | sed -E 's/^[^"]*"([^"]+)".*$/\1/' || true)"
    [[ "$raw" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]] && pinned="$raw"
  fi
  if [[ -z "$pinned" && -f rust-toolchain ]]; then
    raw="$(head -n 1 rust-toolchain 2>/dev/null | tr -d '[:space:]' || true)"
    [[ "$raw" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]] && pinned="$raw"
  fi
  if [[ -n "$pinned" ]]; then
    # A two-component pin (e.g. "1.85") names a release train, not an npm
    # package; resolve it to the latest published patch release.
    if [[ "$pinned" =~ ^[0-9]+\.[0-9]+$ ]]; then
      local discovered=""
      discovered="$(discover_latest_rust_version "$triple" "$pinned" || true)"
      if [[ -n "$discovered" ]]; then
        printf '%s\n' "$discovered"
        return 0
      fi
      warn "could not resolve the latest patch release for pinned Rust $pinned from npm; using it as-is (the @toolchain-bin packages are published per full version, e.g. 1.85.0)"
    fi
    printf '%s\n' "$pinned"
    return 0
  fi
  local latest=""
  latest="$(discover_latest_rust_version "$triple" "" || true)"
  if [[ -n "$latest" ]]; then
    printf '%s\n' "$latest"
    return 0
  fi
  warn "npm registry search unavailable; falling back to Rust 1.99.0, a version verified to exist as @toolchain-bin/* on npm (override with RUST_VERSION=<ver>)"
  printf '%s\n' "1.99.0"
}

# Print the first existing install prefix for <version>/<triple>, if any.
find_existing_toolchain() {
  local version="$1" triple="$2" cand
  local candidates=("${RUST_PREFIX:-}" "$HOME/.rust-$version" "$HOME/.rustup/toolchains/$version-$triple")
  for cand in "${candidates[@]}"; do
    if [[ -n "$cand" && -x "$cand/bin/rustc" && -x "$cand/bin/cargo" ]]; then
      printf '%s\n' "$cand"
      return 0
    fi
  done
  return 1
}

# npm tarballs lose the executable bit on some nested binaries (observed on
# lib/rustlib/<triple>/bin/rust-lld, which arrives as -rw-r--r--). Restore it.
fix_executable_permissions() {
  local prefix="$1"
  [[ -d "$prefix/bin" ]] || return 0
  find "$prefix/bin" -maxdepth 1 -type f -exec chmod +x {} + 2>/dev/null || true
  if [[ -d "$prefix/lib/rustlib" ]]; then
    find "$prefix/lib/rustlib" -type f \
      \( -name 'rust-lld' -o -name 'wasm-ld' -o -name 'ld.lld' -o -name 'ld64.lld' \
         -o -name 'lld-link' -o -name 'rust-objcopy' -o -name 'wasm-component-ld' \) \
      -exec chmod +x {} + 2>/dev/null || true
  fi
}

warn_missing_components() {
  local bin_dir="$1" tool
  for tool in rustfmt clippy-driver cargo-clippy; do
    [[ -x "$bin_dir/$tool" ]] || warn "$tool not found in $bin_dir (cargo fmt / cargo clippy will be unavailable; reinstall the toolchain or add the component with rustup)"
  done
}

print_versions() {
  local bin_dir="$1"
  "$bin_dir/rustc" --version
  "$bin_dir/cargo" --version
  [[ -x "$bin_dir/rustfmt" ]] && "$bin_dir/rustfmt" --version || true
  [[ -x "$bin_dir/cargo-clippy" ]] && "$bin_dir/cargo-clippy" --version 2>/dev/null | head -n 1 || true
}

# ---------------------------------------------------------------------------
# Toolchain bootstrap
# ---------------------------------------------------------------------------

install_toolchain_via_npm() {
  local version="$1" triple="$2" prefix="$3"
  local work
  work="$(mktemp -d)"
  register_tmp "$work"

  local names=(
    "@toolchain-bin/rustc-$version-$triple"
    "@toolchain-bin/cargo-$version-$triple"
    "@toolchain-bin/rust-std-$version-$triple"
  )
  local wasm_pkg=""
  if wasm_std_needed; then
    wasm_pkg="@toolchain-bin/rust-std-$version-wasm32-unknown-unknown"
    names+=("$wasm_pkg")
  fi
  names+=(
    "@toolchain-bin/rustfmt-$version-$triple"
    "@toolchain-bin/clippy-$version-$triple"
  )

  info "Installing Rust $version from npm (@toolchain-bin packages) into $prefix ..."
  if ! npm install --prefix "$work/npm" --ignore-scripts --no-audit --no-fund "${names[@]}"; then
    warn "npm install of the @toolchain-bin packages failed (is Rust $version published under @toolchain-bin for $triple?)"
    return 1
  fi

  # Install order matters only in that rustc provides librustc_driver for
  # rustfmt/clippy; sequential single-component install.sh runs merge into
  # one prefix (verified against the 1.99.0 packages).
  local name dir
  for name in "${names[@]}"; do
    dir="$work/npm/node_modules/$name"
    [[ -f "$dir/install.sh" ]] || { warn "missing install.sh in $name"; return 1; }
    info "  install.sh: $name"
    bash "$dir/install.sh" --prefix="$prefix" --disable-ldconfig || return 1
  done
}

install_toolchain_via_rustup() {
  local version="$1"
  command -v curl >/dev/null 2>&1 || return 1
  if ! curl -fsSI --connect-timeout 5 https://sh.rustup.rs >/dev/null 2>&1; then
    warn "sh.rustup.rs is unreachable from this environment; skipping the rustup fallback"
    return 1
  fi
  info "Falling back to rustup (sh.rustup.rs) for Rust $version ..."
  local args=(-y --profile minimal --no-modify-path --component rustfmt,clippy --default-toolchain "$version")
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
    | sh -s -- "${args[@]}" || return 1
  if wasm_std_needed && [[ -x "$HOME/.cargo/bin/rustup" ]]; then
    "$HOME/.cargo/bin/rustup" target add wasm32-unknown-unknown \
      || warn "rustup was unable to add the wasm32-unknown-unknown target"
  fi
}

ensure_toolchain() {
  if command -v rustc >/dev/null 2>&1 && command -v cargo >/dev/null 2>&1; then
    local bin_dir
    bin_dir="$(dirname "$(command -v rustc)")"
    TOOLCHAIN_BIN_DIR="$bin_dir"
    info "Using existing Rust toolchain on PATH: $(rustc --version) / $(cargo --version)"
    warn_missing_components "$bin_dir"
    return 0
  fi

  if ! has_rust_workspace && [[ $FORCE_TOOLCHAIN -eq 0 ]]; then
    info "No Cargo.toml/Cargo.lock/rust-toolchain.toml at the repo root; skipping the Rust toolchain bootstrap."
    info "Pass --toolchain to force installation, or --vendor-only to only manage vendored dependencies."
    return 0
  fi

  local triple version existing="" prefix=""
  triple="$(resolve_host_triple)"
  version="$(resolve_rust_version "$triple")"

  existing="$(find_existing_toolchain "$version" "$triple" || true)"
  if [[ -n "$existing" ]]; then
    prefix="$existing"
    info "Using already-installed Rust $version at $prefix ($("$prefix/bin/rustc" --version))"
  else
    prefix="${RUST_PREFIX:-$HOME/.rust-$version}"
    local ok=0
    if command -v npm >/dev/null 2>&1; then
      install_toolchain_via_npm "$version" "$triple" "$prefix" && ok=1 || true
    else
      warn "npm not found on PATH; cannot install the @toolchain-bin packages"
    fi
    if [[ $ok -eq 0 ]]; then
      install_toolchain_via_rustup "$version" && ok=1 || true
      # rustup installs into ~/.rustup/toolchains/<version>-<triple>, not $prefix.
      existing="$(find_existing_toolchain "$version" "$triple" || true)"
      [[ -n "$existing" ]] && prefix="$existing"
    fi
    [[ $ok -eq 1 ]] || die "could not install Rust $version (tried @toolchain-bin npm packages for $triple, then rustup). Set RUST_VERSION to a version published as @toolchain-bin/* on npm, install Rust on the host, or provision prebuilt binaries via bin.tar.gz on the $VENDOR_BRANCH branch."
  fi

  fix_executable_permissions "$prefix"
  [[ -x "$prefix/bin/rustc" && -x "$prefix/bin/cargo" ]] \
    || die "toolchain install did not produce rustc/cargo in $prefix/bin"
  TOOLCHAIN_BIN_DIR="$prefix/bin"
  info "Rust toolchain ready:"
  print_versions "$prefix/bin"
  warn_missing_components "$prefix/bin"
  info "This script cannot modify your shell's PATH. For this shell run:"
  info "  export PATH=\"$prefix/bin:\$PATH\""
}

# Directory containing the active rustc/cargo binaries, best effort (used for
# the optional bin.tar.gz from sandbox-vendor). Prints nothing if unknown.
resolve_toolchain_bin_dir() {
  if [[ -n "$TOOLCHAIN_BIN_DIR" && -d "$TOOLCHAIN_BIN_DIR" ]]; then
    printf '%s\n' "$TOOLCHAIN_BIN_DIR"
    return 0
  fi
  if command -v rustc >/dev/null 2>&1; then
    dirname "$(command -v rustc)"
    return 0
  fi
  local triple version existing=""
  triple="$(resolve_host_triple 2>/dev/null || true)"
  [[ -n "$triple" ]] || return 1
  version="$(resolve_rust_version "$triple" 2>/dev/null || true)"
  [[ -n "$version" ]] || return 1
  existing="$(find_existing_toolchain "$version" "$triple" || true)"
  [[ -n "$existing" ]] && printf '%s/bin\n' "$existing"
}

# ---------------------------------------------------------------------------
# sandbox-vendor consumer protocol
# ---------------------------------------------------------------------------

# Write/update the managed source-replacement block in the *global* Cargo
# config, preserving every unrelated setting outside the markers. The repo
# worktree is never touched.
write_cargo_config() {
  local vendor_abs="$1"
  local cargo_home="${CARGO_HOME:-$HOME/.cargo}"
  mkdir -p "$cargo_home"
  local cfg="$cargo_home/config.toml"
  [[ -f "$cfg" ]] || : > "$cfg"

  local start='# >>> sandbox-vendor (managed by bootstrap_rust_npm.sh) >>>'
  local end='# <<< sandbox-vendor <<<'
  local starts ends
  starts="$(grep -cF "$start" "$cfg" || true)"
  ends="$(grep -cF "$end" "$cfg" || true)"
  if [[ "$starts" != "$ends" || "$starts" -gt 1 ]]; then
    die "malformed sandbox-vendor marker block in $cfg (start markers: $starts, end markers: $ends); fix or remove those lines manually, then re-run"
  fi

  local tmp
  tmp="$(mktemp)"
  register_tmp "$tmp"
  awk -v s="$start" -v e="$end" \
    '$0 == s {skip = 1; next} $0 == e {skip = 0; next} !skip {print}' \
    "$cfg" > "$tmp"

  local escaped="$vendor_abs"
  escaped="${escaped//\\/\\\\}"
  escaped="${escaped//\"/\\\"}"
  {
    printf '%s\n' "$start"
    printf '[source.crates-io]\n'
    printf 'replace-with = "vendored-sources"\n'
    printf '\n'
    printf '[source.vendored-sources]\n'
    printf 'directory = "%s"\n' "$escaped"
    printf '%s\n' "$end"
  } >> "$tmp"
  mv "$tmp" "$cfg"
  info "Updated $cfg:"
  printf '%s\n' "$start" '[source.crates-io]' 'replace-with = "vendored-sources"' \
    '' '[source.vendored-sources]' "directory = \"$escaped\"" "$end"
}

extract_bin_tarball() {
  local tmp="$1" bin_dir="$2"
  mkdir -p "$bin_dir"
  if tar -tzf "$tmp/bin.tar.gz" 2>/dev/null | grep -Eq '^bin/'; then
    tar -xzf "$tmp/bin.tar.gz" -C "$(dirname "$bin_dir")" --strip-components=1
  else
    tar -xzf "$tmp/bin.tar.gz" -C "$bin_dir"
  fi
  find "$bin_dir" -maxdepth 1 -type f -exec chmod +x {} + 2>/dev/null || true
}

ensure_vendor() {
  if [[ ! -f Cargo.lock ]]; then
    warn "no Cargo.lock at the repo root; nothing to vendor."
    warn "The sandbox-vendor archive is pinned to Cargo.lock — it is provisioned by .github/workflows/sandbox-vendor.yml once a Cargo.lock lands on the default branch (see scripts/update_sandbox_vendor.sh)."
    return 0
  fi

  LOCK_HASH="$(sha256sum Cargo.lock | cut -c1-12)"
  VENDOR_DIR="${VENDOR_DIR:-$HOME/.cargo-vendor-$LOCK_HASH}"
  local vendor_abs
  mkdir -p "$VENDOR_DIR"
  vendor_abs="$(cd "$VENDOR_DIR" && pwd)"
  VENDOR_DIR="$vendor_abs"

  if [[ -d "$VENDOR_DIR/vendor" ]] && [[ -n "$(ls -A "$VENDOR_DIR/vendor" 2>/dev/null)" ]]; then
    info "Vendored dependencies for Cargo.lock $LOCK_HASH already present in $VENDOR_DIR/vendor."
    write_cargo_config "$VENDOR_DIR/vendor"
    info "Use Cargo offline, e.g.: cargo check --workspace --offline"
    return 0
  fi

  if ! git ls-remote --exit-code "$VENDOR_REMOTE" "refs/heads/$VENDOR_BRANCH" >/dev/null 2>&1; then
    warn "$VENDOR_REMOTE/$VENDOR_BRANCH is not provisioned yet."
    warn "Without it, Cargo cannot fetch crates.io dependencies in this sandbox (crates.io is TLS-blocked here), but standalone rustc/rustfmt usage still works."
    warn "A maintainer provisions it by running .github/workflows/sandbox-vendor.yml (Actions → Sandbox Vendor → Run workflow) or scripts/update_sandbox_vendor.sh on a host/CI machine with crates.io access."
    return 0
  fi

  info "Fetching $VENDOR_BRANCH from $VENDOR_REMOTE (Cargo.lock $LOCK_HASH) ..."
  local tmp
  tmp="$(mktemp -d)"
  register_tmp "$tmp"
  mkdir -p "$tmp/repo"
  # Fetch into a throwaway repo so FETCH_HEAD never touches this worktree.
  git -C "$tmp/repo" init -q
  (cd "$tmp/repo" && git fetch --depth=1 "$VENDOR_REMOTE" "refs/heads/$VENDOR_BRANCH")

  git -C "$tmp/repo" cat-file -e FETCH_HEAD:vendor.tar.gz 2>/dev/null \
    || die "branch $VENDOR_REMOTE/$VENDOR_BRANCH exists but contains no vendor.tar.gz; re-provision it with scripts/update_sandbox_vendor.sh"
  git -C "$tmp/repo" show FETCH_HEAD:vendor.tar.gz > "$tmp/vendor.tar.gz"
  [[ -s "$tmp/vendor.tar.gz" ]] || die "vendor.tar.gz extracted from $VENDOR_BRANCH is empty"

  local have_sum=0 have_bin=0
  if git -C "$tmp/repo" cat-file -e FETCH_HEAD:sha256sum.txt 2>/dev/null; then
    git -C "$tmp/repo" show FETCH_HEAD:sha256sum.txt > "$tmp/sha256sum.txt"
    have_sum=1
  fi
  if git -C "$tmp/repo" cat-file -e FETCH_HEAD:bin.tar.gz 2>/dev/null; then
    git -C "$tmp/repo" show FETCH_HEAD:bin.tar.gz > "$tmp/bin.tar.gz"
    have_bin=1
  fi

  if [[ $have_sum -eq 1 ]]; then
    if ! (cd "$tmp" && sha256sum -c sha256sum.txt); then
      die "checksum verification FAILED for the $VENDOR_BRANCH archive (sha256sum -c sha256sum.txt). Refusing to use a tampered or truncated vendor.tar.gz — re-provision with scripts/update_sandbox_vendor.sh."
    fi
    info "Checksum verification passed (sha256sum -c)."
  else
    warn "no sha256sum.txt on $VENDOR_BRANCH; skipping checksum verification (the producer script always writes one — treat this branch as untrusted)"
  fi
  if [[ $have_bin -eq 1 && $have_sum -eq 1 ]] && ! grep -q 'bin\.tar\.gz' "$tmp/sha256sum.txt"; then
    warn "bin.tar.gz is present but not listed in sha256sum.txt; its checksum was not verified"
  fi

  tar -xzf "$tmp/vendor.tar.gz" -C "$VENDOR_DIR"
  [[ -d "$VENDOR_DIR/vendor" ]] || die "vendor.tar.gz did not contain a top-level vendor/ directory; re-provision it with scripts/update_sandbox_vendor.sh"
  info "Extracted vendored sources to $VENDOR_DIR/vendor."

  if [[ $have_bin -eq 1 ]]; then
    local bin_dir=""
    bin_dir="$(resolve_toolchain_bin_dir || true)"
    if [[ -n "$bin_dir" ]]; then
      info "Installing prebuilt binaries from bin.tar.gz into $bin_dir ..."
      extract_bin_tarball "$tmp" "$bin_dir"
    else
      warn "bin.tar.gz present on $VENDOR_BRANCH but no active Rust toolchain bin/ directory was found; skipped (re-run without --vendor-only to install the toolchain first)"
    fi
  fi

  write_cargo_config "$VENDOR_DIR/vendor"
  info "Offline Cargo is ready. Use the --offline flag, e.g.:"
  info "  cargo check --workspace --offline"
  info "  cargo clippy --workspace --offline"
  info "  cargo test --workspace --offline"
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if [[ $VENDOR_ONLY -eq 0 ]]; then
  ensure_toolchain
fi
if [[ $NO_VENDOR -eq 0 ]]; then
  ensure_vendor
fi
info "bootstrap_rust_npm.sh complete."
