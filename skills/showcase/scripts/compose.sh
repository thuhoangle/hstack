#!/bin/bash
# Puts a before and an after clip side by side under the layers frame.py drew in <work_dir>.
# Both clips start together; the shorter one holds its last frame. Ends with a 1.2 s hold.
set -euo pipefail

if [ $# -lt 4 ]; then
  echo "usage: compose.sh <work_dir> <before.mp4> <after.mp4> <out.mp4> [slowStart-slowEnd]" >&2
  exit 2
fi
work="$1"
before="$2"
after="$3"
out="$4"
slow="${5:-}"
for f in "$work/overlay.png" "$work/slowmo-tag.png" "$work/geometry.env"; do
  [ -f "$f" ] || {
    echo "missing $f: run frame.py on $work first" >&2
    exit 1
  }
done
# shellcheck source=/dev/null
source "$work/geometry.env"

dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
longest=$(printf '%s\n%s\n' "$(dur "$before")" "$(dur "$after")" | sort -n | tail -1)
total=$(echo "$longest + 1.2" | bc)

tag="[t3]null[v]"
if [ -n "$slow" ]; then
  tag="[t3][4:v]overlay=0:0:enable='between(t,${slow%-*},${slow#*-})'[v]"
fi

ffmpeg -v error -y \
  -f lavfi -i "color=c=${BG}:s=${CANVAS_W}x${CANVAS_H}:r=60" \
  -i "$before" -i "$after" -i "$work/overlay.png" -i "$work/slowmo-tag.png" \
  -filter_complex "\
[1:v]scale=$SCREEN_W:$SCREEN_H,tpad=stop_mode=clone:stop_duration=30[b];\
[2:v]scale=$SCREEN_W:$SCREEN_H,tpad=stop_mode=clone:stop_duration=30[a];\
[0:v][b]overlay=${LEFT_X}:${SCREEN_TOP}[t1];[t1][a]overlay=${RIGHT_X}:${SCREEN_TOP}[t2];\
[t2][3:v]overlay=0:0[t3];$tag" \
  -map "[v]" -t "$total" -r 60 -pix_fmt yuv420p -c:v libx264 -crf 20 -preset slow -movflags +faststart "$out"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$out"
