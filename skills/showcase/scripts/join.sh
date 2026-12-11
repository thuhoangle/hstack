#!/bin/bash
# Joins showcase videos in order with a 0.4 s crossfade between each pair.
set -euo pipefail

if [ $# -lt 3 ]; then
  echo "usage: join.sh <out.mp4> <a.mp4> <b.mp4> [more.mp4 ...]" >&2
  exit 2
fi
out="$1"
shift
fade=0.4

inputs=()
filter=""
prev="[0:v]"
offset=0
i=0
for f in "$@"; do
  inputs+=(-i "$f")
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  if [ "$i" -gt 0 ]; then
    filter+="${prev}[$i:v]xfade=transition=fade:duration=$fade:offset=${offset}[x$i];"
    prev="[x$i]"
  fi
  offset=$(echo "$offset + $d - $fade" | bc)
  i=$((i + 1))
done

ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filter}${prev}format=yuv420p[v]" -map "[v]" \
  -c:v libx264 -crf 20 -preset slow -movflags +faststart "$out"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$out"
