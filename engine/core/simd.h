// Four and eight numbers at once. The same source for SSE4.2, WebAssembly and
// any other machine that Clang or GCC know, and the same bits on all of them:
// nothing here rounds differently from one to the next.
//
// Two rules hide in here. min(a,b) is a<b?a:b, for one number and for four, so
// a NaN on either side gives b. And madd is a product and then a sum, with two
// roundings, because not every machine has the one that rounds once.
#pragma once
#include "core/base.h"
#if defined(__SSE4_1__)
#include <smmintrin.h>
#elif defined(__wasm_simd128__)
#include <wasm_simd128.h>
#endif

namespace eq {
struct F4;
struct I4;

// A mask of four: every bit of a lane is set, or none.
struct B4 {
  typedef i32 V __attribute__((vector_size(16)));
  V v;
  EQ_INLINE B4 operator&(B4 o) const { return {v & o.v}; }
  EQ_INLINE B4 operator|(B4 o) const { return {v | o.v}; }
  EQ_INLINE B4 operator^(B4 o) const { return {v ^ o.v}; }
  EQ_INLINE B4 operator~() const { return {~v}; }
};

struct I4 {
  typedef i32 V __attribute__((vector_size(16)));
  typedef u32 U __attribute__((vector_size(16)));
  V v;
  EQ_INLINE I4() = default;
  EQ_INLINE I4(V x) : v(x) {}
  EQ_INLINE explicit I4(i32 x) : v{x, x, x, x} {}
  EQ_INLINE I4(i32 a, i32 b, i32 c, i32 d) : v{a, b, c, d} {}
  EQ_INLINE static I4 load(const i32* p) {
    I4 r;
    std::memcpy(&r, p, 16);
    return r;
  }
  EQ_INLINE void store(i32* p) const { std::memcpy(p, &v, 16); }
  EQ_INLINE i32 operator[](int i) const { return v[i]; }
  EQ_INLINE void set(int i, i32 x) { v[i] = x; }
  // Counted without a sign inside, so that running over is defined.
  EQ_INLINE I4 operator+(I4 o) const { return I4(V(U(v) + U(o.v))); }
  EQ_INLINE I4 operator-(I4 o) const { return I4(V(U(v) - U(o.v))); }
  EQ_INLINE I4 operator*(I4 o) const { return I4(V(U(v) * U(o.v))); }
  EQ_INLINE I4 operator&(I4 o) const { return I4(v & o.v); }
  EQ_INLINE I4 operator|(I4 o) const { return I4(v | o.v); }
  EQ_INLINE I4 operator^(I4 o) const { return I4(v ^ o.v); }
  EQ_INLINE I4 operator~() const { return I4(~v); }
  EQ_INLINE I4 operator<<(int n) const { return I4(V(U(v) << u32(n))); }
  EQ_INLINE I4 operator>>(int n) const { return I4(v >> n); }
  EQ_INLINE B4 operator==(I4 o) const { return {v == o.v}; }
  EQ_INLINE B4 operator<(I4 o) const { return {v < o.v}; }
  EQ_INLINE B4 operator>(I4 o) const { return {v > o.v}; }
};

struct F4 {
  typedef f32 V __attribute__((vector_size(16)));
  V v;
  EQ_INLINE F4() = default;
  EQ_INLINE F4(V x) : v(x) {}
  EQ_INLINE explicit F4(f32 x) : v{x, x, x, x} {}
  EQ_INLINE F4(f32 a, f32 b, f32 c, f32 d) : v{a, b, c, d} {}
  EQ_INLINE static F4 zero() { return F4(0.f); }
  EQ_INLINE static F4 load(const f32* p) { // any address
    F4 r;
    std::memcpy(&r, p, 16);
    return r;
  }
  EQ_INLINE static F4 load3(const f32* p, f32 w = 0) { return F4(p[0], p[1], p[2], w); }
  EQ_INLINE void store(f32* p) const { std::memcpy(p, &v, 16); }
  EQ_INLINE void store3(f32* p) const {
    p[0] = v[0], p[1] = v[1], p[2] = v[2];
  }
  EQ_INLINE f32 operator[](int i) const { return v[i]; }
  EQ_INLINE void set(int i, f32 x) { v[i] = x; }
  EQ_INLINE f32 x() const { return v[0]; }
  EQ_INLINE F4 operator+(F4 o) const { return v + o.v; }
  EQ_INLINE F4 operator-(F4 o) const { return v - o.v; }
  EQ_INLINE F4 operator*(F4 o) const { return v * o.v; }
  EQ_INLINE F4 operator/(F4 o) const { return v / o.v; }
  EQ_INLINE F4 operator*(f32 s) const { return v * F4(s).v; }
  EQ_INLINE F4 operator/(f32 s) const { return v / F4(s).v; }
  EQ_INLINE F4 operator-() const { return F4(V(B4::V(v) ^ I4(i32(0x80000000u)).v)); }
  EQ_INLINE F4& operator+=(F4 o) { return *this = *this + o; }
  EQ_INLINE F4& operator-=(F4 o) { return *this = *this - o; }
  EQ_INLINE F4& operator*=(F4 o) { return *this = *this * o; }
  EQ_INLINE B4 operator<(F4 o) const { return {v < o.v}; }
  EQ_INLINE B4 operator<=(F4 o) const { return {v <= o.v}; }
  EQ_INLINE B4 operator>(F4 o) const { return {v > o.v}; }
  EQ_INLINE B4 operator>=(F4 o) const { return {v >= o.v}; }
  EQ_INLINE B4 operator==(F4 o) const { return {v == o.v}; }
  EQ_INLINE B4 operator!=(F4 o) const { return {v != o.v}; }
};
EQ_INLINE F4 operator*(f32 s, F4 a) { return a * s; }

EQ_INLINE I4 bits(F4 a) { return I4(I4::V(a.v)); }
EQ_INLINE F4 fromBits(I4 a) { return F4(F4::V(a.v)); }
EQ_INLINE I4 asInts(B4 m) { return I4(m.v); }

// a where the mask is set, b elsewhere.
EQ_INLINE F4 select(B4 m, F4 a, F4 b) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_blendv_ps(__m128(b.v), __m128(a.v), __m128(m.v))));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_v128_bitselect(v128_t(a.v), v128_t(b.v), v128_t(m.v))));
#else
  return F4(F4::V((m.v & B4::V(a.v)) | (~m.v & B4::V(b.v))));
