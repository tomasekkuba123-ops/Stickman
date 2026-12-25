#!/bin/bash
# usage: bash longform/film/build.sh <n> <workdir> [boards]  -> lfN.js/.html from epN/{set,stage,props,scenes}.js; needs <workdir>/vo.js
L=$(cd "$(dirname "$0")/.." && pwd); P=$(dirname $L); E=$L/ep$1; D=$2; B=$P/pack/Stick3D-Pack/better-fruits; N=lf$1
{ sed -n 1,5905p $B/ep149.js | python3 $L/patch_head.py | grep -v '^const VO = '; cat $D/vo.js $L/chars_v2.js; sed -n 7,25p $L/hotel_set.js; cat $L/gfx_common.js; echo 'const K = (x, y, z) => V(-5000 + x, y, z);'; cat $L/film/cast.js $L/acting.js $L/film/setkit.js $E/set.js $E/stage.js $E/props.js $E/scenes.js $L/film/film.js; } > $D/$N.js
sed "s#./ep149.js#./$N.js#" $B/ep149.html > $D/$N.html; cp $D/$N.js $D/chk.mjs; node --check $D/chk.mjs && echo built $N
