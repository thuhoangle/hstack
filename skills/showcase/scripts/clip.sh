#!/bin/bash
# Cuts segments from one or more takes into a single clip, played in order.
# Each segment is <in.mp4>:<start>:<duration>, with :slow appended to play it at half speed.
# Prints where each slow segment sits in the output, for compose.sh's slow-motion tag.
set -euo pipefail

if [ $# -lt 2 ]; then
  echo "usage: clip.sh <out.mp4> <in.mp4>:<start>:<dur>[:slow] ..." >&2
  exit 2
fi
out="$1"
shift

inputs=()
filters=""
labels=""
t=0
slow_spans=""
i=0
for seg in "$@"; do
  IFS=: read -r file start dur mode <<<"$seg"
  [ -f "$file" ] || {
    echo "no such take: $file" >&2
    exit 1
  }
  inputs+=(-i "$file")
  speed=1
  [ "${mode:-}" = "slow" ] && speed=2
  filters+="[$i:v]trim=start=$start:duration=$dur,setpts=$speed*(PTS-STARTPTS),fps=60,scale=590:-2[s$i];"
  labels+="[s$i]"
  played=$(echo "$dur * $speed" | bc)
  [ "$speed" = 2 ] && slow_spans+="slow $(printf '%.2f' "$t")-$(printf '%.2f' "$(echo "$t + $played" | bc)")"$'\n'
  t=$(echo "$t + $played" | bc)
  i=$((i + 1))
done

ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filters}${labels}concat=n=$i:v=1[v]" \
  -map "[v]" -r 60 -c:v libx264 -pix_fmt yuv420p -crf 22 -movflags +faststart "$out"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$out"
printf '%s' "$slow_spans"
