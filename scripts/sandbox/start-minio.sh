#!/usr/bin/env bash
set -euo pipefail
umask 077

# Real MinIO for sandbox integration gates; not a replacement for Compose/CI.
# The codeload mirror contains the unmodified upstream binary. Its SHA-256 is
# pinned to the official minio/minio release asset, and checked before execution.
ROOT=$(realpath -ms -- "${MINIO_SANDBOX_ROOT:-/tmp/commerce-minio}")
BINARY="$ROOT/minio"
DATA_DIR=$(realpath -ms -- "${MINIO_SANDBOX_DATA_DIR:-$ROOT/data}")
MIRROR_COMMIT="909459802e6a8f31085c4e436eeae41ba58e06eb"
RELEASE="RELEASE.2023-08-23T10-07-06Z"
SHA256="4741cb61cbcd5fa2c1d63f3e7c511e6e8ba4a93e448fb9a4c29e754ed2923dff"
USER_ID=$(id -u)

if [[ "$(uname -s)/$(uname -m)" != "Linux/x86_64" ]]; then
  echo "This sandbox MinIO fallback is for Linux/x86_64 only; use Docker Compose elsewhere." >&2
  exit 1
fi

unsafe() {
  echo "Refusing unsafe MinIO path: $1 ($2)." >&2
  exit 1
}

# The final directory must be ours and never writable by another principal.
# Ancestors must also be trusted: a writable, non-sticky parent could replace
# an otherwise private child; a sticky parent must be owned by us or root.
check_parents() {
  local path parent owner mode required=${2:-false}
  path=$(realpath -ms -- "$1")
  parent=$(dirname -- "$path")
  while [[ "$parent" != "$path" ]]; do
    [[ ! -L "$parent" ]] || unsafe "$parent" "symlink ancestor"
    if [[ ! -d "$parent" ]]; then
      if [[ -e "$parent" || "$required" == true ]]; then
        unsafe "$parent" "ancestor missing or not a directory"
      fi
      path=$parent
      parent=$(dirname -- "$path")
      continue
    fi
    owner=$(stat -c '%u' -- "$parent")
    mode=$(stat -c '%a' -- "$parent")
    if [[ "$owner" != "$USER_ID" && "$owner" != 0 ]]; then
      unsafe "$parent" "ancestor owned by another user"
    fi
    if (( (8#$mode & 0022) != 0 && (8#$mode & 01000) == 0 )); then
      unsafe "$parent" "ancestor writable by others without a sticky bit"
    fi
    path=$parent
    parent=$(dirname -- "$path")
  done
}

ensure_private_directory() {
  local path=$1 owner mode
  [[ ! -L "$path" ]] || unsafe "$path" "symlink"
  check_parents "$path"
  if [[ -e "$path" && ! -d "$path" ]]; then unsafe "$path" "not a directory"; fi
  if [[ ! -e "$path" ]]; then mkdir -p -- "$path"; fi
  # mkdir -p may have adopted a newly created ancestor; never skip its check.
  check_parents "$path" true
  [[ ! -L "$path" && -d "$path" ]] || unsafe "$path" "not a real directory"
  owner=$(stat -c '%u' -- "$path")
  mode=$(stat -c '%a' -- "$path")
  [[ "$owner" == "$USER_ID" ]] || unsafe "$path" "directory owned by another user"
  if (( (8#$mode & 0022) != 0 )); then unsafe "$path" "directory writable by others"; fi
  chmod 700 -- "$path"
}

ensure_private_directory "$ROOT"
ensure_private_directory "$DATA_DIR"
[[ "$DATA_DIR" != "$ROOT" ]] || unsafe "$DATA_DIR" "data and executable roots must differ"
if [[ -L "$BINARY" ]]; then unsafe "$BINARY" "symlink"; fi
if [[ -e "$BINARY" && ! -f "$BINARY" ]]; then unsafe "$BINARY" "not a regular file"; fi
if [[ ! -f "$BINARY" ]]; then
  archive=$(mktemp "$ROOT/.archive-XXXXXX")
  temporary=$(mktemp "$ROOT/.binary-XXXXXX")
  trap 'rm -f "$archive" "$temporary"' EXIT
  curl -fsSL --retry 2 --max-time 180 \
    "https://codeload.github.com/kr-avavilin/minio-binary/tar.gz/$MIRROR_COMMIT" \
    -o "$archive"
  tar -xOzf "$archive" "minio-binary-$MIRROR_COMMIT/minio" > "$temporary"
  printf '%s  %s\n' "$SHA256" "$temporary" | sha256sum --check --status || {
    echo "MinIO checksum mismatch; refusing to execute the download ($RELEASE)." >&2
    exit 1
  }
  chmod 700 "$temporary"
  mv -T -- "$temporary" "$BINARY"
  rm -f "$archive"
  trap - EXIT
fi

[[ ! -L "$BINARY" && -f "$BINARY" ]] || unsafe "$BINARY" "not a regular file"
# Keep one opened inode for validation and execution. A path replacement after
# opening cannot change what is checksum-verified or executed.
exec 3<"$BINARY"
[[ -f /proc/self/fd/3 && ! -L "$BINARY" ]] || unsafe "$BINARY" "not a regular file"
path_identity=$(stat -c '%d:%i' -- "$BINARY")
fd_identity=$(stat -Lc '%d:%i' -- /proc/self/fd/3)
[[ "$path_identity" == "$fd_identity" ]] || unsafe "$BINARY" "path changed while opening"
owner=$(stat -Lc '%u' -- /proc/self/fd/3)
mode=$(stat -Lc '%a' -- /proc/self/fd/3)
links=$(stat -Lc '%h' -- /proc/self/fd/3)
[[ "$owner" == "$USER_ID" ]] || unsafe "$BINARY" "binary owned by another user"
if (( (8#$mode & 0022) != 0 )); then unsafe "$BINARY" "binary writable by others"; fi
[[ "$links" == 1 ]] || unsafe "$BINARY" "binary has other hard links"
chmod 700 -- /proc/self/fd/3
# Recheck the executable ancestry after a possible download and before execution.
check_parents "$ROOT" true
check_parents "$DATA_DIR" true
printf '%s  %s\n' "$SHA256" /proc/self/fd/3 | sha256sum --check --status || {
  echo "MinIO checksum mismatch at $BINARY; refusing to execute it ($RELEASE)." >&2
  exit 1
}

export MINIO_ROOT_USER="${MINIO_ROOT_USER:-commerce}"
export MINIO_ROOT_PASSWORD="${MINIO_ROOT_PASSWORD:-commerce-dev}"
export MINIO_API_CORS_ALLOW_ORIGIN="${MINIO_API_CORS_ALLOW_ORIGIN:-http://localhost:3000,http://127.0.0.1:3000}"

exec -a "$BINARY" /proc/self/fd/3 server \
  --address "127.0.0.1:${MINIO_SANDBOX_PORT:-9002}" \
  --console-address "127.0.0.1:${MINIO_SANDBOX_CONSOLE_PORT:-9003}" \
  "$DATA_DIR"
