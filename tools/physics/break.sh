#!/bin/bash
# Tries to break the riding: every round of the game, ridden by somebody who does what nobody
# would, in a build in which every access to memory, every index and every conversion is
# watched. Needs g++. bash tools/physics/break.sh [every how many rounds=7] [seconds each=60]
set -eu
cd "$(dirname "$0")/../.."
dir=$(mktemp -d);trap 'rm -r "$dir"' EXIT
npx tsx tools/physics/dump.ts "$dir/rounds.bin"
g++ sim/bench/break.cpp -std=c++17 -O2 -g -ffp-contract=off -fsanitize=address,undefined,float-cast-overflow,bounds-strict -fno-sanitize-recover=undefined -fno-omit-frame-pointer -Wall -Wno-misleading-indentation -o "$dir/break"
"$dir/break" "$dir/rounds.bin" 0 "${1:-7}" $((${2:-60}*120))
