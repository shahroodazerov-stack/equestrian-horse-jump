#!/bin/bash
# The drawing side of the engine for the web: engine/render into public/render.wasm. A file of its own until
# the engine has one for all of its parts. Emscripten 4.0.15: `em++` on the path, or an SDK in ../emsdk.
set -eu
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null && [ -e ../emsdk/emsdk_env.sh ]; then source ../emsdk/emsdk_env.sh >/dev/null 2>&1; fi
em++ engine/render/src/*.cpp engine/render/web/*.cpp -Iengine -std=c++20 -O3 -Wall -Wextra -msimd128 -ffp-contract=off -fno-exceptions -fno-rtti -DEQ_RELEASE \
  -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=4194304 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=1 -sMALLOC=emmalloc -o "${1:-public/render.wasm}"
