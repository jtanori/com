#!/usr/bin/env bash
set -euo pipefail

# Real MinIO for sandbox integration gates; not a replacement for Compose/CI.
# The codeload mirror contains the unmodified upstream binary. Its SHA-256 is
# pinned to the official minio/minio release asset, and checked before execution.
ROOT="${MINIO_SANDBOX_ROOT:-/tmp/commerce-minio}"
BINARY="$ROOT/minio"
DATA_DIR="${MINIO_SANDBOX_DATA_DIR:-$ROOT/data}"
MIRROR_COMMIT="909459802e6a8f31085c4e436eeae41ba58e06eb"
RELEASE="RELEASE.2023-08-23T10-07-06Z"
SHA256="4741cb61cbcd5fa2c1d63f3e7c511e6e8ba4a93e448fb9a4c29e754ed2923dff"

if [[ "$(uname -s)/$(uname -m)" != "Linux/x86_64" ]]; then
  echo "This sandbox MinIO fallback is for Linux/x86_64 only; use Docker Compose elsewhere." >&2
  exit 1
fi

mkdir -p "$ROOT" "$DATA_DIR"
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
  chmod 755 "$temporary"
  mv "$temporary" "$BINARY"
  rm -f "$archive"
  trap - EXIT
fi

printf '%s  %s\n' "$SHA256" "$BINARY" | sha256sum --check --status || {
  echo "MinIO checksum mismatch at $BINARY; refusing to execute it ($RELEASE)." >&2
  exit 1
}

export MINIO_ROOT_USER="${MINIO_ROOT_USER:-commerce}"
export MINIO_ROOT_PASSWORD="${MINIO_ROOT_PASSWORD:-commerce-dev}"
export MINIO_API_CORS_ALLOW_ORIGIN="${MINIO_API_CORS_ALLOW_ORIGIN:-http://localhost:3000,http://127.0.0.1:3000}"

exec "$BINARY" server \
  --address "127.0.0.1:${MINIO_SANDBOX_PORT:-9002}" \
  --console-address "127.0.0.1:${MINIO_SANDBOX_CONSOLE_PORT:-9003}" \
  "$DATA_DIR"
