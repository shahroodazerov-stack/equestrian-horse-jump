#!/bin/bash
# Builds the ride of version 37: 36 and the horse of the engine beside it (sim/world/saves.h). Like 36 it may change until it is
# in the main branch. Without an argument into the game, otherwise to the path given.
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
parts=$(mktemp -d);trap 'rm -rf "$parts"' EXIT
bash tools/compile-doors.sh "$parts"
bash tools/compile-saves.sh "$parts"
em++ sim/ride37.cpp "$parts"/*.o -std=c++17 -O3 -Wall -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=4194304 -sSTACK_SIZE=262144 -sALLOW_MEMORY_GROWTH=0 -o "${1:-public/ride37.wasm}"
[ $# -gt 0 ] || node tools/built.mjs ride37
