#!/usr/bin/env bash
# update_sandbox_vendor.sh — producer side of the sandbox-vendor protocol.
#
# Builds the offline Cargo dependency archive for the current Cargo.lock and
# force-pushes it to the orphan `sandbox-vendor` branch:
#
#   vendor.tar.gz   `cargo vendor` output, tarred with a top-level vendor/
#   sha256sum.txt   sha256 of vendor.tar.gz (and of bin.tar.gz when present)
#   bin.tar.gz      optional, only when BIN_TARBALL_SRC is given
#
# `cargo vendor` must download from crates.io, so this script cannot run
# inside a restricted sandbox where crates.io is TLS-blocked. Run it on a
# host machine, or let .github/workflows/sandbox-vendor.yml run it in CI
# (it triggers on Cargo.lock/Cargo.toml changes landing on the default
# branch, and can be dispatched manually).
#
# Usage:
#   bash scripts/update_sandbox_vendor.sh [--dry-run]
#
# Flags:
#   --dry-run   Build the archive and commit it in a temp repo, print what
#               would be pushed, but do not push.
#   -h, --help  Show this help.
#
# Environment overrides:
#   VENDOR_REMOTE       Remote name for the current repo (default origin) or
#                       a URL/path used directly as the push target.
#   VENDOR_PUSH_URL     Push URL when the plain remote carries no usable
#                       credentials (GitHub Actions sets this from
#                       GITHUB_TOKEN). Never printed by this script.
#   VENDOR_BRANCH       Target branch (default sandbox-vendor).
#   BIN_TARBALL_SRC     Optional prebuilt-binaries tarball to include as
#                       bin.tar.gz on the branch (consumed by
#                       bootstrap_rust_npm.sh when present).
#   KEEP_WORK_DIR       1 to keep the temp work dir for debugging.
#
# When no Cargo.lock exists (this repo before its first Rust workspace), the
# script is a no-op and exits 0 without creating the branch: there is nothing
# to vendor yet, and the CI workflow can be dispatched safely at any time.
#
# Exit codes: 0 = pushed, dry-run built, or documented no-op; 1 = loud
# failure (crates.io unreachable, cargo vendor failed, nothing to commit
# would be suspect, no usable push remote); 2 = bad arguments.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null || printf '%s/..\n' "$SCRIPT_DIR")"
REPO_ROOT="$(cd "$REPO_ROOT" && pwd)"
cd "$REPO_ROOT"

DRY_RUN=0
VENDOR_REMOTE="${VENDOR_REMOTE:-origin}"
VENDOR_BRANCH="${VENDOR_BRANCH:-sandbox-vendor}"
WORK_DIR=""

