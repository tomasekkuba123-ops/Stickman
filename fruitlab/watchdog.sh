#!/usr/bin/env bash
# Keeps render_all.sh <fruit> <mode> running until the video is done.
# - restarts it if it died before "ALL DONE"
# - kills and restarts it if nothing was written to the log for STALL seconds (hung)
# Safe: finished frames are skipped on restart.
FRUIT=$1
MODE=${2:-final}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/renders/$FRUIT"
LOG=$HERE/renders/$FRUIT/$MODE.log
STALL=${STALL:-7200}
touch "$LOG"
while ! grep -q "ALL DONE" "$LOG" 2>/dev/null; do
  if ! pgrep -f "render_all.sh $FRUIT $MODE" >/dev/null; then
    echo "[watchdog] $(date +%T) render not running -> restart" >> "$HERE/renders/$FRUIT/watchdog.log"
    setsid nohup bash "$HERE/render_all.sh" "$FRUIT" "$MODE" >> "$LOG" 2>&1 < /dev/null &
  elif [ $(( $(date +%s) - $(stat -c %Y "$LOG") )) -gt "$STALL" ]; then
    echo "[watchdog] $(date +%T) no progress for ${STALL}s -> kill + restart" >> "$HERE/renders/$FRUIT/watchdog.log"
    pkill -f "render_all.sh $FRUIT $MODE"; pkill -f "build.py $FRUIT"; sleep 5
    rm -f "$HERE/renders/$FRUIT/$MODE"/*.tmp.png
  fi
  sleep 60
done
echo "[watchdog] $(date +%T) done" >> "$HERE/renders/$FRUIT/watchdog.log"
