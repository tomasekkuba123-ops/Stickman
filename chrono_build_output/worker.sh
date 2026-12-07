#!/bin/bash
# $1 start $2 end : render in chunks of 15, fresh process each chunk
cd /tmp/claude-0/s/562343099167/scratchpad
s=$1
while [ $s -le $2 ]; do
  e=$((s+14)); [ $e -gt $2 ] && e=$2
  ./venv/bin/python ranim.py -- 100 $s $e frames >> log_$1.txt 2>&1
  find frames -size 0 -delete
  s=$((e+1))
done
