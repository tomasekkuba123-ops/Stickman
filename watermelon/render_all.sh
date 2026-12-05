#!/usr/bin/env bash
# Resumable render of the whole video.  usage: render_all.sh preview|final
# - frames that already exist are skipped (safe to re-run after an interruption)
# - every finished phase is encoded as its own segment and pushed to git right away
set -u
MODE=${1:-preview}
HERE=$(cd "$(dirname "$0")" && pwd)
PY=${PY:-/tmp/claude-0/s/629959999641/scratchpad/bpyenv/bin/python}
FR=$HERE/renders/$MODE
OUT=$HERE/out/$MODE
mkdir -p "$FR" "$OUT"
if [ "$MODE" = preview ]; then RES=50; SAMPLES=8; SIZE=960x540; CRF=22
else RES=100; SAMPLES=8; SIZE=1920x1080; CRF=17; fi

push() {
  ( cd "$HERE/.." && git add -f "watermelon/out/$MODE" && \
    git commit -q -m "Watermelon $MODE: $1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UChzBqXmWc8k3Jc9qwUsi2" && \
    for i in 1 2 3 4; do git push -q -u origin HEAD && break; sleep $((i * 5)); done ) || true
}

for P in 0 1 10 100 1000 10000; do
  echo "=== phase $P start $(date +%T)"
  "$PY" "$HERE/build.py" $P --all --step 2 --samples $SAMPLES --res $RES --out "$FR" 2>&1 \
    | grep --line-buffered -E "^frame|frames to render|built|done in|Error|Traceback|rror:"
  n_exp=$(( ( $(python3 -c "import json;print(json.load(open('$FR/events_$P.json'))['frames'])") + 1 ) / 2 ))
  n_have=$(ls "$FR"/p${P}_*.png 2>/dev/null | grep -vc tmp)
  echo "=== phase $P frames $n_have/$n_exp $(date +%T)"
  if [ "$n_have" -ge "$n_exp" ] && [ ! -f "$OUT/segment_p$P.mp4" ]; then
    python3 "$HERE/compose.py" "$FR" none "$OUT/segment_p$P.mp4" --phases $P --no-audio --outsize $SIZE --crf $CRF \
      && push "segment phase $P"
  fi
done

python3 "$HERE/sound.py" "$FR" "$FR/audio.wav"
python3 "$HERE/compose.py" "$FR" "$FR/audio.wav" "$OUT/watermelon_1_vs_10000_$MODE.mp4" --outsize $SIZE --crf $CRF \
  && push "full video" && echo "=== ALL DONE $(date +%T)"