#endif
}
EQ_INLINE I4 select(B4 m, I4 a, I4 b) { return I4((m.v & a.v) | (~m.v & b.v)); }

EQ_INLINE F4 min(F4 a, F4 b) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_min_ps(__m128(a.v), __m128(b.v))));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_f32x4_pmin(v128_t(b.v), v128_t(a.v)))); // pmin(x,y) is y<x?y:x
#else
  return select(a < b, a, b);
#endif
}
EQ_INLINE F4 max(F4 a, F4 b) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_max_ps(__m128(a.v), __m128(b.v))));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_f32x4_pmax(v128_t(b.v), v128_t(a.v)))); // pmax(x,y) is x<y?y:x
#else
  return select(a > b, a, b);
#endif
}
EQ_INLINE F4 clamp(F4 x, F4 lo, F4 hi) { return min(max(x, lo), hi); }
EQ_INLINE I4 min(I4 a, I4 b) { return select(a < b, a, b); }
EQ_INLINE I4 max(I4 a, I4 b) { return select(a > b, a, b); }
EQ_INLINE I4 clamp(I4 x, I4 lo, I4 hi) { return min(max(x, lo), hi); }
EQ_INLINE F4 abs(F4 a) { return fromBits(bits(a) & I4(0x7fffffff)); }
EQ_INLINE F4 copySign(F4 size, F4 sign) { return fromBits((bits(size) & I4(0x7fffffff)) | (bits(sign) & I4(i32(0x80000000u)))); }
EQ_INLINE F4 madd(F4 a, F4 b, F4 c) { return a * b + c; }
EQ_INLINE F4 lerp(F4 a, F4 b, F4 t) { return a + (b - a) * t; }

EQ_INLINE F4 sqrt(F4 a) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_sqrt_ps(__m128(a.v))));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_f32x4_sqrt(v128_t(a.v))));
#else
  return F4(__builtin_sqrtf(a[0]), __builtin_sqrtf(a[1]), __builtin_sqrtf(a[2]), __builtin_sqrtf(a[3]));
