#!/bin/bash
# Builds engine/ for the game: public/engine.wasm. Without an argument into the
# game, otherwise to the path given. After a merge the file belongs to one side
# only: run this again. node tools/built.mjs says when that is so.
set -eu
cd "$(dirname "$0")/.."
ONLY=none bash engine/build.sh wasm
cp engine/out/wasm/engine.wasm "${1:-public/engine.wasm}"
[ $# -gt 0 ] || node tools/built.mjs engine
