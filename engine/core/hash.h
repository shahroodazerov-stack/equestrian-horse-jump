// Numbers out of bytes. hash64 is for tables and for saying whether two states
// are the same. It is not for anything that somebody may want to forge.
#pragma once
#include "core/base.h"

namespace eq {
constexpr u64 kHashStart = 0x9e3779b97f4a7c15ull;
// Every bit of x changes about half the bits of the answer (Stafford's mix 13, as in SplitMix64).
constexpr u64 mixBits(u64 x) {
  x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ull;
  x = (x ^ (x >> 27)) * 0x94d049bb133111ebull;
  return x ^ (x >> 31);
}
constexpr u64 combine(u64 a, u64 b) { return mixBits(a * 0x2127599bf4325c37ull + b + kHashStart); }
u64 hash64(const void* data, usize bytes, u64 seed = kHashStart);
template <Plain T> u64 hashOf(const T& x, u64 seed = kHashStart) { return hash64(&x, sizeof x, seed); }

// Of a text, worked out while the program is built (FNV-1a and then mixed).
constexpr u64 hashText(const char* s, usize n) {
  u64 h = 0xcbf29ce484222325ull;
  for (usize i = 0; i < n; i++) h = (h ^ u8(s[i])) * 0x100000001b3ull;
  return mixBits(h);
}
}  // namespace eq
