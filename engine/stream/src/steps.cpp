#include "stream/steps.h"
#include "core/simd.h"
#include <cmath>

namespace eq::stream {
void reach(const f32* p, u32 n, f32& low, f32& high) {
  F4 lo(low), hi(high);
  u32 i = 0;
  for (; i + 4 <= n; i += 4) {
    const F4 v = F4::load(p + i);
    lo = min(v, lo), hi = max(v, hi);
  }
  low = hmin(lo), high = hmax(hi);
  for (; i < n; i++) {
    if (p[i] < low) low = p[i];
    if (p[i] > high) high = p[i];
  }
}
f32 scaleFor(f32 low, f32 high) {
  f32 s = 1.f / 16384;
  // A product with a power of two is exact, and so is the one with 32767 for what has sixteen bits. What is not a number or has
  // no end would never fit.
  while (s < 65536 && (-f64(low) > f64(s) || f64(high) * 32768 > f64(s) * 32767)) s *= 2;
  return s;
}
void toSteps(const f32* p, u32 n, f32 scale, i16* to) {
  const f32 k = 32768 / scale;
  const F4 half(.5f), least(-32768.f), most(32767.f);
  const auto four = [&](F4 v) {
    const F4 x = v * k, down = floor(x);
    return toInt(clamp(select(x - down >= half, down + F4(1.f), down), least, most));
  };
  u32 i = 0;
  for (; i + 4 <= n; i += 4) {
    const I4 s = four(F4::load(p + i));
    typedef i16 Small __attribute__((vector_size(8)));
    const Small few = __builtin_convertvector(s.v, Small);
    std::memcpy(to + i, &few, 8);
  }
  if (i < n) {
    f32 rest[4] = {};
    for (u32 j = i; j < n; j++) rest[j - i] = p[j];
    const I4 s = four(F4::load(rest));
    for (u32 j = i; j < n; j++) to[j] = i16(s[int(j - i)]);
  }
}
void fromSteps(const i16* p, u32 n, f32 scale, f32* to) {
  const f32 k = scale / 32768;
  u32 i = 0;
  for (; i + 4 <= n; i += 4) {
    typedef i16 Small __attribute__((vector_size(8)));
    Small few;
    std::memcpy(&few, p + i, 8);
    (toFloat(I4(__builtin_convertvector(few, I4::V))) * k).store(to + i);
  }
  for (; i < n; i++) to[i] = f32(p[i]) * k;
}
void hall(const Hall& how, u32 count, f32* left, f32* right) {
  f32* ears[2] = {left, right};
  u32 seed = 1900;
  f64 sum = 0;
  for (u32 ear = 0; ear < 2; ear++) {
    f32* d = ears[ear];
    f64 e[3] = {.8, 1, .7}, p = 0, q = 0, r = 0;
    for (u32 i = 0; i < how.start[ear] && i < count; i++) d[i] = 0;
    for (u32 i = how.start[ear]; i < count; i++) {
      seed = seed * 1664525u + 1013904223u;
      const f64 x = f64(i32(seed)) / 2147483648.0;
      p += how.low * (x - p);
      q += how.high * (x - q);
      r += how.thin * (p - r);
      const f64 rise = (i * how.step - .04) / .09;
      d[i] = f32((rise < 1 ? rise : 1) * ((p - r) * 2.2 * e[0] + (q - p) * e[1] + (x - q) * e[2] * .5));
      for (u32 k = 0; k < 3; k++) e[k] *= how.fall[k];
    }
    for (u32 i = 0; i < how.fade && i < count; i++) d[count - 1 - i] = f32(d[count - 1 - i] * (f64(i) / how.fade));
    for (u32 i = 0; i < count; i++) sum += f64(d[i]) * d[i];
  }
  if (!(sum > 0)) return;
  // As loud as any other hall.
  const f64 even = 1 / std::sqrt(sum / 2);
  for (f32* d : ears)
    for (u32 i = 0; i < count; i++) d[i] = f32(d[i] * even);
}
}  // namespace eq::stream
