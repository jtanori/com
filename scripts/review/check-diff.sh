#!/usr/bin/env bash
# Read-only heuristic: compare final working files with HEAD or a PR merge base.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
base=HEAD
if (( $# > 1 )); then echo 'Usage: review:diff [base-ref]' >&2; exit 2; fi
if (( $# )); then
  ref=$(git rev-parse --verify --end-of-options "$1^{commit}")
  base=$(git merge-base HEAD "$ref")
fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
paths=(src tests/e2e)
git diff --no-renames --name-only -z "$base" -- "${paths[@]}" > "$tmp/files"
git ls-files --others --exclude-standard -z -- "${paths[@]}" >> "$tmp/files"
failed=0
while IFS= read -r -d '' file; do
  [[ -f $file && ! -L $file && $file =~ \.[cm]?[jt]sx?$ ]] || continue
  if git cat-file -e "$base:$file" 2>/dev/null; then
    git --literal-pathspecs diff --no-color --no-ext-diff --no-textconv --unified=0 "$base" -- "$file" > "$tmp/patch"
    awk '/^@@/ {hunk=1} hunk && /^\+/ {print substr($0,2)}' "$tmp/patch" > "$tmp/added"
  else
    cat "$file" > "$tmp/added"
  fi
  if [[ $file == tests/e2e/* ]]; then
    if grep -Eq 'waitForTimeout[[:space:]]*\(' "$tmp/added"; then
      echo "ERROR $file: replace waitForTimeout with a deterministic wait" >&2
      failed=1
    fi
  elif [[ ! $file =~ \.(test|spec)\. && $file != */__tests__/* ]]; then
    if grep -Eq 'console\.(log|warn|error)[[:space:]]*\(' "$tmp/added"; then
      echo "ERROR $file: remove console.log/warn/error or use approved logging" >&2
      failed=1
    fi
    directive="^[[:space:]]*['\"]use client['\"]"
    if grep -Eq "$directive" "$file" && grep -Eq 'process\.env' "$file" && grep -Eq "process\.env|$directive" "$tmp/added"; then
      echo "WARNING $file: review process.env usage at the client boundary" >&2
    fi
  fi
done < "$tmp/files"
if (( failed )); then exit 1; fi
echo 'Diff hygiene passed (heuristics only; inspect the full diff).'
