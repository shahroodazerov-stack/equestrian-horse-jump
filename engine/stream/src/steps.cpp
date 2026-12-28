#include "stream/steps.h"
#include "core/simd.h"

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
}  // namespace eq::stream
