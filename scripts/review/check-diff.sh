#!/usr/bin/env bash
# Inspect the index and working tree independently; optionally include committed PR changes.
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
failed=0
scan() {
  local snapshot=$1 file content
  shift
  git diff --no-renames --diff-filter=AMT --name-only -z "$@" -- "${paths[@]}" > "$tmp/files"
  while IFS= read -r -d '' file; do
    [[ $file =~ \.[cm]?[jt]sx?$ ]] || continue
    if [[ $snapshot == index ]]; then
      git show ":$file" > "$tmp/index"
      content=$tmp/index
    else
      [[ -f $file && ! -L $file ]] || continue
      content=$file
    fi
    git --literal-pathspecs diff --no-renames --no-color --no-ext-diff --no-textconv --unified=0 "$@" -- "$file" > "$tmp/patch"
    awk '/^@@/ {hunk=1} hunk && /^\+/ {print substr($0,2)}' "$tmp/patch" > "$tmp/added"
    inspect "$snapshot" "$file" "$content"
  done < "$tmp/files"
}

inspect() {
  local label="$1: $2" file=$2 content=$3 directive
  if [[ $file == tests/e2e/* ]]; then
    if grep -Eq 'waitForTimeout[[:space:]]*\(' "$tmp/added"; then
      echo "ERROR $label: replace waitForTimeout with a deterministic wait" >&2
      failed=1
    fi
  elif [[ ! $file =~ \.(test|spec)\. && $file != */__tests__/* ]]; then
    if grep -Eq 'console\.log[[:space:]]*\(|(^|[^[:alnum:]_$])debugger([;[:space:]]|$)' "$tmp/added"; then
      echo "ERROR $label: remove console.log or debugger" >&2
      failed=1
    fi
    if grep -Eq 'console\.(warn|error)[[:space:]]*\(' "$tmp/added"; then
      echo "WARNING $label: check diagnostic necessity and redaction" >&2
    fi
    directive="^[[:space:]]*['\"]use client['\"]"
    if grep -Eq "$directive" "$content" && grep -Eq 'process\.env' "$content" && grep -Eq "process\.env|$directive" "$tmp/added"; then
      echo "WARNING $label: review process.env usage at the client boundary" >&2
    fi
  fi
}

scan index --cached "$base"
scan working-tree
git ls-files --others --exclude-standard -z -- "${paths[@]}" > "$tmp/files"
while IFS= read -r -d '' file; do
  [[ -f $file && ! -L $file && $file =~ \.[cm]?[jt]sx?$ ]] || continue
  cat "$file" > "$tmp/added"
  inspect untracked "$file" "$file"
done < "$tmp/files"
if (( failed )); then exit 1; fi
echo 'Diff hygiene passed (heuristics only; inspect the full diff).'
