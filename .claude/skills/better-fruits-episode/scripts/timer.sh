#!/bin/bash
# Episode clock. usage: timer.sh start <episode> | timer.sh check
F=/tmp/better_fruits_timer
if [ "$1" = start ]; then echo "$(date +%s) $2" > $F; echo "timer started for $2"; exit; fi
read t0 ep < $F; m=$(( ($(date +%s) - t0) / 60 ))
echo "$ep: ${m} min of 180"
if   [ $m -ge 165 ]; then echo "STOP: render what exists now and deliver. No new work."
elif [ $m -ge 130 ];  then echo "CUT: drop the upgrade and any unfinished beat, go to final render."
elif [ $m -ge 90 ];  then echo "CHECK: story must be built by now; upgrade gets only the remaining slot."
else echo "OK"; fi
