#include "fall/person.h"
#include "core/hash.h"
#include "core/test.h"
namespace eq::fall {
namespace {
constexpr Lengths kBones{.44f, .43f, .29f, .26f, .09f, {0, .47f, .185f}, {-.01f, .55f, 0}, 72};
// Someone who stands in the air, all joints straight, turned as a whole and thrown.
void put(Person& p, Quat turn, Vec3 goes, f32 high) {
  p.make(kBones);
  const Vec3 c{0, .36f, 0};
  Vec3 at[kParts] = {{}, c, kBones.nape + Vec3{0, .10f, 0}};
  for (int s = 0; s < 2; s++) {
    const f32 o = s ? 1.f : -1.f, x = kBones.shoulder.z * o;
    at[kArmL + 2 * s] = {0, .47f - .145f, x}, at[kForeL + 2 * s] = {0, .47f - .29f - .13f, x}, at[kHandL + s] = {0, .47f - .55f - .085f, x};
    at[kThighL + 2 * s] = {0, -.22f, .09f * o}, at[kShinL + 2 * s] = {0, -.44f - .215f, .09f * o}, at[kFootL + s] = {.055f, -.87f - .045f, .09f * o};
  }
  for (int i = 0; i < kParts; i++) p.part[i] = {rotate(turn, at[i]) + Vec3{0, high, 0}, turn, goes, {}};
  p.begin();
}
} // namespace
EQ_TEST(whoever_falls_hangs_together_and_comes_to_rest) {
  u64 all = 0;
  for (int k = 0; k < 6; k++) {
    Person p;
    put(p, Quat::around(normalize(Vec3{.3f, .2f, 1}), -.5f - .6f * f32(k)), {f32(k) * 1.5f, .5f, .8f}, 1.8f);
    for (int b = 0; b < kBends; b++) p.want(b, {}, .3f);
    f32 hardest = 0;
    for (int n = 0; n < 600; n++) {
      p.step();
      for (f32 b : p.blow) hardest = max(hardest, b);
      const Vec3 a = p.part[kThighL].at + rotate(p.part[kThighL].turn, Vec3{0, -.22f, 0}),
                 b = p.part[kShinL].at + rotate(p.part[kShinL].turn, Vec3{0, .215f, 0});
      EXPECT(length(a - b) < 1e-3f);
    }
    EXPECT(hardest > .5f && p.met != 0);
    for (const Piece& q : p.part) EXPECT(length(q.goes) < .25f && q.at.y > .005f && q.at.y < .5f);
    all = hash64(p.part, sizeof p.part, all);
  }
  SAME_BITS("six falls", all);
}
EQ_TEST(a_rail_and_a_running_horse_are_in_his_way) {
  const auto falls = [&](int bars, Bar b) {
    Person p;
    put(p, Quat::around({0, 0, 1}, -1.4f), {}, 1.7f);
    p.bars = bars, p.bar[0] = b;
    for (int k = 0; k < kBends; k++) p.want(k, {}, .3f);
    f32 deepest = 0;
    u32 any = 0;
    for (int n = 0; n < 240; n++) {
      p.step(), any |= p.struck;
      // Nothing of the trunk goes through it.
      const Bar& s = p.bar[0];
      for (int i = 0; i < 2 && bars; i++) {
        const Vec3 d = s.to - s.from, off = p.part[i].at - (s.from + d * saturate(dot(p.part[i].at - s.from, d) / dot(d, d)));
        deepest = max(deepest, s.r + .06f - length(off));
      }
    }
    EXPECT(!bars == !any && deepest < .02f);
    return p.part[kPelvis].at;
  };
  // Across a rail a metre high he stays higher, or beside it: not where he falls without one.
  const Vec3 free = falls(0, {}), rail = falls(1, {{.1f, .9f, -2}, {.1f, .9f, 2}, .05f, {}});
  EXPECT(length(rail - free) > .15f);
  // A horse that runs into him takes him along.
  const Vec3 run = falls(1, {{-3.f, 1.1f, 0}, {-2.f, 1.1f, 0}, .28f, {6, 0, 0}});
  EXPECT(run.x > free.x + .3f);
}
EQ_TEST(he_lands_on_a_table_and_takes_a_pole_with_him) {
  // A table a metre high under him: he comes to lie on it.
  Person p;
  put(p, Quat::around({0, 0, 1}, -1.4f), {}, 1.8f);
  Bar table;
  table.from = table.to = {0, .5f, 0}, table.half = {1.4f, .48f, 1.4f}, table.r = .02f;
  p.bars = 1, p.bar[0] = table;
  for (int b = 0; b < kBends; b++) p.want(b, {}, .3f);
  for (int n = 0; n < 360; n++) p.step();
  for (const Piece& q : p.part) EXPECT(q.at.y > .98f && q.at.y < 1.5f && length(q.goes) < .3f);
  // A pole in the air. What he loses it gets: all that is there goes on as one.
  Person o;
  put(o, Quat::around({0, 0, 1}, -1.4f), {3, 0, 0}, 6);
  Bar pole;
  pole.from = {1.3f, 5.7f, -1.5f}, pole.to = {1.3f, 5.7f, 1.8f}, pole.r = .05f, pole.kg = 13;
  o.bars = 1, o.bar[0] = pole;
  for (int b = 0; b < kBends; b++) o.want(b, {}, .3f);
  f32 whole = 0;
  Vec3 given;
  for (int i = 0; i < kParts; i++) whole += o.weighs(i) * 3;
  for (int n = 0; n < 60; n++) o.step(), given += o.bar[0].push;
  f32 now = 0;
  for (int i = 0; i < kParts; i++) now += o.weighs(i) * o.part[i].goes.x;
  EXPECT(given.x > 10 && o.bar[0].goes.x > .8f && length(o.bar[0].spins) > .1f);
  EXPECT_NEAR(now + given.x, whole, .02f * whole);
  EXPECT_NEAR(o.bar[0].goes.x * 13, given.x, .01f * given.x);
}
EQ_TEST(in_the_air_he_falls_as_a_stone_falls) {
  Person p;
  put(p, {}, {3, 2, 0}, 20);
  for (int b = 0; b < kBends; b++) p.want(b, Quat::around({0, 0, 1}, b == kKneeL || b == kKneeR ? -1.f : .5f), 1);
  Vec3 was, now;
  const auto centre = [&] {
    Vec3 c;
    f32 kg = 0;
    for (int i = 0; i < kParts; i++) c += p.part[i].at * p.weighs(i), kg += p.weighs(i);
    return c / kg;
  };
  was = centre();
  for (int n = 0; n < 120; n++) p.step();
  now = centre();
  // Whatever he does with arms and legs, his weight goes on its way.
  EXPECT_NEAR(now.x - was.x, 3, .02f);
  EXPECT_NEAR(now.y - was.y, 2 - 4.905f, .04f);
  EXPECT_NEAR(now.z - was.z, 0, .02f);
  // And his knees are bent by then.
  const Quat q = conjugate(p.part[kThighL].turn) * p.part[kShinL].turn;
  EXPECT(2 * eq::atan2(q.z, q.w) < -.8f);
}
} // namespace eq::fall
