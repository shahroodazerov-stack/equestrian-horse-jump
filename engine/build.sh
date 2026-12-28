#!/bin/bash
# Builds the engine and runs its tests.
#
#   bash engine/build.sh                 this machine
#   bash engine/build.sh wasm            WebAssembly, tests in Node
#   bash engine/build.sh threads         WebAssembly with threads
#   bash engine/build.sh windows         cross-built, tests in Wine if it is there
#   bash engine/build.sh address         this machine, with the memory and undefined-behaviour checks
#   bash engine/build.sh race            this machine, with the check for data races
#   bash engine/build.sh all             native, wasm and windows, and whether their numbers are the same
#   bash engine/build.sh checks          all of the above
#
#   ONLY=physics bash engine/build.sh    the tests of one module
#   BENCH=1 bash engine/build.sh         and the measuring programs
#   OUT=/somewhere                       instead of engine/out
set -eu -o pipefail
cd "$(dirname "$0")"
out="${OUT:-$PWD/out}"; mkdir -p "$out"; echo '{"type":"commonjs"}' >"$out/package.json" # the game says that its scripts are modules, Emscripten's are not
sdk() {
  command -v emcmake >/dev/null && return
  for at in "${EMSDK:-}" ../../emsdk ../emsdk; do
    if [ -n "$at" ] && [ -e "$at/emsdk_env.sh" ]; then source "$at/emsdk_env.sh" >/dev/null 2>&1; return; fi
  done
  echo "Emscripten 4.0.15 is missing: put emsdk beside the repository" >&2; exit 1
}
build() { # name, run prefix, cmake arguments
  local name=$1 run=$2 ext=$3; shift 3
  local dir="$out/$name"
  mkdir -p "$dir"
  "${CONF[@]}" cmake -S . -B "$dir" -G Ninja "$@" >"$dir.log" 2>&1 || { cat "$dir.log"; exit 1; }
  local target=(all); [ -z "${ONLY:-}" ] || target=("eq_test_$ONLY")
  [ "${ONLY:-}" != none ] || target=(engine) # only the module for the game
  ninja ${JOBS:+-j$JOBS} -C "$dir" "${target[@]}" | grep -v '^\[\|^ninja: Entering\|no work to do' || [ "${PIPESTATUS[0]}" = 0 ]
  : >"$dir/same.txt"
  [ "$run" = none ] && return
  local t
  for t in "$dir"/eq_test_*$ext; do
    [ -f "$t" ] || continue
    case "$t" in *.wasm|*.worker.*) continue;; esac
    [ -z "${ONLY:-}" ] || [ "$(basename "$t" "$ext")" = "eq_test_$ONLY" ] || continue
    $run "$t" "--same=$dir/same.txt" 2>&1 | cut -c1-400
  done
  if [ -n "${BENCH:-}" ]; then
    for t in "$dir"/eq_*_bench*$ext; do [ -f "$t" ] && case "$t" in *.wasm) ;; *) echo "-- $(basename "$t")"; $run "$t";; esac; done
  fi
}
one() {
  CONF=(env)
  case $1 in
    native) build native "" "" -DCMAKE_CXX_COMPILER="${CXX:-clang++}" -DCMAKE_C_COMPILER="${CC:-clang}";;
    address) build address "" "" -DCMAKE_CXX_COMPILER=clang++ -DCMAKE_C_COMPILER=clang -DCMAKE_BUILD_TYPE=Debug -DEQ_SANITIZE=address,undefined;;
    race) build race "" "" -DCMAKE_CXX_COMPILER=clang++ -DCMAKE_C_COMPILER=clang -DCMAKE_BUILD_TYPE=Debug -DEQ_SANITIZE=thread;;
    wasm) sdk; CONF=(emcmake); build wasm node .js -DEQ_THREADS=OFF;;
    threads) sdk; CONF=(emcmake); build threads node .js -DEQ_THREADS=ON;;
    windows)
      # Wine wants a folder of its own, outside of the repository because it links to the whole disk, and none of our variables: some of them make it fall over.
      local wine=none
      if command -v wine >/dev/null; then local home=${TMPDIR:-/tmp}/eq-wine; mkdir -p "$home"; wine="env -i PATH=/usr/bin:/bin HOME=$home WINEPREFIX=$home/c WINEDEBUG=-all wine"; fi
      build windows "$wine" .exe -DCMAKE_TOOLCHAIN_FILE="$PWD/cmake/windows.cmake";;
    *) echo "Unknown target $1" >&2; exit 1;;
  esac
}
same() { # the numbers of EQ_SAME_BITS, side by side
  local first=$1 other; shift
  for other in "$@"; do
    if [ ! -s "$out/$other/same.txt" ]; then echo "No numbers from $other"; continue; fi
    if diff <(sort "$out/$first/same.txt") <(sort "$out/$other/same.txt"); then echo "The same bits: $first and $other, $(wc -l <"$out/$first/same.txt") numbers"
    else echo "NOT the same bits: $first and $other" >&2; exit 1; fi
  done
}
what=${1:-native}
many() { # side by side, each with its share of the cores, and what they said one after the other
  local t bad=0 pids=()
  export JOBS=$(( ($(nproc) + $# - 1) / $# ))
  for t in "$@"; do ( one "$t" ) >"$out/$t.said" 2>&1 & pids+=($!); done
  for t in "$@"; do wait "${pids[0]}" || bad=1; pids=("${pids[@]:1}"); echo "== $t"; cat "$out/$t.said"; done
  return $bad
}
case "$what" in
  all) many native wasm windows; same native wasm windows;;
  checks) many native wasm windows address race threads; same native wasm windows threads;;
  *) one "$what";;
esac
