#!/bin/bash
# fetch the four rendered segments from their branches, unpack to frames/, then sound + final compose
cd "$(dirname "$0")"
for fr in pomegranate apple pineapple strawberry; do
  git fetch -q origin claude/cuts-$fr || exit 1
  mkdir -p frames/$fr segments
  git show FETCH_HEAD:cuts/segments/$fr.mp4 > segments/$fr.mp4
  git show FETCH_HEAD:cuts/segments/$fr.json > frames/$fr/cuts.json
  ffmpeg -v error -y -i segments/$fr.mp4 -start_number 1 frames/$fr/%04d.png
  echo "$fr $(ls frames/$fr/*.png | wc -l) frames"
done
mkdir -p out
python3 sound.py frames out/audio.wav
python3 compose.py frames out/audio.wav out/cuts_1_vs_10000_lemon_pomegranate_apple_pineapple_strawberry.mp4
