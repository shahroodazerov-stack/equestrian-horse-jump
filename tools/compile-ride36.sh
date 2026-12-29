#!/bin/bash
# Builds the ride of version 36, which has the fences of the engine in it (sim/world/doors.h). It may change until it is in
# the main branch. From then on it is finished, and so is the engine that it was built from: docs/building.md. Without an
# argument into the game, otherwise to the path given: bash tools/compile-ride36.sh /tmp/ride36-dev.wasm
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
fences=$(mktemp -d);trap 'rm -rf "$fences"' EXIT
bash tools/compile-doors.sh "$fences"
em++ sim/ride36.cpp "$fences"/*.o -std=c++17 -O3 -Wall -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=4194304 -sSTACK_SIZE=262144 -sALLOW_MEMORY_GROWTH=0 -o "${1:-public/ride36.wasm}"
[ $# -gt 0 ] || node tools/built.mjs ride36
