#include "reach.h"

namespace eq::horse {
f32 reach(const Anatomy& a, u32 leg, const Aim& aim, f32* q, u32 rounds) {
  const Limb& l = a.leg[leg];
  const Link* link = a.model.link + l.first;
  const u32 n = l.count, last = n - 1;
  // To the side by the first joint alone: all others turn in one plane.
  f32 across = 0;
  for (u32 k = 1; k < n; k++) across += link[k].at.x;
  const f32 rr = aim.sole.x * aim.sole.x + aim.sole.y * aim.sole.y, down = sqrt(max(rr - across * across, .01f));
  q[0] = clamp(wrapAngle(atan2(aim.sole.y, aim.sole.x) + atan2(down, across)), a.range[l.dof].least, a.range[l.dof].most);
  // In the plane: y and z. The end is the coffin joint, which the hoof puts above the sole.
  const Vec3 mid = (l.toe + l.heel) * .5f;
  const SinCos t = sincos(aim.tilt);
  const f32 y = -down - (mid.y * t.cos - mid.z * t.sin), z = aim.sole.z - (mid.y * t.sin + mid.z * t.cos);
  f32 left = 0;
  for (u32 round = 0; round < rounds; round++) {
    f32 py[kMostJoints], pz[kMostJoints];
    f32 cy = link[1].at.y, cz = link[1].at.z, sum = 0;
    for (u32 k = 1; k < last; k++) {
      py[k] = cy, pz[k] = cz, sum += q[k];
      const SinCos r = sincos(sum);
      const Vec3 on = link[k + 1].at;
      cy += on.y * r.cos - on.z * r.sin, cz += on.y * r.sin + on.z * r.cos;
    }
    // Towards how he likes to stand, and then with the least trouble to where the hoof belongs.
    f32 ey = y - cy, ez = z - cz, yy = 1e-4f, zz = 1e-4f, yz = 0, gy[kMostJoints], gz[kMostJoints], to[kMostJoints];
    left = sqrt(ey * ey + ez * ez);
    for (u32 k = 1; k < last; k++) {
      gy[k] = -(cz - pz[k]), gz[k] = cy - py[k];
      to[k] = aim.pose[k] - q[k];
      ey -= gy[k] * to[k], ez -= gz[k] * to[k];
      yy += aim.loose[k] * gy[k] * gy[k], zz += aim.loose[k] * gz[k] * gz[k], yz += aim.loose[k] * gy[k] * gz[k];
    }
    const f32 one = 1 / (yy * zz - yz * yz), fy = (zz * ey - yz * ez) * one, fz = (yy * ez - yz * ey) * one;
    for (u32 k = 1; k < last; k++) {
      const Range& r = a.range[l.dof + k];
      q[k] = clamp(q[k] + clamp(to[k] + aim.loose[k] * (gy[k] * fy + gz[k] * fz), -.6f, .6f), r.least, r.most);
    }
  }
  f32 sum = 0;
  for (u32 k = 1; k < last; k++) sum += q[k];
  q[last] = clamp(aim.tilt - sum, a.range[l.dof + last].least, a.range[l.dof + last].most);
  return left;
}
}  // namespace eq::horse
