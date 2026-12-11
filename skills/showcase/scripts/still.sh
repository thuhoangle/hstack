#!/bin/bash
# Puts a before and an after screenshot into the phone screens frame.py drew in <work_dir>,
# as one PNG the size of the frame. Screenshots are stretched to the screen box, like compose.sh does.
set -euo pipefail

if [ $# -ne 4 ]; then
  echo "usage: still.sh <work_dir> <before.png> <after.png> <out.png>" >&2
  exit 2
fi
work="$1"
before="$2"
after="$3"
out="$4"
for f in "$work/overlay.png" "$work/geometry.env" "$before" "$after"; do
  [ -f "$f" ] || {
    echo "missing $f (overlay.png and geometry.env come from frame.py)" >&2
    exit 1
  }
done
# shellcheck source=/dev/null
source "$work/geometry.env"

ffmpeg -v error -y \
  -f lavfi -i "color=c=${BG}:s=${CANVAS_W}x${CANVAS_H}" \
  -i "$before" -i "$after" -i "$work/overlay.png" \
  -filter_complex "\
[1:v]scale=$SCREEN_W:$SCREEN_H:flags=lanczos[b];\
[2:v]scale=$SCREEN_W:$SCREEN_H:flags=lanczos[a];\
[0:v][b]overlay=${LEFT_X}:${SCREEN_TOP}:format=rgb[t1];\
[t1][a]overlay=${RIGHT_X}:${SCREEN_TOP}:format=rgb[t2];\
[t2][3:v]overlay=0:0:format=rgb[v]" \
  -map "[v]" -frames:v 1 -update 1 -pix_fmt rgb24 "$out"
echo "wrote $out"
