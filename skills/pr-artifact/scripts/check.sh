#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "usage: check.sh <page.html> [--shots]" >&2
  echo "  probes 500px and 1100px for content wider than the page; --shots also saves light/dark screenshots" >&2
  echo "  exit 0 ok, 1 overflow found, 2 usage or no Chrome, 3 probe did not report" >&2
  exit 2
}
[[ $# -ge 1 && $1 == *.html && -f $1 ]] || usage
page=$(cd "$(dirname "$1")" && pwd -P)/$(basename "$1")
shots=${2:-}
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
[[ -x $chrome ]] || {
  echo "check: Chrome not found at $chrome; set CHROME=/path/to/chrome" >&2
  exit 2
}

work=$(mktemp -d "${TMPDIR:-/tmp}/pr-artifact-check.XXXXXX")
trap 'rm -rf "$work"' EXIT

# The probe goes into a temporary copy only; the published page stays script-free.
probe='<script>addEventListener("load",()=>setTimeout(()=>{const w=innerWidth,out=[];
for(const el of document.body.querySelectorAll("*")){if(el.closest("svg,pre,.table-wrap,figure,nav"))continue;
const r=el.getBoundingClientRect();if(r.width&&r.right>w+1)out.push(Math.round(r.right-w)+"px "+el.tagName.toLowerCase()+
(el.className&&typeof el.className==="string"?"."+el.className.split(" ")[0]:"")+" top "+Math.round(r.top));}
const d=document.documentElement;if(d.scrollWidth>w+1)out.unshift(Math.round(d.scrollWidth-w)+"px page");
document.title="PROBE|"+out.slice(0,20).join("|");},300));</script>'
PROBE=${probe//$'\n'/} perl -0pe 's#</body>#$ENV{PROBE}</body>#' "$page" >"$work/probe.html"

run() { "$chrome" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$work/profile" "$@" 2>/dev/null; }

status=0
for width in 500 1100; do
  title=$(run --window-size="$width,1400" --virtual-time-budget=3000 --dump-dom "file://$work/probe.html" |
    grep -o '<title>PROBE|[^<]*</title>' || true)
  if [[ -z $title ]]; then
    echo "check: probe did not report at ${width}px" >&2
    exit 3
  fi
  findings=${title#<title>PROBE|}
  findings=${findings%</title>}
  if [[ -n $findings ]]; then
    echo "overflow at ${width}px:"
    tr '|' '\n' <<<"$findings" | sed 's/^/  /'
    status=1
  fi
done
((status == 0)) && echo "ok: nothing wider than the page at 500px or 1100px"

if [[ $shots == --shots ]]; then
  dir=${TMPDIR:-/tmp}/pr-artifact-shots/$(basename "${page%.html}")
  mkdir -p "$dir"
  for spec in light:1:1100 dark:0:1100 light:1:500 dark:0:500; do
    IFS=: read -r theme scheme width <<<"$spec"
    run --window-size="$width,2400" --blink-settings=preferredColorScheme="$scheme" \
      --screenshot="$dir/$theme-$width.png" "file://$page" >/dev/null
    echo "$dir/$theme-$width.png"
  done
fi
exit "$status"
