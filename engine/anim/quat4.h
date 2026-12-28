// Four turns at once, and four joints or four figures at once.
#pragma once
#include "anim/frame.h"
#include "anim/wide.h"

namespace eq::anim {
struct Q4 {
  F4 x, y, z, w;
  static Q4 none() { return {F4::zero(), F4::zero(), F4::zero(), F4(1.f)}; }
};
EQ_INLINE Q4 spread(Quat q) { return {F4(q.x), F4(q.y), F4(q.z), F4(q.w)}; }
EQ_INLINE Quat lane(const Q4& q, int i) { return {q.x[i], q.y[i], q.z[i], q.w[i]}; }
EQ_INLINE void setLane(Q4& q, int i, Quat v) { q.x.set(i, v.x), q.y.set(i, v.y), q.z.set(i, v.z), q.w.set(i, v.w); }
EQ_INLINE Vec3 lane(const V3x4& v, int i) { return {v.x[i], v.y[i], v.z[i]}; }
EQ_INLINE void setLane(V3x4& v, int i, Vec3 a) { v.x.set(i, a.x), v.y.set(i, a.y), v.z.set(i, a.z); }

EQ_INLINE Q4 operator*(Q4 a, Q4 b) {
  return {a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
          a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z};
}
EQ_INLINE Q4 operator+(Q4 a, Q4 b) { return {a.x + b.x, a.y + b.y, a.z + b.z, a.w + b.w}; }
EQ_INLINE Q4 operator*(Q4 a, F4 s) { return {a.x * s, a.y * s, a.z * s, a.w * s}; }
EQ_INLINE Q4 conjugate(Q4 a) { return {-a.x, -a.y, -a.z, a.w}; }
EQ_INLINE F4 dot(Q4 a, Q4 b) { return a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w; }
EQ_INLINE Q4 select(B4 m, Q4 a, Q4 b) { return {select(m, a.x, b.x), select(m, a.y, b.y), select(m, a.z, b.z), select(m, a.w, b.w)}; }
// What has no length becomes no turn.
EQ_INLINE Q4 normalize(Q4 a) {
  const F4 l = dot(a, a);
  const B4 some = l > F4(1e-20f);
  return select(some, a * (F4(1.f) / sqrt(select(some, l, F4(1.f)))), Q4::none());
}
EQ_INLINE V3x4 rotate(Q4 q, V3x4 v) {
  const V3x4 u{q.x, q.y, q.z}, t = cross(u, v) * F4(2.f);
  return v + t * q.w + cross(u, t);
}
EQ_INLINE V3x4 rotateBack(Q4 q, V3x4 v) { return rotate(conjugate(q), v); }
// The same turn is two sets of numbers. This is the one that lies on the side of b.
EQ_INLINE Q4 sideOf(Q4 a, Q4 b) {
  const F4 s = copySign(F4(1.f), dot(a, b));
  return a * s;
}
// The shorter way from a to b at an even pace. A straight line between the numbers hurries in the middle, and the
// polynomial takes that out (A. Kapoulkine, "Approximating slerp", 2018). Within .0008 radians of the exact one.
EQ_INLINE Q4 mix(Q4 a, Q4 b, F4 t) {
  const F4 c = dot(a, b), d = abs(c);
  const F4 A = F4(1.0904f) + d * (F4(-3.2452f) + d * (F4(3.55645f) - d * F4(1.43519f)));
  const F4 B = F4(.848013f) + d * (F4(-1.06021f) + d * F4(.215638f));
  const F4 h = t - F4(.5f), u = t + t * h * (t - F4(1.f)) * (A * h * h + B);
  return normalize(a * (F4(1.f) - u) + b * copySign(u, c));
}
// The turn as an axis times its angle, and back. The angle is at most half a turn.
EQ_INLINE V3x4 turnOf(Q4 q) {
  q = q * copySign(F4(1.f), q.w);
  const V3x4 v{q.x, q.y, q.z};
  const F4 s = length(v);
  const B4 some = s > F4(1e-6f);
  return v * select(some, atan2(s, q.w) * F4(2.f) / select(some, s, F4(1.f)), F4(2.f));
}
EQ_INLINE Q4 fromTurn(V3x4 v) {
  const F4 a = length(v);
  const B4 some = a > F4(1e-4f);
  const SinCos4 h = sincos(a * F4(.5f));
  const V3x4 u = v * select(some, h.sin / select(some, a, F4(1.f)), F4(.5f));
  return normalize(Q4{u.x, u.y, u.z, select(some, h.cos, F4(1.f))});
}

// Four joints of one figure, or one joint of four figures.
struct Joint4 {
  V3x4 p;
  Q4 q;
  F4 s; // one size in every direction
};
EQ_INLINE Joint4 mix(const Joint4& a, const Joint4& b, F4 t) { return {lerp(a.p, b.p, t), mix(a.q, b.q, t), lerp(a.s, b.s, t)}; }
EQ_INLINE Joint4 select(B4 m, const Joint4& a, const Joint4& b) { return {select(m, a.p, b.p), select(m, a.q, b.q), select(m, a.s, b.s)}; }
EQ_INLINE Transform lane(const Joint4& j, int i) { return {lane(j.p, i), lane(j.q, i), j.s[i]}; }
EQ_INLINE void setLane(Joint4& j, int i, const Transform& t) { setLane(j.p, i, t.p), setLane(j.q, i, t.q), j.s.set(i, t.scale); }

// Four frames at once.
struct Frame4 {
  V3x4 x, y, z, at;
};
EQ_INLINE V3x4 turn(const Frame4& m, V3x4 d) { return m.x * d.x + m.y * d.y + m.z * d.z; }
EQ_INLINE V3x4 apply(const Frame4& m, V3x4 p) { return turn(m, p) + m.at; }
EQ_INLINE Frame4 operator*(const Frame4& a, const Frame4& b) { return {turn(a, b.x), turn(a, b.y), turn(a, b.z), apply(a, b.at)}; }
EQ_INLINE Frame4 frameOf(const Joint4& j) {
  const Q4& q = j.q;
  const F4 x = q.x + q.x, y = q.y + q.y, z = q.z + q.z, one(1.f);
  const F4 xx = q.x * x, yy = q.y * y, zz = q.z * z, xy = q.x * y, xz = q.x * z, yz = q.y * z, wx = q.w * x, wy = q.w * y, wz = q.w * z;
  return {V3x4(one - yy - zz, xy + wz, xz - wy) * j.s, V3x4(xy - wz, one - xx - zz, yz + wx) * j.s, V3x4(xz + wy, yz - wx, one - xx - yy) * j.s, j.p};
}
EQ_INLINE Frame lane(const Frame4& f, int i) { return {lane(f.x, i), lane(f.y, i), lane(f.z, i), lane(f.at, i)}; }
} // namespace eq::anim
