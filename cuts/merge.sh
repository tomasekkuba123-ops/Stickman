#!/bin/bash
# fetch rendered segments from their branches (claude/cuts-<fruit>), unpack to frames/, then sound + final compose.
# Fruits already rendered locally (720/900 PNGs in frames/<fruit>) are kept.
cd "$(dirname "$0")"
eval "$(python3 -c 'from episode import *; print("FRUITS=\"%s\"; SEGF=%d; OUT=%s" % (" ".join(FRUITS), SEGF, OUT_NAME))')"
for fr in $FRUITS; do
  n=$(ls frames/$fr/*.png 2>/dev/null | wc -l)
  [ "$n" -ge "$SEGF" ] && { echo "$fr local $n frames"; continue; }
  git fetch -q origin claude/cuts-$fr || exit 1
  mkdir -p frames/$fr segments
  git show FETCH_HEAD:cuts/segments/$fr.mp4 > segments/$fr.mp4
  git show FETCH_HEAD:cuts/segments/$fr.json > frames/$fr/cuts.json
  ffmpeg -v error -y -i segments/$fr.mp4 -start_number 1 frames/$fr/%04d.png
  echo "$fr $(ls frames/$fr/*.png | wc -l) frames"
done
mkdir -p out
python3 sound.py frames out/audio.wav
python3 compose.py frames out/audio.wav out/$OUT
