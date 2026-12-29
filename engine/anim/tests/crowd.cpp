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
EQ_TEST(a_hand_closes_on_what_it_is_given_and_a_foot_stays_where_it_is) {
  Standing s;
  // Shoulders, elbows, wrists, fingers and thumbs, then hips, knees and ankles, about as they are on a man.
  const struct {
    int b;
    Vec3 at;
  } body[] = {{8, {0, .45f, .18f}},     {10, {0, .17f, .20f}},  {12, {.02f, -.08f, .21f}}, {14, {.03f, -.17f, .21f}}, {16, {.03f, -.21f, .21f}},
              {18, {.06f, -.12f, .19f}}, {20, {0, -.05f, .09f}}, {22, {.01f, -.47f, .09f}}, {24, {-.02f, -.87f, .09f}}};
  for (const auto& p : body)
    for (int i = 0; i < 2; i++) {
      f32* const j = s.joint + 3 * (p.b + i);
      j[0] = p.at.x, j[1] = p.at.y, j[2] = i ? p.at.z : -p.at.z;
    }
  const auto where = [&](int b) { return Vec3{s.where[3 * b], s.where[3 * b + 1], s.where[3 * b + 2]}; };
  Vec3 last[26] = {};
  u64 all = 0;
  for (int t = 0; t < 40; t++) {
    const f32 a = f32(t) * .05f;
    s.of.lean = -.2f - .5f * eq::sin(a);
    for (int i = 0; i < 2; i++) {
      s.of.hold[i] = {{.32f, .10f + .15f * eq::sin(a + f32(i)), i ? .12f : -.05f}, 1, {.2f, 1, .1f}, 1, {-.3f, -.6f, i ? .7f : -.7f}, {}};
      s.of.step[i] = {{.05f, -.80f, i ? .11f : -.11f}, 1, i ? .2f : -.2f, 0, .2f};
    }
    s.go();
    for (int i = 0; i < 2; i++) {
      const auto& h = s.of.hold[i];
      const Vec3 grip{h.at[0], h.at[1], h.at[2]}, ankle{s.of.step[i].at[0], s.of.step[i].at[1], s.of.step[i].at[2]};
      EXPECT(length(where(12 + i) - grip) < .09f), EXPECT(length(where(14 + i) - grip) < .06f);
      EXPECT(length(where(24 + i) - ankle) < 1e-3f);
      EXPECT(where(22 + i).x > where(24 + i).x), EXPECT((i ? 1 : -1) * where(10 + i).z > .15f);
      EXPECT_NEAR(length(where(10 + i) - where(8 + i)), .2807f, 2e-3f);
    }
    for (int b = 0; b < 26; b++) {
      if (t) EXPECT(length(where(b) - last[b]) < .035f);
      last[b] = where(b);
    }
    all = hash64(s.laid, sizeof s.laid, all);
  }
  // Half of it is half way there.
  s.of.hold[0].with = 0;
  s.go();
  const Vec3 free = where(12);
  s.of.hold[0].with = .5f;
  s.go();
  EXPECT(length(where(12) - free) > .05f);
  SAME_BITS("hands and feet", all);
}
