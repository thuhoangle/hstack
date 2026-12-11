#!/bin/bash
# Prints the times (seconds) at which the picture changes, grouped into bursts.
# Live tickers and carousels also move, so pass a crop to watch only the gesture's region.
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "usage: find-motion.sh <in.mp4> [crop as w:h:x:y fractions, e.g. 1:0.3:0:0.4] [threshold]" >&2
  exit 2
fi
in="$1"
crop="${2:-1:1:0:0}"
threshold="${3:-0.004}"
IFS=: read -r cw ch cx cy <<<"$crop"

ffmpeg -v info -i "$in" \
  -vf "crop=iw*$cw:ih*$ch:iw*$cx:ih*$cy,select='gt(scene\,$threshold)',showinfo" -f null - 2>&1 |
  grep -o "pts_time:[0-9.]*" | cut -d: -f2 |
  awk 'NR==1 {s=$1; p=$1; next} $1-p > 0.5 {printf "%.2f-%.2f\n", s, p; s=$1} {p=$1} END {if (NR) printf "%.2f-%.2f\n", s, p}'
