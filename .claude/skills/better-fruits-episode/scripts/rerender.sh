#!/bin/bash
# usage: rerender.sh <page.html> <framesdir> <audio.wav> <out.mp4> <from-to> [from-to...]  (frame index ranges, inclusive)
PAGE=$1; FR=$2; AU=$3; OUT=$4; shift 4
L=$(python3 -c "import sys
r=[]
for a in sys.argv[1:]:
    x,y=map(int,a.split('-')); r+=range(x,y+1)
print(','.join('%.4f'%(i/30) for i in r))" "$@")
rm -rf _fix; PAGE=$PAGE node capture.js _fix 1 stills $L >/dev/null 2>&1
python3 - <<P
import os,shutil
for f in os.listdir("_fix"):
    t=float(f[6:-4]); shutil.copy(os.path.join("_fix",f),"$FR/f%04d.jpg"%round(t*30))
print("replaced",len(os.listdir("_fix")))
P
ffmpeg -y -loglevel error -framerate 30 -i $FR/f%04d.jpg -i $AU -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 $OUT
