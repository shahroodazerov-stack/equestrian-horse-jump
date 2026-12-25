#!/bin/bash
# Builds the physics of the ring. It needs only Clang and LLD: no library and no
# Emscripten. Without an argument into the game, otherwise to the path given.
set -eu
cd "$(dirname "$0")/.."
clang++ sim/world/world.cpp --target=wasm32 -std=c++17 -O3 -Wall -Wextra -ffp-contract=off -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -nostdlib -fvisibility=hidden \
 -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,-z,stack-size=65536 -o "${1:-public/world.wasm}"
[ $# -gt 0 ] || node tools/built.mjs world
