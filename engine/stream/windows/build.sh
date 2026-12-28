#!/bin/bash
# Builds what lies in place of d3dcompiler_47.dll in the Windows program. Needs only MinGW
# (g++-mingw-w64-x86-64). bash engine/stream/windows/build.sh OUT
set -eu
cd "$(dirname "$0")/../.."
out="${1:?Name a folder}"; mkdir -p "$out"; w=stream/windows; m=x86_64-w64-mingw32
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
dlltool=$m-dlltool; command -v $dlltool >/dev/null || dlltool=dlltool # its name in the MinGW of Windows
$dlltool -d $w/ms.def -l "$work/libms.a"
flags=(-std=c++20 -O2 -Wall -Wextra -fno-exceptions -fno-rtti -ffp-contract=off -DUNICODE -D_WIN32_WINNT=0x0A00 -I. -static -s)
$m-g++ "${flags[@]}" -shared -o "$out/d3dcompiler_47.dll" $w/compiler.cpp stream/src/{lz,vault}.cpp $w/compiler.def "$work/libms.a" &
$m-g++ "${flags[@]}" -shared -o "$out/recorder.dll" $w/recorder.cpp $w/compiler.def "$work/libms.a" &
$m-g++ "${flags[@]}" -municode -o "$out/bake.exe" $w/bake.cpp stream/src/{lz,vault}.cpp "$work/libms.a" &
# The one that makes the vault runs on this machine, whichever that is.
case "$(uname -s)" in MINGW*|MSYS*) $m-g++ "${flags[@]}" -o "$out/vault.exe" stream/tools/vault.cpp stream/src/{lz,vault}.cpp & ;;
*) "${CXX:-c++}" -std=c++20 -O2 -I. -o "$out/vault" stream/tools/vault.cpp stream/src/{lz,vault}.cpp & ;; esac
for j in $(jobs -p); do wait "$j"; done
