#include "core/test.h"
#include "horse/rig.h"

namespace eq::horse {
EQ_TEST(the_drawn_horse_stands_when_he_does) {
  const Anatomy& a = warmblood();
  Body b;
  static Work w;
  Rigged r;
  place(b, a, 3, 5, .7f, {});
  b.state = standing(a), b.state.p = {3, a.height, 5}, b.state.q = Quat::around({0, 1, 0}, -.7f);
  rigged(b.state, a, w, 0, r);
  EXPECT_NEAR(r.yaw, .7f, 1e-5f);
  for (const Turned& t : r.bone)
    for (u32 k = 0; k < 16; k++) EXPECT_NEAR(t.m[k], k % 5 ? 0.f : 1.f, 2e-5f);
  // The places that docs/horse-rig.md names.
  EXPECT_NEAR(r.shoulder[kRightFore][0], .690f, 1e-4f);
  EXPECT_NEAR(r.shoulder[kRightFore][1], 1.225f, 1e-4f);
  EXPECT_NEAR(r.shoulder[kRightFore][2], .167f, 1e-4f);
}

EQ_TEST(a_drawn_bone_goes_where_his_goes) {
  const Anatomy& a = warmblood();
  static Room room;
  static Body b;
  static Work w;
  Order o;
  o.wish.gait = Gait::Canter, o.wish.speed = 5.4f, o.yaw = 2;
  enter(room, b, a, o, 0, 0, {});
  for (u32 i = 0; i < 200; i++) step(room, b, a, o, {}, 1.f / 120);
  Rigged r;
  rigged(b.state, a, w, 0, r);
  const SinCos yaw = sincos(r.yaw);
  for (u32 k = 0; k < kLegs; k++) {
    // The middle of the sole, through the drawn hoof and through his own.
    const Limb& l = a.leg[k];
    const u32 end = l.first + l.count - 1u;
    const Vec3 mid = (l.toe + l.heel) * .5f, own = pointOn(w, end, mid), at = a.bind[end] + mid;
    const f32* m = r.bone[kRigLegs + 5 * k + 3].m;
    const f32 x = -at.z, y = at.y, z = at.x, px = m[0] * x + m[4] * y + m[8] * z + m[12] + a.bind[kChest].z, py = m[1] * x + m[5] * y + m[9] * z + m[13], pz = m[2] * x + m[6] * y + m[10] * z + m[14];
    EXPECT_NEAR(r.x + px * yaw.sin + pz * yaw.cos, own.x, 2e-4f);
    EXPECT_NEAR(py, own.y, 2e-4f);
    EXPECT_NEAR(r.z - px * yaw.cos + pz * yaw.sin, own.z, 2e-4f);
  }
}

EQ_TEST(he_takes_over_from_the_drawn_one) {
  const Anatomy& a = warmblood();
  static Room room;
  static Body b;
  static Work w, v;
  Order o;
  o.wish.gait = Gait::Canter, o.wish.speed = 5.8f, o.yaw = -1.3f;
  enter(room, b, a, o, 0, 0, {});
  State was, now;
  Rigged r;
  for (u32 i = 0; i < 120; i++) {
    const State before = b.state;
    step(room, b, a, o, {}, 1.f / 120);
    if (i % 7) continue;
    rigged(before, a, w, 0, r), posed(r, a, was);
    rigged(b.state, a, w, 0, r), posed(r, a, now);
    hurries(a.model, was, now, 1.f / 120);
    place(a.model, now, v);
    for (u32 k = 0; k < kLegs; k++) {
      const Limb& l = a.leg[k];
      const u32 end = l.first + l.count - 1u;
      EXPECT_NEAR(length(pointOn(v, end, l.toe) - pointOn(w, end, l.toe)), 0, 2e-3f);
      for (u32 d = l.dof; d < l.dof + l.count; d++) EXPECT_NEAR(now.angle[d], b.state.angle[d], 5e-3f);
    }
    for (u32 d = 0; d < 6; d++) EXPECT_NEAR(now.speed[d], b.state.speed[d], .6f);
  }
}
}  // namespace eq::horse
