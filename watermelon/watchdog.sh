#!/usr/bin/env bash
# Keeps render_all.sh <mode> running until the video is done.
# - restarts it if it died before "ALL DONE"
# - kills and restarts it if nothing was written to the log for 2 hours (hung)
# Safe: finished frames are skipped on restart.
MODE=${1:-final}
HERE=$(cd "$(dirname "$0")" && pwd)
LOG=$HERE/renders/$MODE.log
STALL=${STALL:-7200}
while ! grep -q "ALL DONE" "$LOG" 2>/dev/null; do
  if ! pgrep -f "render_all.sh $MODE" >/dev/null; then
    echo "[watchdog] $(date +%T) render not running -> restart" >> "$HERE/renders/watchdog.log"
    setsid nohup bash "$HERE/render_all.sh" "$MODE" >> "$LOG" 2>&1 < /dev/null &
  elif [ $(( $(date +%s) - $(stat -c %Y "$LOG") )) -gt "$STALL" ]; then
    echo "[watchdog] $(date +%T) no progress for ${STALL}s -> kill + restart" >> "$HERE/renders/watchdog.log"
    pkill -f "render_all.sh $MODE"; pkill -f build.py; sleep 5
    rm -f "$HERE/renders/$MODE"/*.tmp.png
  fi
  sleep 60
done
echo "[watchdog] $(date +%T) done" >> "$HERE/renders/watchdog.log"
