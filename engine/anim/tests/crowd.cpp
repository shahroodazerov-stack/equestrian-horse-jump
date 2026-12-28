#include "anim/crowd.h"
#include "core/hash.h"
#include "core/test.h"
using namespace eq;
using namespace eq::anim;
namespace {
struct Standing {
  f32 joint[78], pose[104] = {}, laid[208], where[78];
  Bystander of = {};
  Standing() {
    for (int b = 0; b < 26; b++) {
      joint[3 * b] = .02f * f32(b % 3), joint[3 * b + 1] = .05f * f32(b), joint[3 * b + 2] = b < 6 ? 0 : b & 1 ? .15f : -.15f;
      pose[4 * b + 3] = 1;
    }
    of.joint = joint, of.count = 1, of.pose[0] = pose, of.weight[0] = 1, of.size = 1, of.still = 1, of.sunk = 1, of.leg = .85f, of.gap = 30;
  }
  void go() { lay(of, laid, where); }
};
} // namespace
EQ_TEST(whoever_does_nothing_stands_as_he_was_made) {
  Standing s;
  s.go();
  for (int i = 0; i < 78; i++) EXPECT_NEAR(s.where[i], s.joint[i], 1e-5f);
  for (int b = 0; b < 26; b++) {
    if (b == 4 || b == 5) continue; // he looks down into the ring a little
    EXPECT_NEAR(s.laid[8 * b + 3], 1, 1e-5f);
    for (int k = 4; k < 8; k++) EXPECT_NEAR(s.laid[8 * b + k], 0, 1e-5f);
  }
}
EQ_TEST(a_head_follows_the_horse_and_no_neck_breaks) {
  Standing s;
  s.of.pull = 1, s.of.eager = 1;
  f32 last = 0;
  for (int i = 0; i < 9; i++) {
    s.of.aim = -1.3f + .325f * f32(i);
    s.go();
    const f32 turn = eq::atan2(2 * (s.laid[40] * s.laid[42] - s.laid[43] * s.laid[41]), 1 - 2 * (square(s.laid[41]) + square(s.laid[42])));
    EXPECT(eq::abs(turn) < 1.7f);
    if (i) EXPECT(turn > last);
    last = turn;
  }
}
EQ_TEST(everybody_keeps_bones_as_long_as_they_are) {
  Standing s;
  s.of.goes = 1, s.of.lean = .2f, s.of.shoulders = .5f, s.of.arm[0] = .3f, s.of.close[1] = .5f, s.of.over = .02f, s.of.legs = 1, s.of.bend = .2f;
  u64 all = 0;
  for (int i = 0; i < 20; i++) {
    for (int k = 0; k < 2; k++) {
      const f32 at = f32(i) * .3f + f32(k) * kPi;
      s.of.walk[k] = {.42f * eq::cos(at), .5f - .4f * eq::sin(at), .3f * eq::cos(at), -.34f * eq::cos(at), .2f};
    }
    s.go();
    const Vec3 hip{s.where[60], s.where[61], s.where[62]}, knee{s.where[66], s.where[67], s.where[68]};
    const Vec3 a{s.joint[60], s.joint[61], s.joint[62]}, b{s.joint[66], s.joint[67], s.joint[68]};
    EXPECT_NEAR(length(knee - hip), length(b - a), 1e-5f);
    all = hash64(s.laid, sizeof s.laid, all);
  }
  SAME_BITS("near figures", all);
}