#endif
}
EQ_INLINE F4 floor(F4 a) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_floor_ps(__m128(a.v))));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_f32x4_floor(v128_t(a.v))));
#else
  return F4(__builtin_floorf(a[0]), __builtin_floorf(a[1]), __builtin_floorf(a[2]), __builtin_floorf(a[3]));
#endif
}
// To the nearest whole number, halves to the even one.
EQ_INLINE F4 round(F4 a) {
#if defined(__SSE4_1__)
  return F4(F4::V(_mm_round_ps(__m128(a.v), _MM_FROUND_TO_NEAREST_INT | _MM_FROUND_NO_EXC)));
#elif defined(__wasm_simd128__)
  return F4(F4::V(wasm_f32x4_nearest(v128_t(a.v))));
#else
  return F4(__builtin_rintf(a[0]), __builtin_rintf(a[1]), __builtin_rintf(a[2]), __builtin_rintf(a[3]));
#endif
}
// The part before the point. Only between -2^31 and 2^31: machines differ outside.
EQ_INLINE I4 toInt(F4 a) {
#if defined(__SSE4_1__)
  return I4(I4::V(_mm_cvttps_epi32(__m128(a.v))));
#elif defined(__wasm_simd128__)
  return I4(I4::V(wasm_i32x4_trunc_sat_f32x4(v128_t(a.v))));
#else
  return I4(i32(a[0]), i32(a[1]), i32(a[2]), i32(a[3]));
#endif
}
EQ_INLINE F4 toFloat(I4 a) { return F4(__builtin_convertvector(a.v, F4::V)); }

// One bit for each lane, lane 0 lowest.
EQ_INLINE u32 mask(B4 m) {
#if defined(__SSE4_1__)
  return u32(_mm_movemask_ps(__m128(m.v)));
#elif defined(__wasm_simd128__)
  return wasm_i32x4_bitmask(v128_t(m.v));
#else
  return u32((m.v[0] & 1) | (m.v[1] & 2) | (m.v[2] & 4) | (m.v[3] & 8));
#endif
}
EQ_INLINE bool any(B4 m) { return mask(m) != 0; }
EQ_INLINE bool all(B4 m) { return mask(m) == 15; }
EQ_INLINE bool none(B4 m) { return mask(m) == 0; }
EQ_INLINE B4 fromMask(u32 m) { return {I4::V{-i32(m & 1), -i32(m >> 1 & 1), -i32(m >> 2 & 1), -i32(m >> 3 & 1)}}; }

// Lanes in a new order: shuffle<2,1,0,3>(a). With two: the first two from a, the last two from b.
template <int A, int B, int C, int D> EQ_INLINE F4 shuffle(F4 a) { return F4(__builtin_shufflevector(a.v, a.v, A, B, C, D)); }
template <int A, int B, int C, int D> EQ_INLINE F4 shuffle(F4 a, F4 b) { return F4(__builtin_shufflevector(a.v, b.v, A, B, C + 4, D + 4)); }
template <int L> EQ_INLINE F4 lane(F4 a) { return shuffle<L, L, L, L>(a); }
EQ_INLINE void transpose(F4& a, F4& b, F4& c, F4& d) {
  const F4 e(__builtin_shufflevector(a.v, b.v, 0, 4, 1, 5)), f(__builtin_shufflevector(a.v, b.v, 2, 6, 3, 7));
  const F4 g(__builtin_shufflevector(c.v, d.v, 0, 4, 1, 5)), h(__builtin_shufflevector(c.v, d.v, 2, 6, 3, 7));
  a = shuffle<0, 1, 0, 1>(e, g), b = shuffle<2, 3, 2, 3>(e, g), c = shuffle<0, 1, 0, 1>(f, h), d = shuffle<2, 3, 2, 3>(f, h);
}
// The sum is always (0+2)+(1+3), so it is the same everywhere.
EQ_INLINE f32 hsum(F4 a) {
  const F4 b = a + shuffle<2, 3, 0, 1>(a);
  return b[0] + b[1];
}
EQ_INLINE f32 hmin(F4 a) {
  const F4 b = min(a, shuffle<2, 3, 0, 1>(a));
  return b[0] < b[1] ? b[0] : b[1];
}
EQ_INLINE f32 hmax(F4 a) {
  const F4 b = max(a, shuffle<2, 3, 0, 1>(a));
  return b[0] > b[1] ? b[0] : b[1];
}
// The first three lanes: (x+y)+z.
EQ_INLINE f32 dot3(F4 a, F4 b) {
  const F4 m = a * b;
  return m[0] + m[1] + m[2];
}
EQ_INLINE f32 dot4(F4 a, F4 b) { return hsum(a * b); }
EQ_INLINE F4 cross3(F4 a, F4 b) {
  return shuffle<1, 2, 0, 3>(a) * shuffle<2, 0, 1, 3>(b) - shuffle<2, 0, 1, 3>(a) * shuffle<1, 2, 0, 3>(b);
}

