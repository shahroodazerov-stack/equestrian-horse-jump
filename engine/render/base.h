// What the renderer needs of the core until `core/*.h` is in this branch: the same names, the same
// meaning (engine core design, sections 3 and 4), and nothing that the core will not have. Every other
// file of this folder includes this one and never a header of the core itself, so the change is one file.
#pragma once
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <cstring>

#if defined(__EMSCRIPTEN__)
#include <emscripten/emscripten.h>
#define EQ_EXPORT extern "C" EMSCRIPTEN_KEEPALIVE
#else
#define EQ_EXPORT extern "C"
#endif
#define EQ_INLINE inline __attribute__((always_inline))
#if defined(EQ_RELEASE)
#define EQ_ASSERT(cond, text) ((void)0)
#else
#define EQ_ASSERT(cond, text) ((cond) ? (void)0 : __builtin_trap())
#endif
#define EQ_CHECK(cond, text) ((cond) ? (void)0 : __builtin_trap())

namespace eq {
using u8 = uint8_t; using u16 = uint16_t; using u32 = uint32_t; using u64 = uint64_t;
using i8 = int8_t; using i16 = int16_t; using i32 = int32_t; using i64 = int64_t;
using f32 = float; using f64 = double; using usize = size_t;

template<class T> struct Span {
  T* data = nullptr; u32 count = 0;
  Span() = default;
  Span(T* d, u32 n) : data(d), count(n) {}
  template<usize N> Span(T (&a)[N]) : data(a), count(u32(N)) {}
  T& operator[](u32 i) const { EQ_ASSERT(i < count, "span"); return data[i]; }
  T* begin() const { return data; }
  T* end() const { return data + count; }
  operator Span<const T>() const { return {data, count}; }
};

inline constexpr f32 pi = 3.14159265358979323846f;
// As the core has it, scalar and wide alike: with something that is no number, the second.
template<class T> EQ_INLINE constexpr T min(T a, T b) { return a < b ? a : b; }
template<class T> EQ_INLINE constexpr T max(T a, T b) { return a > b ? a : b; }
template<class T> EQ_INLINE constexpr T clamp(T x, T a, T b) { return min(max(x, a), b); }
EQ_INLINE constexpr f32 saturate(f32 x) { return clamp(x, 0.f, 1.f); }
EQ_INLINE constexpr f32 lerp(f32 a, f32 b, f32 t) { return a + (b - a) * t; }
EQ_INLINE constexpr f32 smoothstep(f32 a, f32 b, f32 x) { f32 t = saturate((x - a) / (b - a)); return t * t * (3.f - 2.f * t); }

struct Vec2 { f32 x = 0, y = 0; };
struct Vec3 {
  f32 x = 0, y = 0, z = 0;
  EQ_INLINE f32& operator[](u32 i) { return (&x)[i]; }
  EQ_INLINE f32 operator[](u32 i) const { return (&x)[i]; }
};
struct Vec4 { f32 x = 0, y = 0, z = 0, w = 0; };
EQ_INLINE constexpr Vec3 operator+(Vec3 a, Vec3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
EQ_INLINE constexpr Vec3 operator-(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
EQ_INLINE constexpr Vec3 operator-(Vec3 a) { return {-a.x, -a.y, -a.z}; }
EQ_INLINE constexpr Vec3 operator*(Vec3 a, f32 k) { return {a.x * k, a.y * k, a.z * k}; }
EQ_INLINE constexpr Vec3 operator*(f32 k, Vec3 a) { return a * k; }
EQ_INLINE constexpr Vec3 operator*(Vec3 a, Vec3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
EQ_INLINE Vec3& operator+=(Vec3& a, Vec3 b) { a = a + b; return a; }
EQ_INLINE constexpr f32 dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
EQ_INLINE constexpr Vec3 cross(Vec3 a, Vec3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
EQ_INLINE f32 length(Vec3 a) { return std::sqrt(dot(a, a)); }
EQ_INLINE Vec3 normalize(Vec3 a) { f32 l = length(a); return l > 0 ? a * (1.f / l) : Vec3{0, 1, 0}; }
EQ_INLINE constexpr Vec3 min(Vec3 a, Vec3 b) { return {min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)}; }
EQ_INLINE constexpr Vec3 max(Vec3 a, Vec3 b) { return {max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)}; }

struct Aabb { Vec3 lo, hi; };
} // namespace eq

namespace eq::render {
// How bright a colour looks (Rec. 709).
EQ_INLINE constexpr f32 luminance(Vec3 c) { return .2126f * c.x + .7152f * c.y + .0722f * c.z; }
} // namespace eq::render
