// Chance that can be repeated: the same seed gives the same numbers on every
// machine. Plain data, so it lies in a snapshot like everything else.
// One trap: in f(r.unit(), r.unit()) each compiler chooses who comes first. In
// braces, T{r.unit(), r.unit()}, the order is fixed.
// xoshiro128++ by Blackman and Vigna.
#pragma once
#include "core/hash.h"
#include "core/math.h"

namespace eq {
struct Random {
  u32 s[4];
  Random() : Random(0) {}
  explicit Random(u64 seed) {
    const u64 a = mixBits(seed + kHashStart), b = mixBits(seed + 2 * kHashStart);
    s[0] = u32(a), s[1] = u32(a >> 32), s[2] = u32(b), s[3] = u32(b >> 32);
    if (!(s[0] | s[1] | s[2] | s[3])) s[0] = 1;
  }
  // A row of its own for a part of the game, so that one more question there changes nothing elsewhere.
  Random fork(u64 name) { 
    const u64 high = next(), low = next();
    return Random(combine(high << 32 | low, name));
  }
  u32 next() {
    const auto turn = [](u32 x, int k) { return (x << k) | (x >> (32 - k)); };
    const u32 r = turn(s[0] + s[3], 7) + s[0], t = s[1] << 9;
    s[2] ^= s[0], s[3] ^= s[1], s[1] ^= s[2], s[0] ^= s[3], s[2] ^= t, s[3] = turn(s[3], 11);
    return r;
  }
  f32 unit() { return f32(next() >> 8) * (1.f / 16777216.f); } // 0 to just below 1
  f32 between(f32 a, f32 b) { return a + (b - a) * unit(); }
  bool chance(f32 p) { return unit() < p; }
  // 0 to n-1, each as likely (Lemire 2019).
  u32 below(u32 n) {
    EQ_ASSERT(n > 0, "nothing to choose from");
    u64 m = u64(next()) * n;
    if (u32(m) < n)
      for (const u32 least = (0u - n) % n; u32(m) < least;) m = u64(next()) * n;
    return u32(m >> 32);
  }
  i32 whole(i32 a, i32 b) { return a + i32(below(u32(b - a + 1))); } // both ends are possible
  f32 normal() { // middle 0, spread 1 (Box and Muller)
    const f32 u = 1 - unit(), v = unit();
    return sqrt(-2 * log(u)) * cos(kTwoPi * v);
  }
  Vec3 direction() {
    const f32 z = between(-1, 1), r = sqrt(max(0.f, 1 - z * z));
    const SinCos a = sincos(kTwoPi * unit());
    return {r * a.cos, r * a.sin, z};
  }
};
}  // namespace eq
