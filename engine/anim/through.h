// A curve through all of its points, evenly also where some of them lie close together: Catmull and Rom's, centripetal, as
// T.CatmullRomCurve3 of three.js draws it.
#pragma once
#include "core/math.h"

namespace eq::anim {
// One piece of it, from b to c. a and d are the points before and after.
struct Bow {
  Vec3 at0, by1, by2, by3;
  Vec3 at(f32 t) const { return at0 + (by1 + (by2 + by3 * t) * t) * t; }
};
inline Bow bow(Vec3 a, Vec3 b, Vec3 c, Vec3 d) {
  f32 t0 = sqrt(distance(a, b)), t1 = sqrt(distance(b, c)), t2 = sqrt(distance(c, d));
  if (t1 < 1e-4f) t1 = 1;
  if (t0 < 1e-4f) t0 = t1;
  if (t2 < 1e-4f) t2 = t1;
  const Vec3 m = ((b - a) / t0 - (c - a) / (t0 + t1) + (c - b) / t1) * t1, n = ((c - b) / t1 - (d - b) / (t1 + t2) + (d - c) / t2) * t1;
  return {b, m, (c - b) * 3 - m * 2 - n, (b - c) * 2 + m + n};
}
// Piece i of the curve through these. Before its first point and after its last it goes on as it came.
inline Bow bow(Span<const Vec3> k, int i) {
  const usize u = usize(i);
  const Vec3 b = k[u], c = k[u + 1];
  return bow(i ? k[u - 1] : b * 2 - c, b, c, u + 2 < k.size() ? k[u + 2] : c * 2 - b);
}
} // namespace eq::anim
