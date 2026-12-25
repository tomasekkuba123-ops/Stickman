#!/bin/bash
# usage: bash longform/ep2/build.sh <workdir> boards|film  -> lf2b.js/.html or lf2.js/.html (film needs <workdir>/lf2_vo.js)
L=$(cd "$(dirname "$0")/.." && pwd); P=$(dirname $L); D=$1; M=${2:-film}; B=$P/pack/Stick3D-Pack/better-fruits; N=lf2; [ $M = boards ] && N=lf2b
{ sed -n 1,5905p $B/ep149.js | python3 $L/patch_head.py | if [ $M = film ]; then grep -v '^const VO = '; else sed 's/^const VO = .*/const VO = {};/'; fi; [ $M = film ] && cat $D/lf2_vo.js; cat $L/chars_v2.js $L/hotel_set.js $L/gfx_common.js $L/ep2/stage.js $L/acting.js $L/ep2/light.js; [ -f $L/ep2/props.js ] && cat $L/ep2/props.js; if [ $M = film ]; then cat $L/ep2/scenes.js $L/ep2/main.js; else cat $L/ep2/boards.js; fi; } > $D/$N.js
sed "s#./ep149.js#./$N.js#" $B/ep149.html > $D/$N.html; cp $D/$N.js $D/chk.mjs; node --check $D/chk.mjs && echo built $N
