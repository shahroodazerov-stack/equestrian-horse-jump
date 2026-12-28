#include "spread.h"

namespace eq::horse {
namespace {
// Six equations. A is symmetric and more than nought.
void solve6(f32 a[6][6], f32* x) {
  for (u32 i = 0; i < 6; i++) {
    for (u32 k = 0; k < i; k++) {
      f32 s = a[i][k];
      for (u32 j = 0; j < k; j++) s -= a[i][j] * a[k][j] * a[j][j];
      a[i][k] = s / a[k][k];
    }
    f32 d = a[i][i];
    for (u32 j = 0; j < i; j++) d -= a[i][j] * a[i][j] * a[j][j];
    a[i][i] = max(d, 1e-9f);
    for (u32 j = 0; j < i; j++) x[i] -= a[i][j] * x[j];
  }
  for (u32 i = 0; i < 6; i++) x[i] /= a[i][i];
  for (u32 i = 6; i-- > 0;)
    for (u32 j = i + 1; j < 6; j++) x[i] -= a[j][i] * x[j];
}
bool within(Bearer& b) {
  f32 up = dot(b.gives, b.normal);
  const Vec3 side = b.gives - up * b.normal;
  const f32 across = length(side), top = clamp(up, 0.f, b.most), room = b.grip * top;
  if (up == top && across <= room) return true;
  b.gives = top * b.normal + side * (across > room ? room / across : 1.f);
  return false;
}
}  // namespace

Spatial spread(Bearer* feet, u32 count, const Spatial& all, f32 weight, f32 tall, f32 softPush, f32 softTurn) {
  // Moments are counted in units of the weight at arm's length, so that all six are alike.
  const f32 arm = 1 / (tall * .5f), scale = 1 / weight;
  Spatial left = all;
  bool fixed[kMostBearers] = {};
  EQ_ASSERT(count <= kMostBearers);
  for (u32 i = 0; i < count; i++) {
    feet[i].gives = feet[i].asks;
    if (feet[i].ready <= 0) feet[i].gives = {}, fixed[i] = true;
    left.v -= feet[i].gives, left.w -= cross(feet[i].arm, feet[i].gives);
  }
  for (u32 round = 0; round < 3; round++) {
    f32 m[6][6] = {}, x[6] = {left.v.x * scale, left.v.y * scale, left.v.z * scale, left.w.x * scale * arm, left.w.y * scale * arm, left.w.z * scale * arm};
    for (u32 i = 0; i < 6; i++) m[i][i] = i < 3 ? .004f * softPush : .008f * softTurn;
    bool any = false;
    for (u32 n = 0; n < count; n++) {
      if (fixed[n]) continue;
      any = true;
      const Vec3 r = feet[n].arm * arm;
      const f32 k = feet[n].ready;
      // [1, X] times its transpose, where X turns a push into its moment.
      const f32 X[3][3] = {{0, -r.z, r.y}, {r.z, 0, -r.x}, {-r.y, r.x, 0}};
      for (u32 i = 0; i < 3; i++) {
        m[i][i] += k;
        for (u32 j = 0; j < 3; j++) {
          m[i + 3][j] += k * X[i][j];
          f32 s = 0;
          for (u32 t = 0; t < 3; t++) s += X[i][t] * X[j][t];
          m[i + 3][j + 3] += k * s;
        }
      }
    }
    if (!any) break;
    solve6(m, x);
    const Vec3 f{x[0], x[1], x[2]}, w{x[3], x[4], x[5]};
    bool all_ = true;
    left = all;
    for (u32 n = 0; n < count; n++) {
      if (!fixed[n]) {
        feet[n].gives += weight * feet[n].ready * (f + cross(w, feet[n].arm * arm));
        if (!within(feet[n])) fixed[n] = true, all_ = false;
      }
      left.v -= feet[n].gives, left.w -= cross(feet[n].arm, feet[n].gives);
    }
    if (all_) break;
  }
  return left;
}
}  // namespace eq::horse
