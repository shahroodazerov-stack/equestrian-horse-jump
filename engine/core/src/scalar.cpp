#include "core/scalar.h"

// The numbers come from core/tools/fit.py.
namespace eq {
namespace {
constexpr f64 kInfinity = __builtin_inf();

// sin and cos of r between -pi/4 and pi/4.
EQ_INLINE f64 sinNear(f64 r) {
  const f64 z = r * r;
  return r * (0.999999999999995490 + z * (-0.166666666666148407 + z * (0.00833333332363909617 +
         z * (-0.000198412631897840418 + z * (2.75552517364196667e-6 + z * -2.47552486556960009e-8)))));
}
EQ_INLINE f64 cosNear(f64 r) {
  const f64 z = r * r;
  return 1 + z * (-0.499999999999999686 + z * (0.0416666666666302768 + z * (-0.00138888888820431911 +
         z * (0.0000248015825846067654 + z * (-2.75558482799923452e-7 + z * 2.06650322987855352e-9)))));
}
// Quarter turns in x and what is left over. Half of pi in two parts: the first
// has 33 bits, so its product with a quarter count below 2^20 is exact. Beyond
// that an angle in f32 has no digits left that would be worth the work, but the
// result is still the same everywhere.
struct Quarter {
  f64 r;
  i64 n;
};
EQ_INLINE Quarter quarter(f32 x) {
  constexpr f64 first = 1.57079632673412561417, second = 6.07710050650619224932e-11;
  const f64 a = f64(x), n = __builtin_floor(a * 0.63661977236758134308 + .5);
  return {(a - n * first) - n * second, i64(n)};
}
EQ_INLINE bool tooFar(f32 x) { return !(abs(x) < 1e15f); } // also NaN and infinity
EQ_INLINE f32 sinOf(Quarter q, i64 shift) {
  const i64 k = (q.n + shift) & 3;
  const f64 v = k & 1 ? cosNear(q.r) : sinNear(q.r);
  return f32(k & 2 ? -v : v);
}

// 2^x for x between -1022 and 1023.
EQ_INLINE f64 power2(f64 x) {
  const f64 n = __builtin_floor(x + .5), f = x - n;
  const f64 p = 0.999999999999761872 + f * (0.693147180546493128 + f * (0.240226506988851370 + f * (0.0555041093942751616 +
                f * (0.00961812854217478614 + f * (0.00133334519787272510 + f * (0.000154038520150609384 +
                f * (0.0000153097599253063769 + f * 1.31758400581338153e-6)))))));
  return p * bitCast<f64>(u64(i64(n) + 1023) << 52);
}
EQ_INLINE f32 power2Safe(f64 x) {
  if (!(x > -151)) return x != x ? f32(x) : 0.f;
  if (x >= 128.5) return f32(kInfinity);
  return f32(power2(x));
}
// The natural logarithm of a number above nought. Numbers of f32 are never denormal in f64.
EQ_INLINE f64 naturalLog(f64 x) {
  constexpr f64 ln2 = 0.693147180559945309417;
  u64 b = bitCast<u64>(x);
  i64 e = i64(b >> 52) - 1023;
  f64 m = bitCast<f64>((b & 0xfffffffffffffull) | 0x3ff0000000000000ull);
  if (m > 1.41421356237309504880) m *= .5, e++;
  const f64 s = (m - 1) / (m + 1), z = s * s;
  const f64 p = 2.00000000000000035 + z * (0.666666666665520845 + z * (0.400000000620801733 + z * (0.285714159708629096 +
                z * (0.222234379157096889 + z * (0.181218304270349645 + z * 0.168388636052005823)))));
  return s * p + f64(e) * ln2;
}
// The angle whose tangent is t, for t from 0 to 1.
EQ_INLINE f64 atanUnit(f64 t) {
  f64 base = 0;
  if (t > 0.41421356237309504880) base = 0.78539816339744830962, t = (t - 1) / (t + 1);
  const f64 z = t * t;
  const f64 p = 0.999999999999999081 + z * (-0.333333333332251964 + z * (0.199999999789712602 + z * (-0.142857126959778419 +
                z * (0.111110498726333820 + z * (-0.0908954697047578731 + z * (0.0767370238738137584 +
                z * (-0.0650693815127321674 + z * (0.0502770976770597941 + z * -0.0253543888089441237))))))));
  return base + t * p;
}
constexpr f64 kPi64 = 3.14159265358979323846, kHalf64 = 1.57079632679489661923;
f64 angle(f64 y, f64 x) {
  const f64 ay = __builtin_fabs(y), ax = __builtin_fabs(x);
  if (ax == kInfinity && ay == kInfinity) {
    const f64 a = x > 0 ? kPi64 / 4 : 3 * kPi64 / 4;
    return __builtin_copysign(a, y);
  }
  f64 a;
  if (ay == 0 && ax == 0) a = 0;
  else if (ay <= ax) a = atanUnit(ay / ax);
  else a = kHalf64 - atanUnit(ax / ay);
  if (__builtin_signbit(x)) a = kPi64 - a;
  return __builtin_copysign(a, y);
}
constexpr f32 kNaN = __builtin_nanf("");
}  // namespace

f32 sin(f32 x) {
  if (EQ_UNLIKELY(tooFar(x))) return isFinite(x) ? 0.f : kNaN;
  if (x == 0) return x; // keeps the sign
  return sinOf(quarter(x), 0);
}
f32 cos(f32 x) {
  if (EQ_UNLIKELY(tooFar(x))) return isFinite(x) ? 1.f : kNaN;
  return sinOf(quarter(x), 1);
}
SinCos sincos(f32 x) {
  if (EQ_UNLIKELY(tooFar(x))) return {sin(x), cos(x)};
  const Quarter q = quarter(x);
  const f64 s = sinNear(q.r), c = cosNear(q.r);
  switch (q.n & 3) {
    case 0: return {x == 0 ? x : f32(s), f32(c)};
    case 1: return {f32(c), f32(-s)};
    case 2: return {f32(-s), f32(-c)};
    default: return {f32(-c), f32(s)};
  }
}
f32 tan(f32 x) {
  if (EQ_UNLIKELY(tooFar(x))) return isFinite(x) ? 0.f : kNaN;
  if (x == 0) return x;
  const Quarter q = quarter(x);
  const f64 s = sinNear(q.r), c = cosNear(q.r);
  return f32(q.n & 1 ? -c / s : s / c);
}
f32 atan2(f32 y, f32 x) {
  if (y != y || x != x) return kNaN;
  return f32(angle(f64(y), f64(x)));
}
f32 atan(f32 x) { return atan2(x, 1.f); }
f32 asin(f32 x) {
  if (x != x) return kNaN;
  const f64 a = f64(clamp(x, -1.f, 1.f));
  return f32(angle(a, __builtin_sqrt((1 - a) * (1 + a))));
}
f32 acos(f32 x) {
  if (x != x) return kNaN;
  const f64 a = f64(clamp(x, -1.f, 1.f));
  return f32(angle(__builtin_sqrt((1 - a) * (1 + a)), a));
}
f32 exp2(f32 x) { return power2Safe(f64(x)); }
f32 exp(f32 x) { return power2Safe(f64(x) * 1.44269504088896340736); }
f32 log(f32 x) {
  if (!(x > 0)) return x == 0 ? -f32(kInfinity) : kNaN;
  if (!isFinite(x)) return x;
  return f32(naturalLog(f64(x)));
}
f32 log2(f32 x) {
  if (!(x > 0) || !isFinite(x)) return log(x);
  // Powers of two come out whole.
  const u32 b = bitCast<u32>(x);
  if (!(b & 0x7fffffu) && b >> 23) return f32(i32(b >> 23) - 127);
  return f32(naturalLog(f64(x)) * 1.44269504088896340736);
}
f32 pow(f32 x, f32 y) {
  if (y == 0 || x == 1) return 1;
  if (!(x >= 0) || y != y) return kNaN;
  if (x == 0) return y > 0 ? 0.f : f32(kInfinity);
  if (!isFinite(x)) return y > 0 ? x : 0.f;
  if (!isFinite(y)) return (y > 0) == (x > 1) ? f32(kInfinity) : 0.f;
  return power2Safe(f64(y) * (naturalLog(f64(x)) * 1.44269504088896340736));
}
f32 tanh(f32 x) {
  if (abs(x) < .02f) { // where the difference below would lose its digits
    const f64 a = f64(x), z = a * a;
    return f32(a * (1 + z * (-1. / 3 + z * (2. / 15 - z * (17. / 315)))));
  }
  if (abs(x) > 10) return copySign(1.f, x);
  if (x != x) return kNaN;
  const f64 e = power2(f64(x) * 2 * 1.44269504088896340736);
  return f32((e - 1) / (e + 1));
}
}  // namespace eq