usage() {
  sed -n '2,43p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

info() { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

cleanup() {
  if [[ -n "$WORK_DIR" && -d "$WORK_DIR" && "${KEEP_WORK_DIR:-}" != "1" ]]; then
    rm -rf "$WORK_DIR"
  elif [[ -n "$WORK_DIR" && -d "$WORK_DIR" ]]; then
    info "Keeping work dir: $WORK_DIR"
  fi
  return 0
}
trap cleanup EXIT

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown argument: %s\n\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done

if [[ ! -f Cargo.lock ]]; then
  info "No Cargo.lock at the repo root; nothing to vendor. Skipping (the sandbox-vendor branch is created by CI once a Cargo.lock lands on the default branch)."
  exit 0
fi

command -v cargo >/dev/null 2>&1 \
  || die "cargo not found on PATH. Run scripts/bootstrap_rust_npm.sh (outside the sandbox) or use a host/CI Rust toolchain first."

# crates.io reachability probe — but a lockfile with no registry/git sources
# (e.g. a path-only workspace) needs no network for `cargo vendor` at all.
if grep -Eq '^source = "(registry|git\+)' Cargo.lock; then
  if ! curl -fsSI --connect-timeout 5 https://index.crates.io/config.json >/dev/null 2>&1; then
    die "crates.io is unreachable from this environment (index.crates.io probe failed). Run this script outside the restricted sandbox or via GitHub Actions (.github/workflows/sandbox-vendor.yml)."
  fi
else
  info "Cargo.lock references no registry/git sources; skipping the crates.io reachability probe."
fi

LOCK_HASH="$(sha256sum Cargo.lock | cut -c1-12)"
WORK_DIR="$(mktemp -d)"
info "Vendoring dependencies for Cargo.lock $LOCK_HASH into $WORK_DIR ..."

cargo vendor "$WORK_DIR/vendor"
# A zero-dependency lockfile vendors nothing and cargo creates no directory.
mkdir -p "$WORK_DIR/vendor"

(cd "$WORK_DIR" && tar -czf vendor.tar.gz vendor)
(cd "$WORK_DIR" && sha256sum vendor.tar.gz > sha256sum.txt)

if [[ -n "${BIN_TARBALL_SRC:-}" ]]; then
  [[ -f "$BIN_TARBALL_SRC" ]] || die "BIN_TARBALL_SRC=$BIN_TARBALL_SRC does not exist"
  cp "$BIN_TARBALL_SRC" "$WORK_DIR/bin.tar.gz"
  (cd "$WORK_DIR" && sha256sum bin.tar.gz >> sha256sum.txt)
  info "Included prebuilt binaries from BIN_TARBALL_SRC as bin.tar.gz."
fi

push_files=(vendor.tar.gz sha256sum.txt)
[[ -f "$WORK_DIR/bin.tar.gz" ]] && push_files+=(bin.tar.gz)

# Temporary repo on an orphan branch holding only the archive artifacts,
# so the main branch is never bloated with vendored sources.
git -C "$WORK_DIR" init -q -b "$VENDOR_BRANCH" 2>/dev/null \
  || { git -C "$WORK_DIR" init -q && git -C "$WORK_DIR" symbolic-ref HEAD "refs/heads/$VENDOR_BRANCH"; }
git -C "$WORK_DIR" config user.name >/dev/null 2>&1 \
  || git -C "$WORK_DIR" config user.name "${VENDOR_GIT_USER_NAME:-sandbox-vendor producer}"
git -C "$WORK_DIR" config user.email >/dev/null 2>&1 \
  || git -C "$WORK_DIR" config user.email "${VENDOR_GIT_USER_EMAIL:-sandbox-vendor-producer@users.noreply.github.com}"

push_url=""
if [[ $DRY_RUN -eq 0 ]]; then
  if [[ -n "${VENDOR_PUSH_URL:-}" ]]; then
    push_url="$VENDOR_PUSH_URL"
  elif [[ "$VENDOR_REMOTE" == *"://"* || "$VENDOR_REMOTE" == /* || "$VENDOR_REMOTE" == *@* ]]; then
    push_url="$VENDOR_REMOTE"
  else
    push_url="$(git config --get "remote.$VENDOR_REMOTE.url" 2>/dev/null || true)"
  fi
  [[ -n "$push_url" ]] \
    || die "no usable push remote: set VENDOR_PUSH_URL, pass VENDOR_REMOTE as a URL/path, or configure remote '$VENDOR_REMOTE' in this repo"
  git -C "$WORK_DIR" remote add origin "$push_url"
fi

git -C "$WORK_DIR" add "${push_files[@]}"
git -C "$WORK_DIR" commit -q -m "chore: update cargo vendor archive for Cargo.lock $LOCK_HASH"

if [[ $DRY_RUN -eq 1 ]]; then
  info "Dry run: built the $VENDOR_BRANCH commit locally (Cargo.lock $LOCK_HASH); not pushing."
  info "Would run: git push --force origin $VENDOR_BRANCH:$VENDOR_BRANCH"
  info "Artifacts: $(printf '%s ' "${push_files[@]}")"
  exit 0
fi

# Canonical form: git push --force origin sandbox-vendor:sandbox-vendor
# (the temp repo's `origin` is the resolved push URL; it is never printed).
git -C "$WORK_DIR" push --force origin "$VENDOR_BRANCH:$VENDOR_BRANCH"
info "Updated $VENDOR_BRANCH branch for Cargo.lock $LOCK_HASH at $VENDOR_REMOTE."
info "Sandbox consumers pick it up with: bash scripts/bootstrap_rust_npm.sh"
