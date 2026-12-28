// After a stumble or a slip: does he find his feet? engine/horse/saves.h.
#include "horse/saves.h"

#include "core/hash.h"
#include "core/test.h"
#include <cstdio>

namespace eq::horse {
namespace {
constexpr f32 kTick = 1.f / 120;
Room room;
Save him;
// A canter in a light turn, down or up a little, with the blow at any moment of the stride. True if he went down.
bool falls(u32 k, f32 how, f32 slides = 0, f32 turn = .15f, f32 tired = 0) {
  Blow b;
  b.speed = 6.2f + .1f * f32(k % 7), b.phase = f32(k) / 24, b.lead = k % 2 ? 1 : -1, b.leg = k % 4 < 2 ? 1 : 3;
  b.turn = k % 2 ? turn : -turn, b.slope = f32(i32(k % 3) - 1) * .04f;
  b.dives = 2.2f * how, b.back = 70 * how, b.slides = slides, b.tired = tired;
  if (slides > 0) b.leg = k % 4 < 2 ? 0 : 2;
  trips(room, him, warmblood(), b);
  while (saves(room, him, warmblood(), {b.speed, b.turn}, kTick) == Ends::Open)
    if (him.t > 5) return true;
  return him.ends == Ends::Fell;
}
u32 fallen(f32 how, f32 slides = 0, f32 turn = .15f, f32 tired = 0) {
  u32 n = 0;
  for (u32 k = 0; k < 24; k++) n += falls(k, how, slides, turn, tired);
  return n;
}
// Somebody on him in the two-point seat of a round. True if they part, whatever becomes of him.
bool throws(u32 k, f32 how, f32 well, bool& down) {
  Blow b;
  b.gait = k % 2 ? Gait::Gallop : Gait::Canter;
  b.speed = k % 2 ? 8.f + .05f * f32(k) : 5.8f + .03f * f32(k), b.phase = f32(k * 9 % 24) / 24;
  b.lead = k % 4 < 2 ? 1 : -1, b.leg = k % 3 ? 1 : 3, b.turn = f32(b.lead) * .005f * f32(k);
  b.back = 56 * how, b.dives = 1.8f * how;
  Sits on;
  on.there = true, on.well = well, on.seat.rises = .55f, on.seat.lean = .3f;
  trips(room, him, warmblood(), b, on);
  while (saves(room, him, warmblood(), {b.speed, b.turn}, kTick) == Ends::Open && him.t < 5) {}
  down = him.ends == Ends::Fell;
  return !him.rider.on;
}
}  // namespace

EQ_TEST(a_rider_goes_with_a_light_stumble_and_not_with_a_hard_one) {
  u32 off[3] = {}, fell[3] = {};
  constexpr f32 kHow[3] = {0, .4f, 1.2f};
  for (u32 i = 0; i < 3; i++)
    for (u32 k = 0; k < 24; k++) {
      bool down;
      off[i] += throws(k, kHow[i], 1, down), fell[i] += down;
    }
  EXPECT(off[0] == 0 && fell[0] <= 1);
  EXPECT(off[1] <= 3);
  EXPECT(off[2] > off[1] + 5);
}
EQ_TEST(a_rider_is_the_same_on_every_machine) {
  u64 h = 0;
  bool down;
  for (u32 k = 0; k < 6; k++) throws(k, .4f + .2f * f32(k), .6f, down), h = h * 31 + hashOf(him.body.state), h = h * 31 + hashOf(him.rider.state);
  SAME_BITS("horse.saves.rider", h);
}
EQ_TEST(a_stumble_is_decided_by_his_feet) {
  EXPECT(fallen(0) <= 1);  // he is put into the middle of a stride, and once he does not come to terms with it
  const u32 light = fallen(.4f), hard = fallen(2);
  EXPECT(light <= 4);
  EXPECT(hard > light + 3);
}
// At the end of a long course his muscles give less. He canters on without going down, but a trip that he could catch in the morning can be too much.
EQ_TEST(a_tired_horse_catches_himself_less_often) {
  u32 fresh = 0, tired = 0;
  for (f32 how : {.6f, 1.f, 1.4f}) fresh += fallen(how), tired += fallen(how, 0, .15f, 1);
  std::printf("of 72 trips he goes down in %u fresh and %u with nothing left\n", fresh, tired);
  EXPECT(fallen(0, 0, .15f, 1) <= 1);
  EXPECT(tired > fresh + 4);
}
// A hind hoof finds no hold for a sixth of a second, in a turn that no horse can hold after that: he goes wide.
EQ_TEST(a_slip_in_a_turn_is_mostly_saved) {
  EXPECT(fallen(0, .16f, .7f) <= 6);
}
EQ_TEST(the_picture_goes_over_into_him_and_back) {
  Blow b;
  b.speed = 6.5f, b.dives = .6f, b.back = 20, b.leg = 1;
  trips(room, him, warmblood(), b);
  EXPECT(seen(him) == 0);
  f32 most = 0, was = 0, jump = 0;
  while (saves(room, him, warmblood(), {b.speed, 0}, kTick) == Ends::Open)
    most = max(most, seen(him)), jump = max(jump, eq::abs(seen(him) - was)), was = seen(him);
  EXPECT(him.ends == Ends::Saved);
  EXPECT(most == 1);
  EXPECT(jump < .12f);
  EXPECT(was < .05f);
}
EQ_TEST(a_stumble_is_the_same_on_every_machine) {
  u64 h = 0;
  for (u32 k = 0; k < 6; k++) falls(k, .5f + .3f * f32(k)), h = h * 31 + hashOf(him.body.state);
  SAME_BITS("horse.saves", h);
}
}  // namespace eq::horse
