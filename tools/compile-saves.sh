#!/bin/bash
# The objects that a riding links beside those of tools/compile-doors.sh to ride with sim/world/saves.h, into the folder given.
# A riding that is finished takes a copy of these files with it, as of the others.
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
to=$1;from=${ENGINE:-engine};mkdir -p "$to"
files="sim/world/saves.cpp $from/core/src/math.cpp"
for f in anatomy body fall gait leap moves reach rider rig saves spread treads ahead tree;do files="$files $from/horse/src/$f.cpp";done
for f in bed hoof soil sole;do files="$files $from/physics/src/$f.cpp";done
echo $files|tr ' ' '\n'|xargs -P "$(nproc)" -I{} bash -c 'o=-O3;case {} in *rider.cpp|*rig.cpp|*anatomy.cpp)o=-Os;;esac;em++ -std=c++20 $o -msimd128 -ffp-contract=off -fno-exceptions -fno-rtti -fno-strict-aliasing -I'"$from"' -Isim/world -c {} -o '"$to"'/horse-$(echo {}|tr / -|sed s/.cpp//).o'
