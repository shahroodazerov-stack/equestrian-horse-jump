// What stands in his way and gives: he moves it, and it holds him back by as much.
#include "core/test.h"
#include "horse/body.h"

using namespace eq;
using namespace eq::horse;
namespace {
struct Rides {
  Room room;
  Body b;
  Order o;
  Told t;
};
// A pole as a jump has it, 3.6 m and 14 kg. It falls and lies on the ground.
struct Pole {
  Block is{.at = {}, .half = {1.8f, .05f, .05f}, .kg = 14, .round = .05f};
  void step(const Shoved& s, f32 dt) {
    const f32 m = is.kg, i = m * is.half.x * is.half.x / 3;
    is.goes += s.push / m, is.goes.y -= kGravity * dt;
    Vec3 turn = cross(s.at - is.at, s.push) / i;
    turn.x = 0, is.spins += turn;
    if (is.at.y < is.round) is.at.y = is.round, is.goes = {is.goes.x * .9f, max(is.goes.y, 0.f), is.goes.z * .9f}, is.spins *= .9f;
    is.at += is.goes * dt, is.lies = integrate(is.lies, is.spins, dt);
  }
};
// He canters against it. Gives how fast he goes a second later, and `most`: what he gave it, N s.
f32 against(Rides& r, f32 high, f32 kg, f32& most, Pole& pole, bool& fell) {
  constexpr f32 dt = 1.f / 120;
  r.o = {}, r.o.wish.gait = Gait::Canter, r.o.wish.speed = 5.5f;
  Shoved got[1] = {};
  pole = {}, pole.is.kg = kg, pole.is.at = {0, high, -4};
  enter(r.room, r.b, warmblood(), r.o, 0, 0, {});
  bool hung = true;
  Vec3 all{};
  for (u32 i = 0; i < 200; i++) {
    const Ground g{.blocks = {&pole.is, 1}, .shoved = got};
    step(r.room, r.b, warmblood(), r.o, g, dt, &r.t);
    // It hangs in its cups until he touches it.
    if (length(got[0].push) > 0) hung = false;
    all += got[0].push;
    if (!hung && kg > 0) pole.step(got[0], dt);
  }
  most = length(all), fell = r.b.fall.part != Feet::On;
  return -r.t.goes.z;
}
}  // namespace

EQ_TEST(a_pole_flies_and_he_goes_on) {
  static Rides r;
  Pole pole;
  f32 gave;
  bool fell;
  const f32 goes = against(r, .75f, 14, gave, pole, fell);
  // The pole goes with him or ahead of him: it cannot take more than its weight at a few times his speed.
  EXPECT(!fell && goes > 4 && gave > 14 * 2 && gave < 14 * 25);
  EXPECT(pole.is.at.z < -4.4f);
}
EQ_TEST(he_gets_back_what_he_gives) {
  // In one tick, with a pole in his chest: what it takes on, he loses.
  static Rides a, b;
  constexpr f32 dt = 1.f / 120;
  for (Rides* r : {&a, &b}) r->o = {}, r->o.wish.gait = Gait::Canter, r->o.wish.speed = 5.5f, enter(r->room, r->b, warmblood(), r->o, 0, 0, {});
  Work w;
  place(warmblood().model, a.b.state, w);
  Block pole{.at = pointOn(w, warmblood().spot[0].link, warmblood().spot[0].at) + Vec3{0, 0, -warmblood().spot[0].round - .04f}, .half = {1.8f, .05f, .05f}, .kg = 14, .round = .05f};
  Shoved got[1] = {};
  step(a.room, a.b, warmblood(), a.o, {.blocks = {&pole, 1}, .shoved = got}, dt);
  step(b.room, b.b, warmblood(), b.o, {}, dt);
  place(warmblood().model, a.b.state, w);
  const Vec3 with = momentum(warmblood().model, w).v;
  place(warmblood().model, b.b.state, w);
  const Vec3 lost = momentum(warmblood().model, w).v - with;
  EXPECT(-got[0].push.z > 14 * 3);
  EXPECT(length(lost - got[0].push) < .35f * length(got[0].push));
}
EQ_TEST(a_wall_takes_all_of_it) {
  static Rides r;
  Pole pole;
  f32 light, hard;
  bool fell, stopped;
  against(r, .75f, 14, light, pole, fell);
  against(r, .75f, 0, hard, pole, stopped);
  EXPECT(hard > 4 * light);
}
