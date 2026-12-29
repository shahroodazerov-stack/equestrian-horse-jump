// Functions of one number that give the same bits on every machine. The ones
// of the C library do not: each system rounds the last digit in its own way.
// These work in f64 with + - * / alone and round once at the end, so the result
// is the nearest f32 in all but a few cases in a million (tests/scalar.cpp).
#pragma once
#include "core/base.h"

namespace eq {
inline constexpr f32 kPi = 3.14159265358979f, kTwoPi = 6.28318530717959f, kHalfPi = 1.57079632679490f;
inline constexpr f32 kDegree = 0.0174532925199433f; // times degrees gives radians

struct SinCos {
  f32 sin, cos;
};
f32 sin(f32 x);
f32 cos(f32 x);
f32 tan(f32 x);
SinCos sincos(f32 x);
f32 asin(f32 x); // beyond -1 and 1 it takes the end
f32 acos(f32 x);
f32 atan(f32 x);
f32 atan2(f32 y, f32 x);
f32 exp(f32 x);
f32 exp2(f32 x);
f32 log(f32 x); // of nought: minus infinity, below: NaN
f32 log2(f32 x);
f32 pow(f32 x, f32 y); // for x >= 0
f32 tanh(f32 x);

EQ_INLINE f32 sqrt(f32 x) { return __builtin_sqrtf(x); }
EQ_INLINE f64 sqrt(f64 x) { return __builtin_sqrt(x); }
EQ_INLINE f32 abs(f32 x) { return __builtin_fabsf(x); }
EQ_INLINE f64 abs(f64 x) { return __builtin_fabs(x); }
EQ_INLINE i32 abs(i32 x) { return x < 0 ? -x : x; }
EQ_INLINE f32 floor(f32 x) { return __builtin_floorf(x); }
EQ_INLINE f64 floor(f64 x) { return __builtin_floor(x); }
EQ_INLINE f32 ceil(f32 x) { return __builtin_ceilf(x); }
EQ_INLINE f32 round(f32 x) { return __builtin_rintf(x); } // halves to the even number
EQ_INLINE f32 fract(f32 x) { return x - floor(x); }
EQ_INLINE f32 copySign(f32 size, f32 sign) { return __builtin_copysignf(size, sign); }
EQ_INLINE f32 sign(f32 x) { return x > 0 ? 1.f : x < 0 ? -1.f : 0.f; }
EQ_INLINE bool isFinite(f32 x) { return (bitCast<u32>(x) & 0x7f800000u) != 0x7f800000u; }

EQ_INLINE constexpr f32 square(f32 x) { return x * x; }
EQ_INLINE constexpr f32 saturate(f32 x) { return clamp(x, 0.f, 1.f); }
EQ_INLINE constexpr f32 lerp(f32 a, f32 b, f32 t) { return a + (b - a) * t; }
EQ_INLINE constexpr f32 unlerp(f32 a, f32 b, f32 x) { return a == b ? 0.f : (x - a) / (b - a); }
EQ_INLINE constexpr f32 smoothstep(f32 a, f32 b, f32 x) {
  const f32 t = saturate(unlerp(a, b, x));
  return t * t * (3 - 2 * t);
}
// x goes towards the target, at most by `step`.
EQ_INLINE constexpr f32 approach(f32 x, f32 target, f32 step) { return x + clamp(target - x, -step, step); }
// x goes towards the target and halves what is left every `half` seconds, whatever dt is.
EQ_INLINE f32 settle(f32 x, f32 target, f32 half, f32 dt) { return half > 0 ? target + (x - target) * exp2(-dt / half) : target; }
// The same angle between -pi and pi.
EQ_INLINE f32 wrapAngle(f32 a) { return a - kTwoPi * round(a / kTwoPi); }
}  // namespace eq