// Eight: two fours side by side. The compiler makes one register of them where
// the file is built for AVX. For drawing, where a machine may be asked what it has.
struct F8 {
  F4 lo, hi;
  EQ_INLINE F8() = default;
  EQ_INLINE F8(F4 a, F4 b) : lo(a), hi(b) {}
  EQ_INLINE explicit F8(f32 x) : lo(x), hi(x) {}
  EQ_INLINE static F8 load(const f32* p) { return {F4::load(p), F4::load(p + 4)}; }
  EQ_INLINE void store(f32* p) const { lo.store(p), hi.store(p + 4); }
  EQ_INLINE F8 operator+(F8 o) const { return {lo + o.lo, hi + o.hi}; }
  EQ_INLINE F8 operator-(F8 o) const { return {lo - o.lo, hi - o.hi}; }
  EQ_INLINE F8 operator*(F8 o) const { return {lo * o.lo, hi * o.hi}; }
  EQ_INLINE F8 operator/(F8 o) const { return {lo / o.lo, hi / o.hi}; }
};
EQ_INLINE F8 min(F8 a, F8 b) { return {min(a.lo, b.lo), min(a.hi, b.hi)}; }
EQ_INLINE F8 max(F8 a, F8 b) { return {max(a.lo, b.lo), max(a.hi, b.hi)}; }
EQ_INLINE F8 madd(F8 a, F8 b, F8 c) { return a * b + c; }
EQ_INLINE u32 maskLessEqual(F8 a, F8 b) { return mask(a.lo <= b.lo) | mask(a.hi <= b.hi) << 4; }

// Four vectors side by side.
struct V3x4 {
  F4 x, y, z;
  EQ_INLINE V3x4() = default;
  EQ_INLINE V3x4(F4 a, F4 b, F4 c) : x(a), y(b), z(c) {}
  EQ_INLINE static V3x4 zero() { return {F4::zero(), F4::zero(), F4::zero()}; }
  EQ_INLINE V3x4 operator+(V3x4 o) const { return {x + o.x, y + o.y, z + o.z}; }
  EQ_INLINE V3x4 operator-(V3x4 o) const { return {x - o.x, y - o.y, z - o.z}; }
  EQ_INLINE V3x4 operator*(V3x4 o) const { return {x * o.x, y * o.y, z * o.z}; }
  EQ_INLINE V3x4 operator*(F4 s) const { return {x * s, y * s, z * s}; }
  EQ_INLINE V3x4 operator-() const { return {-x, -y, -z}; }
  EQ_INLINE V3x4& operator+=(V3x4 o) { return *this = *this + o; }
  EQ_INLINE V3x4& operator-=(V3x4 o) { return *this = *this - o; }
};
EQ_INLINE F4 dot(V3x4 a, V3x4 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
EQ_INLINE V3x4 cross(V3x4 a, V3x4 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
EQ_INLINE F4 length(V3x4 a) { return sqrt(dot(a, a)); }
EQ_INLINE V3x4 select(B4 m, V3x4 a, V3x4 b) { return {select(m, a.x, b.x), select(m, a.y, b.y), select(m, a.z, b.z)}; }
EQ_INLINE V3x4 min(V3x4 a, V3x4 b) { return {min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)}; }
EQ_INLINE V3x4 max(V3x4 a, V3x4 b) { return {max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)}; }
}  // namespace eq
