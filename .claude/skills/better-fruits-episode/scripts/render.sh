#!/bin/bash
# usage: render.sh <page.html> <audio.wav> <out.mp4> [dur=30]
# Run from the work dir that holds capture.js, the page, its .js and node_modules/three.
set -e
PAGE=$1; AUDIO=$2; OUT=$3; DUR=${4:-30}
curl -s -o /dev/null -w '%{http_code}' http://localhost:8765/$PAGE | grep -q 200 || { (python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 1; }
FR=frames_${PAGE%.html}; rm -rf $FR
PAGE=$PAGE DUR=$DUR node capture.js $FR 1 30
n=$(ls $FR | wc -l); echo "frames: $n (expected $((DUR*30)))"
ffmpeg -y -loglevel error -framerate 30 -i $FR/f%04d.jpg -i $AUDIO -c:v libx264 -preset slow -crf 17 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 "$OUT"
