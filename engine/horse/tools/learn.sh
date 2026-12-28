#!/usr/bin/env bash
# The horse and his rider learn (tools/learn.cpp). Needs a build of the engine for this machine: bash engine/build.sh
#   bash engine/horse/tools/learn.sh gaits|jumps|seat|pairs row.txt [rounds spread seed tries]
# Then: python3 engine/horse/tools/keep.py Habits|Jumping|Sitting row.txt
set -euo pipefail
cd "$(dirname "$0")/../.."
out=${OUT:-out/native}
"${CXX:-clang++}" -O2 -std=c++20 -ffp-contract=off -march=x86-64-v2 -I. horse/tools/learn.cpp "$out/libeq_horse.a" "$out/libeq_core.a" -lpthread -o "$out/learn"
exec "$out/learn" "$@"
