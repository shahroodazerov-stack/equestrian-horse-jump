#include "soft/flaps.h"
#include "core/test.h"

namespace eq::soft {
namespace {
constexpr f32 dt = 1 / 120.f;
Flaps coat() {
  Flaps f;
  f.made = {.seam = {{-.07f, .09f, -.06f}, {-.07f, .09f, .06f}},
            .down = {-.45f, -.893f, 0},
            .out = {-.893f, .45f, 0},
            .length = .13f,
            .weight = .05f,
            .area = .045f,
            .stiff = .028f,
            .inner = 5};
  f.now.from.q[3] = f.now.to.q[3] = 1;
  return f;
}
// One picture on, the hips going so fast.
void go(Flaps& f, Vec3 v) {
  f.now.from = f.now.to;
  f.now.to.p[0] += v.x * dt, f.now.to.p[1] += v.y * dt, f.now.to.p[2] += v.z * dt;
  f.now.seconds += dt;
  flapsStep(f, dt);
}
// Mean and most while he rides on evenly.
struct Seen {
  f32 mean, most, least;
};
Seen rides(Flaps& f, f32 speed, f32 seconds) {
  Seen s{0, 0, 9};
  const int n = int(seconds / dt);
  for (int i = 0; i < n; i++)
    go(f, {speed, 0, 0}), s.mean += f.now.off[0] / f32(n), s.most = max(s.most, f.now.off[0]), s.least = min(s.least, f.now.off[0]);
  return s;
}
} // namespace
EQ_TEST(flaps_lie_on_who_sits_still) {
  Flaps f = coat();
  f.now.off[0] = 1, f.now.off[1] = .5f;
  flapsBegin(f, 0);
  rides(f, 0, 1.5f);
  EXPECT(f.now.off[0] < .01f && f.now.off[1] < .01f);
  EXPECT(abs(f.now.side[0]) < .03f);
}
EQ_TEST(flaps_stand_off_more_the_faster_he_goes) {
  Flaps walk = coat(), canter = coat(), gallop = coat();
  for (Flaps* f : {&walk, &canter, &gallop}) flapsBegin(*f, 0);
  rides(walk, 1.7f, 1), rides(canter, 6.5f, 1), rides(gallop, 12, 1);
  const Seen a = rides(walk, 1.7f, 6), b = rides(canter, 6.5f, 6), c = rides(gallop, 12, 6);
  EXPECT(a.mean < .05f);
  EXPECT(b.mean > a.mean && c.mean > b.mean + .05f);
  EXPECT(c.most - c.least > .1f); // and it is never still there
  EXPECT(c.most < 1.6f);
}
EQ_TEST(flaps_come_up_as_he_falls_and_clap_down_at_the_landing) {
  Flaps f = coat();
  flapsBegin(f, 0);
  rides(f, 6, 1);
  f32 fall = 0, top = 0;
  for (int i = 0; i < 44; i++) fall += 9.81f * dt, go(f, {6, -fall, 0}), top = max(top, f.now.off[0]);
  EXPECT(top > .45f);
  f32 claps = 0;
  for (int i = 0; i < 60; i++) fall = max(0.f, fall - 25 * dt), go(f, {6, -fall, 0}), claps = max(claps, f.now.claps);
  EXPECT(claps > .5f);
  EXPECT(f.now.off[0] < .4f);
}
EQ_TEST(flaps_hang_up_his_back_when_he_is_upside_down) {
  Flaps f = coat();
  const Quat q = Quat::around({0, 0, 1}, 3.f);
  f.now.from = f.now.to = {{0, 1, 0}, {q.x, q.y, q.z, q.w}};
  flapsBegin(f, 0);
  rides(f, 0, 2);
  EXPECT(f.now.off[0] > .6f && f.now.off[1] > .6f);
}
EQ_TEST(flaps_begin_as_drawn_and_do_not_leap) {
  Flaps f = coat();
  f.now.off[0] = .5f, f.now.off[1] = .3f, f.now.side[1] = .1f;
  f.now.to.p[0] = 6 * dt;
  flapsBegin(f, dt);
  f32 was = .5f;
  for (int i = 0; i < 240; i++) {
    if (i) go(f, {6, 0, 0});
    else flapsStep(f, dt);
    EXPECT(abs(f.now.off[0] - was) < .08f);
    was = f.now.off[0];
  }
}
} // namespace eq::soft
