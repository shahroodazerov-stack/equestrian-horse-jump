#!/bin/bash
# tools/assets/horse/build.sh WORK [body] [maps] [install]     nothing named: all three
# The body of the horse and his four maps, from the sculpt to public/horse, in the one order that is right:
#   head.py      bones of the skull           body and body-lite of 3c64dc9b2, the last ones before any of this
#   flesh.py     muscles, joints, tendons     deep.py how little air a point of the head sees
#   neck.py      a crest that is an edge, narrow behind the ears   (hair.glb, plaits.glb and tack.glb went with it once: neck.py hair, neck.py tack)
#   hoof.py      hooves, coronets, pasterns, tendons   (the irons in tack.glb went with them once: hoof.py irons)
#   muscle.py    form.webp, work.webp         pigment.py, relief.py on the maps of 05743ee2d, never on their own result
#   lite.mjs     the short list of triangles  compress.mjs what the card reads
# WORK is a folder of your own outside the repository. SKINS=folder with the photographs (copy them to a disk of this
# machine, the network is slow). SIZE= edge of form and work. TOOLS= other copies of the scripts, to try something.
# install takes the lock, so that two of us never write into public/horse at once; commit it straight after.
set -e
F=$(cd "$(dirname "$0")" && pwd);R=$(cd "$F/../../.." && pwd);T=${TOOLS:-$F};W=$1;shift;want=${*:-body maps install}
export SKINS=${SKINS:-/mnt/project-files/horse/skins/photos};mkdir -p "$W"/{base,hd,new};cd "$W"
from(){ [ -s "$3" ]||git -C "$R" show "$1:public/horse/$2" > "$3"; }
for q in body body-lite;do from 3c64dc9b2 $q.glb base/$q.glb;done
for q in pigment relief;do from 05743ee2d $q.webp base/$q.webp;done
case " $want " in *" body "*)
 python3 "$T/head.py" base/body.glb hd/body.glb base/body-lite.glb hd/body-lite.glb
 python3 "$T/flesh.py" hd/body.glb new/body.glb hd/body-lite.glb new/body-lite.glb
 python3 "$T/neck.py" new/body.glb new/body.glb new/body-lite.glb new/body-lite.glb
 python3 "$T/hoof.py" new/body.glb new/body.glb new/body-lite.glb new/body-lite.glb
 python3 "$T/deep.py" new/body.glb new/body.glb
 node "$R/tools/assets/lite.mjs" new/body.glb;; esac
case " $want " in *" maps "*)
 cp base/pigment.webp base/relief.webp new/
 # One after the other: each takes three gigabytes, and a browser that draws beside them was killed for it.
 BASE=hd/body.glb python3 "$T/muscle.py" new ${SIZE:-1536}
 BODY=new/body.glb python3 "$T/pigment.py" new;BODY=new/body.glb python3 "$T/relief.py" new;; esac
case " $want " in *" install "*)
 ( flock 9;cp new/{body,body-lite}.glb new/{form,work,pigment,relief}.webp "$R/public/horse/";cd "$R";node tools/assets/compress.mjs horse;ls -l public/horse|awk '{print $5,$9}' ) 9>/tmp/horse-maps.lock;; esac
