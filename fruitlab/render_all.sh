#!/usr/bin/env bash
# Resumable render of one fruit video.   usage: render_all.sh <fruit> preview|final
# - frames that already exist are skipped (safe to re-run after an interruption)
# - every finished phase is encoded as its own segment right away
set -u
FRUIT=$1
MODE=${2:-preview}
HERE=$(cd "$(dirname "$0")" && pwd)
PY=${PY:?set PY to a python that has bpy, e.g. bpyenv/bin/python}
FR=$HERE/renders/$FRUIT/$MODE
OUT=$HERE/out/$FRUIT/$MODE
mkdir -p "$FR" "$OUT"
if [ "$MODE" = preview ]; then RES=50; SAMPLES=8; SIZE=960x540; CRF=22
else RES=100; SAMPLES=${SAMPLES:-8}; SIZE=1920x1080; CRF=17; fi

for P in 0 1 10 100 1000 10000; do
  echo "=== $FRUIT phase $P start $(date +%T)"
  "$PY" "$HERE/build.py" "$FRUIT" $P --all --step 2 --samples $SAMPLES --res $RES --out "$FR" 2>&1 \
    | grep --line-buffered -E "^frame|frames to render|built|done in|Error|Traceback|rror:"
  n_exp=$(( ( $(python3 -c "import json;print(json.load(open('$FR/events_$P.json'))['frames'])") + 1 ) / 2 ))
  n_have=$(ls "$FR"/p${P}_*.png 2>/dev/null | grep -vc tmp)
  echo "=== $FRUIT phase $P frames $n_have/$n_exp $(date +%T)"
  if [ "$n_have" -ge "$n_exp" ] && [ ! -f "$OUT/segment_p$P.mp4" ]; then
    python3 "$HERE/compose.py" "$FR" none "$OUT/segment_p$P.mp4" --phases $P --no-audio --outsize $SIZE --crf $CRF
  fi
done

python3 "$HERE/sound.py" "$FR" "$FR/audio.wav" --fruit "$FRUIT"
python3 "$HERE/compose.py" "$FR" "$FR/audio.wav" "$OUT/${FRUIT}_1_vs_10000_$MODE.mp4" --outsize $SIZE --crf $CRF \
  && echo "=== ALL DONE $(date +%T)"
