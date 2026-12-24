#!/bin/bash
# usage: bash longform/ep1/build.sh <workdir>  (workdir holds lf1_vo.js from build_vo.py, node_modules, capture.js) -> lf1.js/.html
L=$(cd "$(dirname "$0")/.." && pwd); P=$(dirname $L); D=$1; B=$P/pack/Stick3D-Pack/better-fruits
{ sed -n 1,5905p $B/ep149.js | python3 $L/patch_head.py | grep -v '^const VO = '; cat $D/lf1_vo.js $L/chars_v2.js $L/vault_set.js $L/vault_deco.js; sed '/^const sheet = /,$d' $L/lf1_boards.js; grep 'AR.cashHand = ' $L/lf1_boards.js; cat $L/ep1/ep_lib.js $L/ep1/ep_scenes.js $L/ep1/ep_main.js; } > $D/lf1.js
sed 's#./ep149.js#./lf1.js#' $B/ep149.html > $D/lf1.html; cp $D/lf1.js $D/lf1chk.mjs; node --check $D/lf1chk.mjs && echo built
