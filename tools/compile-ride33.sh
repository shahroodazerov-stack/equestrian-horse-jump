#!/bin/bash
# Builds the ride of version 33. It may change until it is in the main branch.
# From then on it is finished, and the next change is a new version with its own
# file: docs/building.md. Without an argument into the game,
# otherwise to the path given: bash tools/compile-ride33.sh /tmp/ride33-dev.wasm
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
em++ sim/ride33.cpp -std=c++17 -O3 -Wall -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "${1:-public/ride33.wasm}"
[ $# -gt 0 ] || node tools/built.mjs ride33
