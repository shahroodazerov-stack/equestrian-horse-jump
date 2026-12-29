#include "spread.h"

namespace eq::horse {
namespace {
// Six equations. A is symmetric and more than nought, and once it is split many right sides cost little.
void split6(f32 a[6][6]) {
  for (u32 i = 0; i < 6; i++) {
    for (u32 k = 0; k < i; k++) {
      f32 s = a[i][k];
      for (u32 j = 0; j < k; j++) s -= a[i][j] * a[k][j] * a[j][j];
      a[i][k] = s / a[k][k];
    }
    f32 d = a[i][i];
    for (u32 j = 0; j < i; j++) d -= a[i][j] * a[i][j] * a[j][j];
    a[i][i] = max(d, 1e-9f);
  }
}
void with6(const f32 a[6][6], f32* x) {
  for (u32 i = 0; i < 6; i++)
    for (u32 j = 0; j < i; j++) x[i] -= a[i][j] * x[j];
  for (u32 i = 0; i < 6; i++) x[i] /= a[i][i];
  for (u32 i = 6; i-- > 0;)
    for (u32 j = i + 1; j < 6; j++) x[i] -= a[j][i] * x[j];
}
// What it can give that is nearest to p, in units of the weight.
Vec3 inCone(const Bearer& b, Vec3 p, f32 scale) {
  f32 up = dot(p, b.normal);
  const Vec3 side = p - up * b.normal;
  const f32 across = length(side), most = b.most * scale;
  if (across <= b.grip * up && up <= most) return p;
  up = clamp((up + b.grip * across) / (1 + b.grip * b.grip), 0.f, most);
  return up * b.normal + side * (across > b.grip * up ? b.grip * up / across : 1.f);
}
Vec3 nearest(const Bearer& b, Vec3 p, f32 scale) {
  // One after the other and then once more is near enough: the others are asked again anyway. The ground has the last word.
  for (u32 round = 0; round < (b.count ? 2u : 0u); round++) {
    for (u32 i = 0; i < b.count; i++) {
      const Bearer::Bound& x = b.bounds[i];
      const f32 is = dot(x.along, p), over = is - clamp(is, x.from * scale, x.to * scale);
      if (over != 0) p -= x.along * (over / lengthSquared(x.along));
    }
    p = inCone(b, p, scale);
  }
  return b.count ? p : inCone(b, p, scale);
}
}  // namespace

// A hoof only pushes, and slides if it pushes too far aside. An iron only pulls, a knee only presses. To share out first and cut off
// afterwards what cannot be had leaves the pushes that were planned against it, and those throw horse and rider. So each gives
// only what it can, and the others come to terms with that, a few times over (the method of alternating directions: Boyd and
// others, 2011).
Spatial spread(Bearer* on, u32 count, const Spatial& all, f32 weight, f32 tall, f32 softPush, f32 softTurn, u32 rounds) {
  EQ_ASSERT(count <= kMostBearers);
  constexpr f32 kPulls = 30;  // how strongly what is wanted and what can be had draw each other
  const f32 arm = 1 / (tall * .5f), scale = 1 / weight;
  const f32 want[6] = {all.v.x * scale, all.v.y * scale, all.v.z * scale, all.w.x * scale * arm, all.w.y * scale * arm, all.w.z * scale * arm};
  Vec3 r[kMostBearers], can[kMostBearers], owes[kMostBearers], mid[kMostBearers];
  f32 k[kMostBearers], m[6][6] = {};
  for (u32 i = 0; i < 6; i++) m[i][i] = i < 3 ? .004f * softPush : .008f * softTurn;
  for (u32 n = 0; n < count; n++) {
    on[n].gives = {};
    if (on[n].ready <= 0) continue;
    r[n] = on[n].arm * arm, k[n] = 1 / (1 / on[n].ready + kPulls);
    can[n] = nearest(on[n], on[n].asks * scale, scale);
    const f32 X[3][3] = {{0, -r[n].z, r[n].y}, {r[n].z, 0, -r[n].x}, {-r[n].y, r[n].x, 0}};
    for (u32 i = 0; i < 3; i++) {
      m[i][i] += k[n];
      for (u32 j = 0; j < 3; j++) m[i + 3][j] += k[n] * X[i][j], m[i + 3][j + 3] += k[n] * (X[i][0] * X[j][0] + X[i][1] * X[j][1] + X[i][2] * X[j][2]);
    }
  }
  split6(m);
  for (u32 round = 0; round < rounds; round++) {
    f32 x[6];
    for (u32 i = 0; i < 6; i++) x[i] = want[i];
    for (u32 n = 0; n < count; n++) {
      if (on[n].ready <= 0) continue;
      mid[n] = k[n] * (on[n].asks * (scale / on[n].ready) + kPulls * (can[n] - owes[n]));
      const Vec3 w = cross(r[n], mid[n]);
      for (u32 i = 0; i < 3; i++) x[i] -= mid[n][int(i)], x[3 + i] -= w[int(i)];
    }
    with6(m, x);
    const Vec3 f{x[0], x[1], x[2]}, w{x[3], x[4], x[5]};
    for (u32 n = 0; n < count; n++) {
      if (on[n].ready <= 0) continue;
      const Vec3 is = mid[n] + k[n] * (f + cross(w, r[n]));
      can[n] = nearest(on[n], is + owes[n], scale), owes[n] += is - can[n];
    }
  }
  Spatial left = all;
  for (u32 n = 0; n < count; n++) {
    if (on[n].ready > 0) on[n].gives = weight * can[n];
    left.v -= on[n].gives, left.w -= cross(on[n].arm, on[n].gives);
  }
  return left;
}
}  // namespace eq::horse
