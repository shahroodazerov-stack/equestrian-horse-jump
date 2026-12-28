// Vectors, turns, matrices and the shapes that everybody asks about. Metres,
// radians, right-handed, +Y up, forward is -Z. Matrices are columns and vectors
// stand on their right: mul(a, b) does b first.
#pragma once
#include "core/scalar.h"
#include "core/simd.h"

namespace eq {
struct Vec2 {
  f32 x = 0, y = 0;
  constexpr Vec2() = default;
  constexpr Vec2(f32 a, f32 b) : x(a), y(b) {}
};
EQ_INLINE constexpr Vec2 operator+(Vec2 a, Vec2 b) { return {a.x + b.x, a.y + b.y}; }
EQ_INLINE constexpr Vec2 operator-(Vec2 a, Vec2 b) { return {a.x - b.x, a.y - b.y}; }
EQ_INLINE constexpr Vec2 operator-(Vec2 a) { return {-a.x, -a.y}; }
EQ_INLINE constexpr Vec2 operator*(Vec2 a, f32 s) { return {a.x * s, a.y * s}; }
EQ_INLINE constexpr Vec2 operator*(f32 s, Vec2 a) { return a * s; }
EQ_INLINE constexpr bool operator==(Vec2 a, Vec2 b) { return a.x == b.x && a.y == b.y; }
EQ_INLINE constexpr f32 dot(Vec2 a, Vec2 b) { return a.x * b.x + a.y * b.y; }
EQ_INLINE constexpr f32 cross(Vec2 a, Vec2 b) { return a.x * b.y - a.y * b.x; }
EQ_INLINE f32 length(Vec2 a) { return sqrt(dot(a, a)); }
EQ_INLINE constexpr Vec2 lerp(Vec2 a, Vec2 b, f32 t) { return a + (b - a) * t; }

struct Vec3 {
  f32 x = 0, y = 0, z = 0;
  constexpr Vec3() = default;
  constexpr Vec3(f32 a, f32 b, f32 c) : x(a), y(b), z(c) {}
  constexpr explicit Vec3(f32 s) : x(s), y(s), z(s) {}
  EQ_INLINE f32& operator[](int i) { return (&x)[i]; }
  EQ_INLINE const f32& operator[](int i) const { return (&x)[i]; }
  EQ_INLINE Vec3& operator+=(Vec3 b) { return x += b.x, y += b.y, z += b.z, *this; }
  EQ_INLINE Vec3& operator-=(Vec3 b) { return x -= b.x, y -= b.y, z -= b.z, *this; }
  EQ_INLINE Vec3& operator*=(f32 s) { return x *= s, y *= s, z *= s, *this; }
};
static_assert(sizeof(Vec3) == 12);
EQ_INLINE constexpr Vec3 operator+(Vec3 a, Vec3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
EQ_INLINE constexpr Vec3 operator-(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
EQ_INLINE constexpr Vec3 operator-(Vec3 a) { return {-a.x, -a.y, -a.z}; }
EQ_INLINE constexpr Vec3 operator*(Vec3 a, f32 s) { return {a.x * s, a.y * s, a.z * s}; }
EQ_INLINE constexpr Vec3 operator*(f32 s, Vec3 a) { return a * s; }
EQ_INLINE constexpr Vec3 operator*(Vec3 a, Vec3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
EQ_INLINE constexpr Vec3 operator/(Vec3 a, f32 s) { return {a.x / s, a.y / s, a.z / s}; }
EQ_INLINE constexpr bool operator==(Vec3 a, Vec3 b) { return a.x == b.x && a.y == b.y && a.z == b.z; }
EQ_INLINE constexpr f32 dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
EQ_INLINE constexpr Vec3 cross(Vec3 a, Vec3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
EQ_INLINE constexpr f32 lengthSquared(Vec3 a) { return dot(a, a); }
EQ_INLINE f32 length(Vec3 a) { return sqrt(dot(a, a)); }
EQ_INLINE f32 distance(Vec3 a, Vec3 b) { return length(a - b); }
// A vector of no length gives `otherwise`.
EQ_INLINE Vec3 normalize(Vec3 a, Vec3 otherwise = {}) {
  const f32 n = dot(a, a);
  return n > 1e-30f ? a * (1 / sqrt(n)) : otherwise;
}
EQ_INLINE constexpr Vec3 min(Vec3 a, Vec3 b) { return {min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)}; }
EQ_INLINE constexpr Vec3 max(Vec3 a, Vec3 b) { return {max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)}; }
EQ_INLINE Vec3 abs(Vec3 a) { return {abs(a.x), abs(a.y), abs(a.z)}; }
EQ_INLINE constexpr Vec3 lerp(Vec3 a, Vec3 b, f32 t) { return a + (b - a) * t; }
EQ_INLINE bool isFinite(Vec3 a) { return isFinite(a.x) && isFinite(a.y) && isFinite(a.z); }
// Two directions square to n and to each other, for a normal of length 1.
// After Duff and others, "Building an Orthonormal Basis, Revisited", JCGT 2017.
EQ_INLINE void basis(Vec3 n, Vec3& a, Vec3& b) {
  const f32 s = copySign(1.f, n.z), p = -1 / (s + n.z), q = n.x * n.y * p;
  a = {1 + s * n.x * n.x * p, s * q, -s * n.x};
  b = {q, s + n.y * n.y * p, -n.y};
}

struct Vec4 {
  f32 x = 0, y = 0, z = 0, w = 0;
  constexpr Vec4() = default;
  constexpr Vec4(f32 a, f32 b, f32 c, f32 d) : x(a), y(b), z(c), w(d) {}
  constexpr Vec4(Vec3 v, f32 d) : x(v.x), y(v.y), z(v.z), w(d) {}
  constexpr Vec3 xyz() const { return {x, y, z}; }
};
EQ_INLINE constexpr Vec4 operator+(Vec4 a, Vec4 b) { return {a.x + b.x, a.y + b.y, a.z + b.z, a.w + b.w}; }
EQ_INLINE constexpr Vec4 operator*(Vec4 a, f32 s) { return {a.x * s, a.y * s, a.z * s, a.w * s}; }
EQ_INLINE constexpr f32 dot(Vec4 a, Vec4 b) { return a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w; }

EQ_INLINE F4 wide(Vec3 a, f32 w = 0) { return F4(a.x, a.y, a.z, w); }
EQ_INLINE F4 wide(const Vec4& a) { return F4::load(&a.x); }
EQ_INLINE Vec3 narrow(F4 a) { return {a[0], a[1], a[2]}; }
EQ_INLINE V3x4 splat(Vec3 a) { return {F4(a.x), F4(a.y), F4(a.z)}; }
EQ_INLINE V3x4 wide(Vec3 a, Vec3 b, Vec3 c, Vec3 d) { return {F4(a.x, b.x, c.x, d.x), F4(a.y, b.y, c.y, d.y), F4(a.z, b.z, c.z, d.z)}; }

// A turn. Always of length 1: normalize after many products.
struct Quat {
  f32 x = 0, y = 0, z = 0, w = 1;
  constexpr Quat() = default;
  constexpr Quat(f32 a, f32 b, f32 c, f32 d) : x(a), y(b), z(c), w(d) {}
  static Quat around(Vec3 axis, f32 angle) { // the axis has length 1
    const SinCos s = sincos(angle * .5f);
    return {axis.x * s.sin, axis.y * s.sin, axis.z * s.sin, s.cos};
  }
  // The shortest turn that takes a to b, both of length 1.
  static Quat between(Vec3 a, Vec3 b);
  // The turn as an axis times its angle, and back.
  static Quat fromRotation(Vec3 v);
};
EQ_INLINE constexpr Quat operator*(Quat a, Quat b) {
  return {a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
          a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z};
}
EQ_INLINE constexpr Quat operator-(Quat a) { return {-a.x, -a.y, -a.z, -a.w}; }
EQ_INLINE constexpr f32 dot(Quat a, Quat b) { return a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w; }
EQ_INLINE constexpr Quat conjugate(Quat a) { return {-a.x, -a.y, -a.z, a.w}; }
EQ_INLINE Quat normalize(Quat a) {
  const f32 n = dot(a, a);
  if (!(n > 1e-30f)) return {};
  const f32 s = 1 / sqrt(n);
  return {a.x * s, a.y * s, a.z * s, a.w * s};
}
EQ_INLINE constexpr Vec3 rotate(Quat q, Vec3 v) {
  const Vec3 u{q.x, q.y, q.z}, t = 2 * cross(u, v);
  return v + q.w * t + cross(u, t);
}
EQ_INLINE constexpr Vec3 rotateBack(Quat q, Vec3 v) { return rotate(conjugate(q), v); }
Vec3 toRotation(Quat q);
// Straight from one to the other and brought to length 1. Good for small steps and for blending many.
Quat nlerp(Quat a, Quat b, f32 t);
// At an even speed along the arc.
Quat slerp(Quat a, Quat b, f32 t);
// One step of an angular velocity in world space.
Quat integrate(Quat q, Vec3 angular, f32 dt);
// The turn around `axis` alone, and what is left before it: q = swing * twist.
void swingTwist(Quat q, Vec3 axis, Quat& swing, Quat& twist);

struct Mat3 {
  Vec3 c[3] = {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}};
  static Mat3 diagonal(Vec3 d) { return {{{d.x, 0, 0}, {0, d.y, 0}, {0, 0, d.z}}}; }
  static Mat3 zero() { return {{{}, {}, {}}}; }
};
EQ_INLINE constexpr Vec3 mul(const Mat3& m, Vec3 v) { return m.c[0] * v.x + m.c[1] * v.y + m.c[2] * v.z; }
EQ_INLINE constexpr Vec3 mulTransposed(const Mat3& m, Vec3 v) { return {dot(m.c[0], v), dot(m.c[1], v), dot(m.c[2], v)}; }
EQ_INLINE constexpr Mat3 mul(const Mat3& a, const Mat3& b) { return {{mul(a, b.c[0]), mul(a, b.c[1]), mul(a, b.c[2])}}; }
EQ_INLINE constexpr Mat3 operator+(const Mat3& a, const Mat3& b) { return {{a.c[0] + b.c[0], a.c[1] + b.c[1], a.c[2] + b.c[2]}}; }
EQ_INLINE constexpr Mat3 operator*(const Mat3& a, f32 s) { return {{a.c[0] * s, a.c[1] * s, a.c[2] * s}}; }
EQ_INLINE constexpr Mat3 transpose(const Mat3& m) {
  return {{{m.c[0].x, m.c[1].x, m.c[2].x}, {m.c[0].y, m.c[1].y, m.c[2].y}, {m.c[0].z, m.c[1].z, m.c[2].z}}};
}
EQ_INLINE constexpr f32 determinant(const Mat3& m) { return dot(m.c[0], cross(m.c[1], m.c[2])); }
Mat3 inverse(const Mat3& m); // without one: all noughts
Mat3 toMat3(Quat q);
Quat toQuat(const Mat3& m); // the columns have length 1 and stand square to each other
// The principal axes of a symmetric matrix, such as an inertia: m = r * diagonal(d) * transpose(r).
void diagonalize(const Mat3& m, Vec3& d, Quat& r);

// Place, turn and one size for all directions. A child is mul(parent, local).
struct Transform {
  Vec3 p;
  Quat q;
  f32 scale = 1;
};
EQ_INLINE Vec3 apply(const Transform& t, Vec3 v) { return t.p + rotate(t.q, v * t.scale); }
EQ_INLINE Vec3 applyBack(const Transform& t, Vec3 v) { return rotateBack(t.q, v - t.p) / t.scale; }
EQ_INLINE Transform mul(const Transform& a, const Transform& b) { return {apply(a, b.p), normalize(a.q * b.q), a.scale * b.scale}; }
EQ_INLINE Transform inverse(const Transform& t) {
  const Quat q = conjugate(t.q);
  const f32 s = 1 / t.scale;
  return {rotate(q, -t.p) * s, q, s};
}
EQ_INLINE Transform lerp(const Transform& a, const Transform& b, f32 t) { return {lerp(a.p, b.p, t), nlerp(a.q, b.q, t), lerp(a.scale, b.scale, t)}; }

struct alignas(16) Mat4 {
  Vec4 c[4] = {{1, 0, 0, 0}, {0, 1, 0, 0}, {0, 0, 1, 0}, {0, 0, 0, 1}};
};
EQ_INLINE Vec4 mul(const Mat4& m, Vec4 v) {
  const F4 r = wide(m.c[0]) * F4(v.x) + wide(m.c[1]) * F4(v.y) + wide(m.c[2]) * F4(v.z) + wide(m.c[3]) * F4(v.w);
  Vec4 o;
  r.store(&o.x);
  return o;
}
EQ_INLINE Vec3 mulPoint(const Mat4& m, Vec3 p) { return mul(m, Vec4(p, 1)).xyz(); }
EQ_INLINE Vec3 mulDirection(const Mat4& m, Vec3 d) { return mul(m, Vec4(d, 0)).xyz(); }
EQ_INLINE Mat4 mul(const Mat4& a, const Mat4& b) {
  Mat4 r;
  const F4 x = wide(a.c[0]), y = wide(a.c[1]), z = wide(a.c[2]), w = wide(a.c[3]);
  for (int i = 0; i < 4; i++) (x * F4(b.c[i].x) + y * F4(b.c[i].y) + z * F4(b.c[i].z) + w * F4(b.c[i].w)).store(&r.c[i].x);
  return r;
}
Mat4 transpose(const Mat4& m);
Mat4 inverse(const Mat4& m); // without one: all noughts
Mat4 inverseAffine(const Mat4& m); // the last row is 0 0 0 1
Mat4 toMat4(const Transform& t);
Mat4 compose(Vec3 p, Quat q, Vec3 scale);
// For a camera at the place of `t` that looks along its -Z.
Mat4 viewOf(const Transform& t);
Transform lookAt(Vec3 from, Vec3 to, Vec3 up = {0, 1, 0});
// Near is 1 and far is 0, because that keeps the most digits far away. A far of infinity is allowed.
Mat4 perspective(f32 fovY, f32 aspect, f32 near, f32 far);
Mat4 orthographic(f32 left, f32 right, f32 bottom, f32 top, f32 near, f32 far);

struct Aabb {
  Vec3 lo = Vec3(3.4e38f), hi = Vec3(-3.4e38f); // empty
  static Aabb around(Vec3 centre, Vec3 half) { return {centre - half, centre + half}; }
  constexpr bool empty() const { return !(lo.x <= hi.x && lo.y <= hi.y && lo.z <= hi.z); }
  Vec3 centre() const { return (lo + hi) * .5f; }
  Vec3 half() const { return (hi - lo) * .5f; }
};
EQ_INLINE Aabb join(const Aabb& a, const Aabb& b) { return {min(a.lo, b.lo), max(a.hi, b.hi)}; }
EQ_INLINE Aabb join(const Aabb& a, Vec3 p) { return {min(a.lo, p), max(a.hi, p)}; }
EQ_INLINE Aabb grow(const Aabb& a, f32 by) { return {a.lo - Vec3(by), a.hi + Vec3(by)}; }
EQ_INLINE bool overlaps(const Aabb& a, const Aabb& b) {
  return a.lo.x <= b.hi.x && a.hi.x >= b.lo.x && a.lo.y <= b.hi.y && a.hi.y >= b.lo.y && a.lo.z <= b.hi.z && a.hi.z >= b.lo.z;
}
EQ_INLINE bool contains(const Aabb& a, Vec3 p) { return p.x >= a.lo.x && p.x <= a.hi.x && p.y >= a.lo.y && p.y <= a.hi.y && p.z >= a.lo.z && p.z <= a.hi.z; }
EQ_INLINE f32 area(const Aabb& a) {
  const Vec3 d = a.hi - a.lo;
  return 2 * (d.x * d.y + d.y * d.z + d.z * d.x);
}
// The box around a box that was turned and moved.
Aabb transform(const Mat4& m, const Aabb& a);

// n.p + d = 0, and above nought in front of it.
struct Plane {
  Vec3 n;
  f32 d = 0;
  static Plane through(Vec3 p, Vec3 n) { return {n, -dot(n, p)}; }
};
EQ_INLINE f32 distance(const Plane& p, Vec3 v) { return dot(p.n, v) + p.d; }

struct Ray {
  Vec3 from, along; // of length 1
};
// Where a ray enters and leaves a box. False where it misses, or beyond `reach`.
bool intersect(const Ray& r, const Aabb& b, f32 reach, f32& enter, f32& leave);

// What a camera sees: six planes that look inwards. The two spare ones repeat the first, so that eight fill two registers.
struct Frustum {
  F4 x[2], y[2], z[2], d[2];
  static Frustum of(const Mat4& viewProjection); // of perspective() or orthographic() times viewOf()
};
bool sees(const Frustum& f, const Aabb& b);
bool sees(const Frustum& f, Vec3 centre, f32 radius);
}  // namespace eq
