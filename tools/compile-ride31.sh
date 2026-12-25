#!/bin/bash
# Builds the ride of version 31, the dressage test. It may change until it is in the main
# branch. From then on it is finished: docs/building.md. It needs only Clang and LLD.
# Without an argument into the game, otherwise to the path given.
set -eu
cd "$(dirname "$0")/.."
clang++ sim/ride31.cpp --target=wasm32 -std=c++17 -O3 -Wall -Wextra -ffp-contract=off -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -nostdlib -fvisibility=hidden \
 -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,-z,stack-size=65536 -o "${1:-public/ride31.wasm}"
[ $# -gt 0 ] || node tools/built.mjs ride31
