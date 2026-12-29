// A horse who is asked for what no horse can do, on ground that nobody would ride on, among blows, bars, walls and water. He may go down, and most
// do. But he stays a horse: no number is lost, he never shoots away, spins like a top or sinks into the ground.
#include <cstdio>

#include "core/hash.h"
#include "core/test.h"
#include "horse/body.h"
#include "horse/through.h"
#include "horse/treads.h"

using namespace eq;
using namespace eq::horse;
static Room room;
static Treads treads;
static Through around;
static Body b;
static Rider rider;
static void hill(const void* self, f32 x, f32, Turf& t) {
  const f32 up = *static_cast<const f32*>(self), l = 1 / eq::sqrt(1 + up * up);
  t.height = up * x, t.normal = {-up * l, l, 0};
}

EQ_TEST(whatever_is_asked_of_him_he_stays_a_horse) {
  constexpr f32 kTick = 1.f / 120;
  f32 fast = 0, spins = 0, low = 9;
  u32 fell = 0, off = 0, lost = 0;
  u64 hash = 0;
  for (u32 s = 0; s < 48; s++) {
    u32 dice = s * 2654435761u + 12345;
    const auto any = [&](f32 a, f32 z) { return a + (z - a) * f32((dice = dice * 1664525u + 1013904223u) >> 8) / 16777216.f; };
    b = {}, rider = {}, treads = {}, around.clear();
    const f32 up = any(0, 1) < .3f ? any(-.25f, .25f) : 0;
    // One after the other: which argument is worked out first is up to the compiler.
    const f32 soil = any(0, .99f), wet = any(0, 1), firm = any(0, 1);
    treads.lies(phys::Footing(int(soil * f32(phys::footings))), wet, firm);
    if (any(0, 1) < .2f) around.water({{{-500, -9, -500}, {500, any(.1f, 1.4f), 500}}});
    Block blocks[3];
    const u32 many = u32(any(0, 3.99f));
    for (u32 i = 0; i < many; i++) {
      const bool bar = any(0, 1) < .5f;
      Block& x = blocks[i];
      x.at = {any(-3, 3), bar ? any(.3f, 1.4f) : .5f, any(-40, -3)}, x.yaw = any(-1, 1), x.half = bar ? Vec3{1.7f, .05f, .05f} : Vec3{any(.3f, 2), .5f, any(.1f, 1)};
      if (bar) x.round = .05f, x.kg = any(0, 1) < .7f ? any(8, 20) : 0;
    }
    Ground g{hill, &up};
    g.blocks = {blocks, many};
    g = around.under(treads.under(g));
    Order o;
    const auto wants = [&] { o.wish.gait = Gait(int(any(0, 5.05f))), o.wish.speed = any(-1, 16), o.wish.lead = any(0, 1) < .5f ? 1 : -1; };
    wants();
    enter(room, b, warmblood(), o, 0, 0, g);
    Up who{rider, usualRider(), {}};
    who.seat.rises = any(0, 1);
    mount(rider, usualRider(), warmblood(), b.state, who.seat);
    bool went = false;
    for (u32 k = 0; k < 1200; k++) {
      if (k % 60 == 0) {
        if (any(0, 1) < .5f) wants();
        o.turn = any(-1.5f, 1.5f), o.drift = any(-1, 1), o.lean = any(-.3f, .3f), o.bend = any(-1, 1), o.frame = any(-1, 1);
      }
      o.yaw += o.turn * kTick, o.fence = {}, o.shove = {};
      for (Vec3& x : o.knock) x = {};
      if (any(0, 1) < .01f) o.fence = {.high = any(.2f, 1.8f), .ahead = any(-1, 4)};
      if (any(0, 1) < .004f) o.shove = {any(-1500, 1500), any(-500, 500), any(-1500, 1500)};
      if (any(0, 1) < .01f) o.knock[u32(any(0, 3.99f))] = {any(-90, 90), any(-30, 30), any(-90, 90)};
      step(room, b, warmblood(), o, g, kTick, nullptr, rider.on ? &who : nullptr);
      const State& is = b.state;
      const f32 goes = length(Vec3{is.speed[0], is.speed[1], is.speed[2]}), turns = length(Vec3{is.speed[3], is.speed[4], is.speed[5]});
      if (!(goes < 1e3f && turns < 1e3f && eq::abs(is.p.x) + eq::abs(is.p.y) + eq::abs(is.p.z) < 1e4f)) { lost++; break; }
      fast = max(fast, goes), spins = max(spins, turns), low = min(low, is.p.y - up * is.p.x), went = went || b.fall.part != Feet::On;
    }
    fell += went, off += !rider.on, hash = hashOf(b.state, hash);
  }
  std::printf("48 wild rides: %u went down, %u riders came off, at most %.1f m/s and %.1f rad/s, his middle %.2f m over the ground at the lowest\n", fell, off, double(fast), double(spins), double(low));
  EXPECT(lost == 0), EXPECT(fast < 25), EXPECT(spins < 25), EXPECT(low > .05f);
  SAME_BITS("horse.anything", hash);
}
