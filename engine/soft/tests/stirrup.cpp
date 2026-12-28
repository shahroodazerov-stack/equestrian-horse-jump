#include "soft/stirrup.h"
#include "core/test.h"

namespace eq::soft {
namespace {
// A barrel of 28 cm to each side, with the right stirrup on it.
Stirrup made() {
  Stirrup s;
  s.made = {.bar = {0, 1.45f, .26f}, .leather = .62f, .tall = .125f, .lies = -1.3f, .left = -.6f, .low = .45f, .side = {}};
  for (f32& z : s.made.side) z = .28f;
  s.from = s.to = {{0, 0, 0}, {0, 0, 0, 1}, 0};
  const Quat q = Quat::around({0, 1, 0}, -1.3f);
  s.shown = {{0, .83f, .32f}, {q.x, q.y, q.z, q.w}, 0};
  return s;
}
void run(Stirrup& s, f32 seconds) {
  for (int i = 0; i < int(seconds * 60); i++) stirrupStep(s, 1 / 60.f), s.from = s.to;
}
} // namespace
EQ_TEST(stirrup_comes_to_rest_below_its_bar) {
  Stirrup s = made();
  s.shown.eye[0] = .25f, s.shown.eye[1] = .88f;
  stirrupBegin(s, 0);
  run(s, 30);
  EXPECT_NEAR(s.shown.eye[0], 0.f, .02f);
  EXPECT_NEAR(s.shown.eye[1], .83f, .01f);
  EXPECT(length(s.eyeGoes) < .05f);
}
EQ_TEST(stirrup_swings_in_the_time_of_a_pendulum) {
  Stirrup s = made();
  // Off the horse, so that nothing holds it up.
  for (f32& z : s.made.side) z = .05f;
  s.made.bar[2] = .26f, s.shown.eye[2] = .26f, s.shown.eye[0] = .06f, s.shown.eye[1] = .8329f;
  stirrupBegin(s, 0);
  int crossed = 0, first = 0, last = 0;
  f32 was = .06f;
  for (int i = 1; i < 900; i++) {
    stirrupStep(s, 1 / 60.f);
    if ((was > 0) != (s.shown.eye[0] > 0)) last = i, first = first ? first : i, crossed++;
    was = s.shown.eye[0];
  }
  // Between that of .62 m and that of .745 m, whole swings: 1.58 to 1.73 s.
  const f32 whole = 2 * f32(last - first) / 60 / f32(crossed - 1);
  EXPECT(crossed > 8 && whole > 1.56f && whole < 1.74f);
}
EQ_TEST(stirrup_knocks_and_stays_outside_of_the_horse) {
  Stirrup s = made();
  s.from.p[0] = -.11f;
  stirrupBegin(s, 1 / 60.f), s.from = s.to;
  f32 most = 0;
  for (int i = 0; i < 600; i++) {
    // He rocks from side to side and goes forward, as in the canter.
    const f32 roll = .12f * sin(f32(i + 1) * .19f);
    s.to = {{f32(i + 1) * .11f, .05f * sin(f32(i + 1) * .19f), 0}, {sin(roll / 2), 0, 0, cos(roll / 2)}, 0};
    stirrupStep(s, 1 / 60.f), s.from = s.to;
    most = max(most, s.shown.hits);
    EXPECT(s.shown.eye[2] > .285f);
    EXPECT(distance({s.shown.eye[0], s.shown.eye[1], s.shown.eye[2]}, {0, 1.45f, .26f}) < .63f);
  }
  EXPECT(most > .2f && most < 4);
}
EQ_TEST(stirrup_lies_on_the_ground_beside_a_fallen_horse) {
  Stirrup s = made();
  stirrupBegin(s, 0);
  // He rolls onto the other side within a second, and this one ends up on top of him; then onto this one.
  for (int i = 0; i < 60; i++) {
    const f32 a = -1.5f * f32(i + 1) / 60;
    s.to = {{0, .3f - 1.2f * cos(a), 1.2f * sin(a) * -1.f}, {sin(a / 2), 0, 0, cos(a / 2)}, 0};
    s.to.p[1] = .32f - cos(a) * 1.2f + (1 - f32(i + 1) / 60) * .88f;
    stirrupStep(s, 1 / 60.f), s.from = s.to;
  }
  run(s, 4);
  EXPECT(s.eye.y > .011f && s.tread.y > .011f);
  EXPECT(length(s.eyeGoes) < .1f && length(s.treadGoes) < .1f);
  EXPECT(isFinite(s.eye) && isFinite(s.tread));
}
EQ_TEST(stirrup_that_was_thrown_over_the_back_comes_down_on_its_own_side) {
  Stirrup s = made();
  s.shown.eye[0] = -.1f, s.shown.eye[1] = 1.95f, s.shown.eye[2] = -.1f;
  stirrupBegin(s, 0);
  run(s, 12);
  EXPECT_NEAR(s.shown.eye[1], .83f, .02f);
  EXPECT(s.shown.eye[2] > .28f);
}
EQ_TEST(stirrup_left_too_far_from_its_bar_is_not_thrown_up) {
  Stirrup s = made();
  const f32 low = s.made.bar[1] - s.made.leather;
  s.shown.eye[0] = s.made.bar[0] + .05f, s.shown.eye[1] = low - .03f;
  stirrupBegin(s, 1 / 120.f);
  f32 top = low;
  for (int i = 0; i < 120; i++) stirrupStep(s, 1 / 120.f), top = max(top, s.shown.eye[1]);
  EXPECT(top < low + .05f);
}
} // namespace eq::soft
