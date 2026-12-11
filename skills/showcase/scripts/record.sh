#!/bin/bash
# Records the iOS simulator screen with simctl. agent-device's own recorder left files with no
# moov atom (unplayable), and its stop errored on process ownership, so this bypasses it.
set -euo pipefail

usage() {
  echo "usage: record.sh start <udid> <out.mp4> | record.sh stop <out.mp4>" >&2
  exit 2
}

[ $# -ge 2 ] || usage
pid_file() { echo "$1.recording.pid"; }

case "$1" in
start)
  [ $# -eq 3 ] || usage
  udid="$2"
  out="$3"
  xcrun simctl io "$udid" recordVideo --codec=h264 --force "$out" >/dev/null 2>&1 &
  echo $! >"$(pid_file "$out")"
  # The recorder drops the first ~1-2 s; a gesture sent sooner never reaches the file.
  sleep 3
  echo "recording $out"
  ;;
stop)
  out="$2"
  pf="$(pid_file "$out")"
  [ -f "$pf" ] || {
    echo "no recording started for $out" >&2
    exit 1
  }
  sleep 1.5
  # SIGINT, not SIGTERM: only an interrupted recorder writes the moov atom that makes the file playable.
  kill -INT "$(cat "$pf")" 2>/dev/null || true
  for _ in $(seq 1 20); do
    kill -0 "$(cat "$pf")" 2>/dev/null || break
    sleep 0.25
  done
  rm -f "$pf"
  ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$out" ||
    {
      echo "recording is not playable: $out" >&2
      exit 1
    }
  ;;
*) usage ;;
esac
