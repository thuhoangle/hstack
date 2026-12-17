#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "usage: build.sh <page.md> [--check]" >&2
  exit 2
}
[[ $# -ge 1 && $1 == *.md && -f $1 ]] || usage
src=$1
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
assets=$(cd "$here/../assets" && pwd -P)
out=${src%.md}.html

command -v pandoc >/dev/null || {
  echo "build: pandoc not found; install with: brew install pandoc" >&2
  exit 2
}

sections=$(awk '/^(```|~~~)/ {fence = !fence} !fence && /^## / {n++} END {print n + 0}' "$src")
toc=()
((sections >= 3)) && toc=(--toc --toc-depth=2)

pandoc "$src" \
  -f markdown+gfm_auto_identifiers-implicit_figures-smart \
  -t html5 --standalone --section-divs --wrap=preserve \
  --template="$assets/template.html" \
  --lua-filter="$assets/blocks.lua" \
  --syntax-highlighting=none \
  ${toc[@]+"${toc[@]}"} \
  -o "$out"

if grep -qi '<script' "$out"; then
  echo "build: $out contains <script>; GitHub artifacts never run it, so the page must not depend on it" >&2
  exit 1
fi

echo "$out"
if [[ ${2:-} == --check ]]; then exec "$here/check.sh" "$out"; fi
