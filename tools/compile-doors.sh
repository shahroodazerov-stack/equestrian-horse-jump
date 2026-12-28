#!/bin/bash
# The objects that a riding links to ride with the engine's fences, sim/world/doors.h, into the folder given:
#   bash tools/compile-doors.sh /tmp/doors; em++ sim/rideNN.cpp /tmp/doors/*.o ... -sINITIAL_MEMORY=4194304 -sSTACK_SIZE=262144
# A riding that is finished must be built from the engine as it was on that day, so it takes a copy of these files with it.
# The four that work while a fence comes down are built for speed: a seventh off the worst tick for 8 KB to send. The rest for size.
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
to=$1;from=${ENGINE:-engine};mkdir -p "$to"
files="sim/world/doors.cpp $from/core/src/scalar.cpp $from/core/src/hash.cpp"
for f in course fence world solver closest manifold hollow shape tree still;do files="$files $from/physics/src/$f.cpp";done
echo $files|tr ' ' '\n'|xargs -P "$(nproc)" -I{} bash -c 'case $(basename {} .cpp) in solver|closest|manifold|world)o=-O3;;*)o=-Os;;esac;em++ -std=c++20 $o -msimd128 -ffp-contract=off -fno-exceptions -fno-rtti -fno-strict-aliasing -I'"$from"' -c {} -o '"$to"'/$(basename {} .cpp).o'
