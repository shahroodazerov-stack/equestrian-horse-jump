#!/bin/bash
# Builds the ride from version 22 on. Without an argument into the game,
# otherwise to the path given: bash tools/compile-ride22.sh /tmp/ride22-dev.wasm
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
em++ sim/ride22.cpp -std=c++17 -O3 -Wall -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "${1:-public/ride22.wasm}"
