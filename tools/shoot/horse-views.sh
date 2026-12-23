#!/bin/bash
# The ten fixed viewpoints by which the horse is judged. Never move them.
# tools/shoot/horse-views.sh OUT_DIR [yard|ring|field|all]
# Needs a running dev server, BASE=http://127.0.0.1:5173/ by default.
# W, H and FRAMES as in shoot.mjs; the yard is always drawn at 1200 x 900.
set -eu
out="$1";what="${2:-all}";here="$(cd "$(dirname "$0")/../.." && pwd)"
export BASE="${BASE:-http://127.0.0.1:5173/}"
W="${W:-1280}";H="${H:-720}";FRAMES="${FRAMES:-4}"
mkdir -p "$out";cd "$here"
run(){ flock /tmp/render.lock "$@" 2>&1 | grep -v 'GL Driver' || true; }
if [ "$what" = yard ] || [ "$what" = all ];then
 W=1200 H=900 FRAMES=6 run node tools/shoot/stable.mjs "$out/1-yard-side.png" 1 0:body
 W=1200 H=900 FRAMES=6 run node tools/shoot/stable.mjs "$out/2-yard-head.png" 1 0:bridle
fi
if [ "$what" = ring ] || [ "$what" = all ];then
 W=$W H=$H FRAMES=$FRAMES run node tools/shoot/shoot.mjs "$out" \
  "3-trot@0:120:0:eye=3.6,1.5,3.4,0,1.2,0,34" \
  "4-follow@0:600:0" \
  "5-takeoff@0:781:0:eye=0.3,1.2,6.5,0.3,1.35,0,40" \
  "6-apex@0:828:0:eye=0.3,1.2,6.5,0.3,1.35,0,40" \
  "7-landing@0:880:0:eye=0.3,1.2,6.5,0.3,1.35,0,40" \
  "9-behind@0:470:0:eye=-4.6,2.1,0.25,1,1.25,0,30" \
  "10-quarter@0:470:0:eye=-3.4,1.9,2.3,-0.2,1.2,0,34"
fi
if [ "$what" = field ] || [ "$what" = all ];then
 W=$W H=$H FRAMES=$FRAMES run node tools/shoot/shoot.mjs "$out" \
  "8-gallop@202:1500:0:eye=2.6,1.1,-4.6,0.1,1.25,0,38"
fi
