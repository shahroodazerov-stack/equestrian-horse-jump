// What a rider has of him: horse/felt.h, fed with movements whose forces are known.
#include "horse/felt.h"
#include "horse/anatomy.h"
#include "core/hash.h"
#include "core/test.h"
#include <cstdio>
using namespace eq;
using namespace eq::horse;

namespace {
constexpr f32 kDt = 1.f / 120, kPi2 = 6.2831853f;
Drawn halts() {
  Drawn d;
  d.high = 1.25f;
  for (u32 k = 0; k < kLegs; k++) d.down[k] = true, d.foot[k] = k == kLeftFore || k == kRightFore ? .57f : -.75f;
  return d;
}
// A trot whose trunk goes up and down like a sine, and leaves the ground for a moment: each pair of legs stands for `duty` of a stride.
Drawn trots(f32 t, f32 speed, f32 strides, f32 bounce, f32 duty) {
  Drawn d;
  d.speed = speed, d.high = 1.25f - bounce * eq::cos(2 * kPi2 * strides * t);
  for (u32 k = 0; k < kLegs; k++) {
    const bool front = k == kLeftFore || k == kRightFore;
    // The middle of the stance is where he is lowest.
    const f32 phase = fract(strides * t + (k == kLeftHind || k == kRightFore ? 0 : .5f) + duty / 2 + 1), way = speed / strides * duty;
    d.down[k] = phase < duty, d.foot[k] = (front ? .57f : -.75f) + (phase < duty ? way * (.5f - phase / duty) : way * ((phase - duty) / (1 - duty) - .5f));
  }
  return d;
}
}  // namespace

EQ_TEST(a_horse_who_stands_bears_his_weight) {
  Feels f;
  for (int i = 0; i < 600; i++) feels(f, halts(), kDt);
  const Felt& o = f.felt;
  EXPECT(eq::abs(o.load[kLeftFore] - .285f) < .01f), EXPECT(eq::abs(o.load[kRightHind] - .215f) < .01f), EXPECT(eq::abs(o.seat - 1) < .001f), EXPECT(eq::abs(o.up) < .001f), EXPECT(eq::abs(o.surge) < .02f), EXPECT(o.push == 0);
}

EQ_TEST(the_legs_bear_him_over_a_whole_stride) {
  Feels f;
  f32 mean = 0, seat = 0, most[2] = {}, wrong = 0, brakes = 0, drives = 0;
  u64 hash = 0;
  const int stride = 80, all = stride * 6;
  for (int i = 0; i < all + stride * 4; i++) {
    const Drawn d = trots(f32(i) * kDt, 3.6f, 1.5f, .027f, .42f);
    feels(f, d, kDt);
    if (i < stride * 4) continue;
    const Felt& o = f.felt;
    for (u32 k = 0; k < kLegs; k++) mean += o.load[k] / all, most[k & 1] = max(most[k & 1], o.load[k]);
    wrong = max(wrong, eq::abs(o.load[kLeftHind] / .43f - o.load[kRightFore] / .57f)), seat += o.seat / all, brakes = min(brakes, o.surge), drives = max(drives, o.surge);
    hash = hashOf(o, hash);
  }
  std::printf("trot: %.2f of his weight on his legs in the mean, the saddle %.2f, at most %.2f on a hind leg and %.2f on a foreleg, %.1f to %.1f m/s2 ahead\n", double(mean), double(seat), double(most[0]), double(most[1]), double(brakes), double(drives));
  EXPECT(eq::abs(mean - 1) < .06f), EXPECT(eq::abs(seat - 1) < .03f);
  // Measured: about 1.1 on a foreleg and .9 on a hind leg at a working trot.
  EXPECT(most[1] > .95f && most[1] < 1.4f), EXPECT(most[0] > .7f && most[0] < 1.1f), EXPECT(wrong < .35f);
  EXPECT(brakes < -.5f && drives > .5f);
  SAME_BITS("felt at the trot", hash);
}

EQ_TEST(his_hind_legs_push_him_off_and_the_saddle_falls_away) {
  Feels f;
  Drawn d = halts();
  d.speed = 6;
  f32 push = 0, falls = 9, hung = 0, goes = 0;
  for (int i = 0; i < 150; i++) feels(f, d, kDt);
  // For a fifth of a second he is thrown up at 2 g from behind, then he flies.
  d.down[kLeftFore] = d.down[kRightFore] = false, d.over = true;
  for (int i = 0; i < 90; i++) {
    const bool on = i < 24;
    goes += (on ? 2.f : -1.f) * kGravity * kDt, d.high += goes * kDt;
    if (!on) d.down[kLeftHind] = d.down[kRightHind] = false;
    feels(f, d, kDt);
    push = max(push, f.felt.push);
    if (i > 40) falls = min(falls, f.felt.seat), hung = max(hung, f.felt.load[kLeftHind] + f.felt.load[kLeftFore]);
  }
  std::printf("off the ground with %.2f of his weight behind, %.2f in the saddle in the air\n", double(push), double(falls));
  EXPECT(push > 2.8f && push < 3.2f), EXPECT(falls < .05f), EXPECT(hung < .02f);
}

EQ_TEST(what_is_shown_of_the_landing_is_felt) {
  Feels f;
  Drawn d = halts();
  d.speed = 6, d.shown = 1, d.stands[kLeftHind] = d.stands[kRightHind] = 0, d.stands[kLeftFore] = .6f, d.stands[kRightFore] = 1.9f, d.rein[0] = .5f, d.rein[1] = 1;
  for (int i = 0; i < 60; i++) feels(f, d, kDt);
  EXPECT(eq::abs(f.felt.load[kRightFore] - 1.9f) < .01f), EXPECT(f.felt.load[kLeftHind] < .01f), EXPECT(f.felt.seat > 2.3f), EXPECT(f.felt.surge < -.5f);
  EXPECT(f.felt.rein[0] > 20 && f.felt.rein[0] < 50), EXPECT(f.felt.rein[1] > 90);
  // Put somewhere else, up a hill, he does not leap.
  d.high += 7, d.ground += 7, d.shown = 0;
  feels(f, d, kDt), feels(f, d, kDt);
  EXPECT(f.felt.seat < 2.6f && f.felt.seat > .8f), EXPECT(eq::abs(f.felt.up) < .01f);
}
