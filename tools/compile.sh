#!/bin/bash
set -eu
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh; fi
em++ sim/ride.cpp -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o public/ride.wasm
# The two below are finished. They play the replays of older versions and are
# only compiled again if their files are lost: tests/old-rides.ts knows their hashes.
[ "${ALL:-}" ] || exit 0
em++ sim/ride-v21.cpp -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o public/ride-v21.wasm
em++ sim/ride-v4.cpp -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o public/ride-v4.wasm
