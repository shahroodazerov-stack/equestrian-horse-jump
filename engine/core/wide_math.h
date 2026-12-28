// sin, exp and their like for four numbers at once, in f32. The same bits on
// every machine, but not the same as the functions for one number, which are
// more exact: choose one kind for a formula and stay with it. The largest
// errors are in tests/scalar.cpp. Numbers from core/tools/fit.py.
#pragma once
#include "core/simd.h"

namespace eq {
struct SinCos4 {
  F4 sin, cos;
};
// Good to 2 units in the last place near nought and to 1e-6 elsewhere, up to 8192 radians.
EQ_INLINE SinCos4 sincos(F4 x) {
  const F4 n = round(x * F4(0.6366197724f));
  // Half of pi in three parts, the first two with zeros at the end.
  const F4 r = ((x - n * F4(1.5703125f)) - n * F4(4.837512969970703125e-4f)) - n * F4(7.54978995489188e-8f);
  const F4 z = r * r;
  const F4 s = r + r * z * (F4(-0.1666665021f) + z * (F4(0.008332015925f) + z * F4(-0.0001950175417f)));
  const F4 c = F4(1.f) + z * (F4(-0.5f) + z * (F4(0.04166665042f) + z * (F4(-0.001388757948f) + z * F4(2.4462734e-5f))));
  const I4 k = toInt(n);
  const B4 odd = {(k & I4(1)).v == I4(1).v};
  const F4 ss = select(odd, c, s), cc = select(odd, s, c);
  const I4 minus = I4(i32(0x80000000u));
  return {fromBits(bits(ss) ^ ((k << 30) & minus)), fromBits(bits(cc) ^ (((k + I4(1)) << 30) & minus))};
}
EQ_INLINE F4 sin(F4 x) { return sincos(x).sin; }
EQ_INLINE F4 cos(F4 x) { return sincos(x).cos; }

// 2^x. Below -126 it is nought, above 127.99 it stays there.
EQ_INLINE F4 exp2(F4 x) {
  const F4 t = clamp(x, F4(-127.f), F4(127.99f)), n = round(t), f = t - n;
  const F4 p = F4(1.f) + f * (F4(0.6931472067f) + f * (F4(0.2402265079f) + f * (F4(0.05550327276f) +
               f * (F4(0.009618074539f) + f * (F4(0.001340041416f) + f * F4(0.0001545599548f))))));
  // In two halves, because 2^128 is not a number of f32.
  const I4 k = toInt(n), a = k >> 1, b = k - a;
  const F4 y = p * fromBits((a + I4(127)) << 23) * fromBits((b + I4(127)) << 23);
  return select(x < F4(-126.f), F4::zero(), y);
}
EQ_INLINE F4 exp(F4 x) { return exp2(x * F4(1.4426950409f)); }

// For numbers above nought that are not denormal.
EQ_INLINE F4 log(F4 x) {
  const I4 e = ((bits(x) - I4(0x3f3504f3)) >> 23);
  const F4 m = fromBits(bits(x) - (e << 23));
  const F4 s = (m - F4(1.f)) / (m + F4(1.f)), z = s * s;
  const F4 p = s * z * (F4(0.6666681604f) + z * (F4(0.399747846f) + z * F4(0.2992593124f)));
  const F4 k = toFloat(e);
  return k * F4(0.693145751953125f) + (F4(2.f) * s + (p + k * F4(1.42860682030941723212e-6f)));
}
EQ_INLINE F4 pow(F4 x, F4 y) { return exp(y * log(x)); }

EQ_INLINE F4 atan2(F4 y, F4 x) {
  const F4 ax = abs(x), ay = abs(y);
  const B4 steep = ay > ax;
  const F4 low = min(ax, ay), high = max(max(ax, ay), F4(1e-37f));
  F4 t = low / high;
  const B4 far = t > F4(0.4142135624f);
  t = select(far, (t - F4(1.f)) / (t + F4(1.f)), t);
  const F4 z = t * t;
  F4 a = t + t * z * (F4(-0.333327988f) + z * (F4(0.1997445669f) + z * (F4(-0.1385193934f) + z * F4(0.07986240128f))));
  a = a + select(far, F4(0.7853981634f), F4::zero());
  a = select(steep, F4(1.5707963268f) - a, a);
  a = select(bits(x) < I4(0), F4(3.1415926536f) - a, a);
  return copySign(a, y);
}
}  // namespace eq
