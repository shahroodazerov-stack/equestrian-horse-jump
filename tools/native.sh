#!/bin/bash
# The simulation of revision 21, compiled for this machine and checked in C++.
set -eu
outdir="$(mktemp -d)"
trap 'rm -rf "$outdir"' EXIT
g++ -std=c++17 -ffp-contract=off -O2 tests/native.cpp -o "$outdir/native"
"$outdir/native"
