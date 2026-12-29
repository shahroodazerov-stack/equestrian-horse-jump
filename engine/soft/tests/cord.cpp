#include "soft/cord.h"
#include "core/test.h"

namespace eq::soft {
namespace {
struct Rope {
  Heap heap{MemTag::Soft, 1 << 18};
  Array<Vec3> at{heap};
  Cord* cord = nullptr;
  Rope(Vec3 from, Vec3 to, int n, const Leather& made = {}) {
    for (int i = 0; i <= n; i++) at.push(lerp(from, to, f32(i) / f32(n)));
    cord = Cord::make(heap, at.span(), made);
  }
  ~Rope() { anim::destroy(heap, cord); }
  f32 stretched() const {
    f32 most = 0;
    for (int i = 1; i < cord->places(); i++)
      most = max(most, abs(distance(cord->at(i), cord->at(i - 1)) / (cord->along(i) - cord->along(i - 1)) - 1));
    return most;
  }
};
} // namespace
EQ_TEST(cord_hangs_between_two_hands_as_a_chain_does) {
  Rope r({0, 2, 0}, {2, 2, 0}, 40, {.weight = .12f, .stiff = .0002f});
  for (int i = 0; i < 900; i++) r.cord->hold(0, {0, 2, 0}), r.cord->hold(1, {1.2f, 2, 0}), r.cord->step(1 / 60.f, 12, {});
  EXPECT(r.stretched() < .01f);
  // A chain of 2 m over 1.2 m: sinh(x) / x = 2 / 1.2 at x = 1.859, so it hangs down by a (cosh x - 1) with a = .3228.
  const f32 x = 1.859f, a = .6f / x, deep = a * ((exp(x) + exp(-x)) / 2 - 1);
  EXPECT_NEAR(2 - r.cord->at(20).y, deep, .02f);
  EXPECT_NEAR(r.cord->at(20).x, .6f, .01f);
}
EQ_TEST(cord_stays_over_a_bar_and_slides_off_a_steep_one) {
  // Over a level bar, as long on one side as on the other: friction holds it there.
  const auto over = [](f32 tip) {
    Rope r({0, 1.55f, -.6f}, {0, 1.55f, .6f}, 30);
    const Round bar[] = {{{-1, 1.4f - tip, 0}, {1, 1.4f + tip, 0}, .1f, .1f}};
    Around a;
    a.rounds = {bar, 1}, a.ground = 0;
    for (int i = 0; i < 240; i++) r.cord->step(1 / 60.f, 10, a);
    f32 high = 0;
    for (int i = 0; i <= 30; i++) high = max(high, r.cord->at(i).y);
    return Vec2(high, r.cord->at(15).x);
  };
  const Vec2 level = over(0), steep = over(.8f);
  EXPECT(level.x > 1.45f && abs(level.y) < .02f);
  EXPECT(steep.x < .05f); // it lies on the ground
}
EQ_TEST(cord_lies_on_the_ground_and_rests) {
  Rope r({0, 1, 0}, {1.4f, 1.3f, .2f}, 30);
  Around a;
  a.up = normalize(Vec3(.1f, 1, 0)), a.ground = -.2f;
  for (int i = 0; i < 300; i++) r.cord->step(1 / 60.f, 10, a);
  for (int i = 0; i <= 30; i++) {
    const f32 high = dot(r.cord->at(i), a.up) - a.ground;
    EXPECT(high > .0055f && high < .02f);
    EXPECT(length(r.cord->speed(i)) < .02f);
    // Flat on it.
    EXPECT(abs(dot(r.cord->out(i), a.up)) > .95f);
  }
  EXPECT(r.stretched() < .02f);
}
EQ_TEST(cord_is_pulled_along_by_its_end_and_does_not_give) {
  Rope r({0, 1, 0}, {1.4f, 1, 0}, 30);
  Around a;
  a.ground = 0;
  f32 most = 0;
  for (int i = 0; i < 240; i++) {
    const f32 t = f32(i) / 60;
    r.cord->hold(0, {-6 * t, 1 + .15f * eq::sin(12 * t), 0}), r.cord->step(1 / 60.f, 12, a);
    if (i > 30) most = max(most, distance(r.cord->at(0), r.cord->at(30)));
  }
  EXPECT(most < 1.415f && most > 1.2f);
  EXPECT(r.stretched() < .02f);
}
EQ_TEST(cord_that_begins_inside_something_comes_out_without_a_leap) {
  Rope r({0, 1.4f, -.5f}, {0, 1.4f, .5f}, 30);
  const Round bar[] = {{{-1, 1.35f, 0}, {1, 1.35f, 0}, .2f, .2f}};
  Around a;
  a.rounds = {bar, 1}, a.ground = 0;
  f32 high = 0, fast = 0;
  for (int i = 0; i < 90; i++) {
    r.cord->step(1 / 60.f, 16, a);
    for (int k = 0; k <= 30; k++) high = max(high, r.cord->at(k).y), fast = max(fast, r.cord->speed(k).y);
  }
  EXPECT(high < 1.63f); // the bar ends at 1.55. All at once it flew up to twice that
  EXPECT(fast < 2.6f);
  EXPECT(r.cord->at(15).y > 1.5f); // and there it lies
}
EQ_TEST(a_ribbon_flutters_on_who_rides_and_keeps_its_length) {
  Heap heap{MemTag::Soft, 1 << 16};
  Vec3 at[10];
  for (int i = 0; i < 10; i++) at[i] = {0, -.022f * f32(i), 0};
  Cord& c = *Cord::make(heap, at, {.weight = .005f, .stiff = 4e-6f, .thick = .004f, .inner = 1.5f, .broad = .03f, .slips = .1f});
  constexpr f32 dt = 1 / 120.f;
  const Vec3 rides(7, 0, 0);
  Around around;
  around.goes = rides, around.wind = {.way = {1, 0, 0}, .speed = 3.5f, .whirl = .5f, .size = .3f, .seconds = 1};
  f32 low = 9, high = -9;
  for (int i = 0; i < 600; i++) {
    c.hold(0, rides * dt);
    c.step(dt, 4, around);
    c.shift(-rides * dt), around.wind.seconds += dt;
    f32 l = 0;
    for (int k = 1; k < 10; k++) l += distance(c.at(k), c.at(k - 1));
    EXPECT_NEAR(l, .198f, .016f);
    if (i > 120) low = min(low, c.at(9).y), high = max(high, c.at(9).y);
  }
  EXPECT(c.at(9).x < -.12f);
  EXPECT(high - low > .03f && low > -.17f);
  anim::destroy(heap, &c);
}
} // namespace eq::soft
