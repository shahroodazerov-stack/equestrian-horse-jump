#!/bin/bash
# Builds the animation of the game: engine/anim to public/anim.wasm. It needs only Clang and LLD.
# Without an argument into the game, otherwise to the path given.
set -eu
cd "$(dirname "$0")/.."
clang++ $(find engine/anim engine/soft -name '*.cpp' -not -path '*/tests/*' -not -path '*/bench/*' 2>/dev/null | LC_ALL=C sort) \
 --target=wasm32 -msimd128 -mbulk-memory -std=c++20 -O3 -Wall -Wextra -Werror -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -fno-builtin-memmove -fno-threadsafe-statics -nostdlib -fvisibility=hidden -ffunction-sections \
 -Wl,--no-entry -Wl,--export-dynamic -Wl,--gc-sections -Wl,--strip-all -Wl,-z,stack-size=262144 -o "${1:-public/anim.wasm}"
[ $# -gt 0 ] || node tools/built.mjs anim
