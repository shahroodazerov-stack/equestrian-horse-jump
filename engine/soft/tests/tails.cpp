#include "soft/tails.h"
#include "core/test.h"

namespace eq::soft {
namespace {
constexpr f32 dt = 1 / 120.f;
// A flat back 25 cm below the seam.
Tails coat() {
  Tails t;
  t.made = {.link = .08f, .weight = .010f, .lead = .008f, .area = .021f, .stiff = .0006f, .inner = 6, .from = .1f, .apart = .04f, .under = {}};
  for (f32& y : t.made.under) y = 1.6f;
  for (Tails::Frame* f : {&t.now.from, &t.now.to}) {
    f->q[3] = 1;
    for (int s = 0; s < 2; s++)
      f->seam[s][0] = -.1f, f->seam[s][1] = 1.85f, f->seam[s][2] = s ? .05f : -.05f, f->way[s][0] = -.3f, f->way[s][1] = -.95f;
  }
  for (int s = 0; s < 2; s++)
    for (int i = 0; i < Tails::places; i++)
      t.now.at[s][i][0] = -.1f - .08f * f32(i), t.now.at[s][i][1] = 1.85f, t.now.at[s][i][2] = t.now.from.seam[s][2];
  return t;
}
void go(Tails& t, Vec3 v) {
  t.now.from = t.now.to;
  t.now.to.p[0] += v.x * dt, t.now.to.p[1] += v.y * dt, t.now.to.p[2] += v.z * dt;
  t.now.seconds += dt;
  tailsStep(t, dt);
}
f32 longest(const Tails& t) {
  f32 most = 0;
  for (int s = 0; s < 2; s++)
    for (int i = 1; i < Tails::places; i++)
      most = max(most, abs(distance(Vec3{t.now.at[s][i][0], t.now.at[s][i][1], t.now.at[s][i][2]},
                                    Vec3{t.now.at[s][i - 1][0], t.now.at[s][i - 1][1], t.now.at[s][i - 1][2]}) -
                           .08f));
  return most;
}
} // namespace
EQ_TEST(tails_come_to_lie_on_the_back) {
  Tails t = coat();
  tailsBegin(t, 0);
  for (int i = 0; i < 360; i++) go(t, {});
  for (int s = 0; s < 2; s++) {
    EXPECT_NEAR(t.now.at[s][7][1], 1.626f, .012f);
    EXPECT(t.now.at[s][7][0] < -.3f);
    for (int i = 0; i < Tails::places; i++) EXPECT(t.now.at[s][i][1] > 1.605f);
  }
  EXPECT(abs(t.goes[0][6]) < .5f);
}
EQ_TEST(tails_fly_up_when_the_back_drops_away_and_fall_again) {
  Tails t = coat();
  tailsBegin(t, 0);
  for (int i = 0; i < 240; i++) go(t, {6, 0, 0});
  f32 top = 0, fall = 0;
  for (int i = 0; i < 40; i++) fall += 9.81f * dt, go(t, {6, -fall, 0}), top = max(top, t.now.at[0][7][1]);
  EXPECT(top > 1.68f);
  for (int i = 0; i < 120; i++) fall = max(0.f, fall - 25 * dt), go(t, {6, -fall, 0});
  EXPECT(t.now.at[0][7][1] < 1.72f);
}
EQ_TEST(tails_keep_their_length_and_do_not_leap) {
  Tails t = coat();
  tailsBegin(t, 0);
  f32 was = t.now.at[0][7][1], leap = 0;
  for (int i = 0; i < 1200; i++) {
    const f32 phase = f32(i) * dt * 11;
    go(t, {5, 1.1f * sin(phase), .3f * sin(.5f * phase)});
    if (i > 60) leap = max(leap, abs(t.now.at[0][7][1] - was));
    was = t.now.at[0][7][1];
  }
  EXPECT(longest(t) < .004f);
  EXPECT(leap < .08f);
}
EQ_TEST(tails_do_not_fold_back_on_themselves) {
  Tails t = coat();
  tailsBegin(t, 0);
  for (int i = 0; i < 1800; i++) {
    const f32 phase = f32(i) * dt * 6;
    // Slow and swaying, so that they lie and are pushed from the seam.
    for (int s = 0; s < 2; s++) t.now.to.seam[s][0] = -.1f - .03f * sin(phase), t.now.to.way[s][0] = -.3f + .15f * cos(phase);
    go(t, {1.5f, .2f * sin(2 * phase), .1f * sin(phase)});
    for (int s = 0; s < 2; s++)
      for (int k = 3; k < Tails::places; k++) EXPECT(t.now.at[s][k][0] < t.now.at[s][k - 1][0]);
  }
}
EQ_TEST(tails_feel_the_wind_of_the_place_when_he_stands) {
  f32 most[2] = {};
  for (int windy = 0; windy < 2; windy++) {
    Tails t = coat();
    t.now.wind[0] = windy ? -7.f : -1.f;
    tailsBegin(t, 0);
    for (int i = 0; i < 1500; i++) {
      go(t, {});
      if (i > 300) most[windy] = max(most[windy], t.now.at[0][7][1]);
    }
  }
  EXPECT(most[0] < 1.632f);
  EXPECT(most[1] > 1.65f && most[1] < 2.05f);
}
} // namespace eq::soft
