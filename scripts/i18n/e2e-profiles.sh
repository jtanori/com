#!/usr/bin/env bash
# Standalone local/CI regression matrix, NOT a replacement for release smoke.
# The five builds share .next and :3000. Run serially, with the bilingual
# starter last so subsequent default browser/pack checks get a matching build.
set -euo pipefail
cd "$(dirname "$0")/../.."

profile() (
  export NEXT_PUBLIC_STOREFRONT_LOCALES="$1" NEXT_PUBLIC_LOCALE_PREFIX="$2"
  printf '\n--> Storefront locales: %s, prefix: %s\n' "$1" "$2"
  npm run build
  npm run test:e2e -- tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0
)

profile en always
profile en never
profile es-MX always
profile es-MX never
profile en,es-MX always
