// A place and three columns, as the matrices of three.js have them, so that script's own numbers can be read
// without turning them round. May hold scale and shear: the bones of the game are stretched to fit each rider.
#pragma once
#include "core/math.h"

namespace eq::anim {
struct Frame {
  Vec3 x{1, 0, 0}, y{0, 1, 0}, z{0, 0, 1}, at;
};
EQ_INLINE Vec3 turn(const Frame& m, Vec3 d) { return m.x * d.x + m.y * d.y + m.z * d.z; }
EQ_INLINE Vec3 apply(const Frame& m, Vec3 p) { return turn(m, p) + m.at; }
EQ_INLINE Frame operator*(const Frame& a, const Frame& b) { return {turn(a, b.x), turn(a, b.y), turn(a, b.z), apply(a, b.at)}; }
EQ_INLINE Frame frameOf(Quat q, Vec3 at, f32 scale = 1) {
  const f32 x = q.x + q.x, y = q.y + q.y, z = q.z + q.z;
  const f32 xx = q.x * x, yy = q.y * y, zz = q.z * z, xy = q.x * y, xz = q.x * z, yz = q.y * z, wx = q.w * x, wy = q.w * y, wz = q.w * z;
  return {Vec3(1 - yy - zz, xy + wz, xz - wy) * scale, Vec3(xy - wz, 1 - xx - zz, yz + wx) * scale, Vec3(xz + wy, yz - wx, 1 - xx - yy) * scale, at};
}
EQ_INLINE Frame inverse(const Frame& m) {
  const Vec3 a = cross(m.y, m.z), b = cross(m.z, m.x), c = cross(m.x, m.y);
  const f32 d = 1 / dot(m.x, a);
  const Vec3 x = Vec3(a.x, b.x, c.x) * d, y = Vec3(a.y, b.y, c.y) * d, z = Vec3(a.z, b.z, c.z) * d;
  return {x, y, z, -(x * m.at.x + y * m.at.y + z * m.at.z)};
}
EQ_INLINE Frame read16(const f32* m) { return {{m[0], m[1], m[2]}, {m[4], m[5], m[6]}, {m[8], m[9], m[10]}, {m[12], m[13], m[14]}}; }
EQ_INLINE void write16(f32* m, const Frame& f) {
  const f32 out[16] = {f.x.x, f.x.y, f.x.z, 0, f.y.x, f.y.y, f.y.z, 0, f.z.x, f.z.y, f.z.z, 0, f.at.x, f.at.y, f.at.z, 1};
  for (int i = 0; i < 16; i++) m[i] = out[i];
}
} // namespace eq::anim
