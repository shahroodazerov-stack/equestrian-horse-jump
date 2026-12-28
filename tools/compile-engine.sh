#!/bin/bash
# Builds engine/ for the game: public/engine.wasm. Without an argument into the
# game, otherwise to the path given. After a merge the file belongs to one side
# only: run this again. node tools/built.mjs says when that is so.
set -eu
cd "$(dirname "$0")/.."
to=${1:-public}
# Side by side: the one for every browser, and the one with threads for the program and for pages that may share memory.
JOBS=${JOBS:-$(( ($(nproc) + 1) / 2 ))} ONLY=none bash engine/build.sh wasm & one=$!
JOBS=${JOBS:-$(( ($(nproc) + 1) / 2 ))} ONLY=none bash engine/build.sh threads
wait $one
cp engine/out/wasm/engine.wasm engine/out/threads/engine-threads.wasm engine/out/threads/engine-threads.js "$to/"
[ $# -gt 0 ] || node tools/built.mjs engine
