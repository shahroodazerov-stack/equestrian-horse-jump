// A horse in water and in brush: engine/horse/through.h.
#include "horse/through.h"

#include <cstdio>

#include "core/hash.h"
#include "core/test.h"
#include "horse/saves.h"

namespace eq::horse {
namespace {
constexpr f32 kTick = 1.f / 120;
Room room;
Body b;
Through around;
void floor(const void* self, f32, f32, Turf& t) { t.height = -*static_cast<const f32*>(self); }
struct Went { f32 far = 0, wet = 0, strain = 0; bool down = false; };
// Through water so deep, for five seconds. The surface lies at nought.
Went wades(Gait gait, f32 speed, f32 deep) {
  around.clear();
  if (deep > 0) around.water({{{-50, -9, -90}, {50, 0, 50}}});
  const Ground g = around.under({floor, &deep, {}});
  Order o;
  o.wish.gait = gait, o.wish.speed = speed;
  enter(room, b, warmblood(), o, 0, 0, g);
  Went w;
  Told t;
  for (u32 i = 0; i < 600 && !w.down; i++) {
    step(room, b, warmblood(), o, g, kTick, &t);
    w.wet += around.wet / 600, w.strain += t.strain / 600, w.down = b.fall.part != Feet::On;
  }
  w.far = -b.state.p.z;
  return w;
}
}  // namespace

EQ_TEST(water_holds_his_legs) {
  const Went dry = wades(Gait::Trot, 3.4f, 0), low = wades(Gait::Trot, 3.4f, .2f), knee = wades(Gait::Trot, 3.4f, .5f), walk = wades(Gait::Walk, 1.6f, .7f), canter = wades(Gait::Canter, 5.5f, .3f);
  std::printf("trot: dry %.1f m and strain %.2f, over the fetlock %.1f m %.2f, to the knee %.1f m %.2f with %.0f N. Walk to the elbow %.1f m. Canter %.1f m\n", double(dry.far), double(dry.strain), double(low.far), double(low.strain), double(knee.far), double(knee.strain), double(knee.wet), double(walk.far), double(canter.far));
  EXPECT(!dry.down && !low.down && !knee.down && !walk.down && !canter.down);
  EXPECT(dry.wet == 0 && low.wet > 0 && knee.wet > 2 * low.wet);
  EXPECT(knee.far < dry.far);
}
EQ_TEST(a_horse_who_falls_into_deep_water_swims_up) {
  const f32 deep = 2.4f;
  around.clear();
  around.water({{{-50, -9, -90}, {50, 0, 50}}});
  const Ground g = around.under({floor, &deep, {}});
  State s;
  place(b, warmblood(), 0, 0, 0, {});
  s = b.state, s.p.y += .8f, s.speed[2] = -4;
  take(b, warmblood(), s, 1.2f);
  Order o;
  f32 low = 9, late = 0;
  for (u32 i = 0; i < 960; i++) {
    step(room, b, warmblood(), o, g, kTick);
    low = min(low, b.state.p.y);
    if (i >= 720) late += b.state.p.y / 240;
  }
  std::printf("goes down to %.2f m, then his back is at %.2f m\n", double(low), double(late));
  EXPECT(low > -2.f && late > -.75f && late < .1f);
  EXPECT(abs(b.state.speed[1]) < 1.5f);
}
EQ_TEST(brush_gives_way_and_swings_back) {
  f32 far[2], bent = 0;
  for (u32 k = 0; k < 2; k++) {
    around.clear();
    // Thin and low enough to be walked through.
    if (k) around.brush({.at = {{0, 0, -4}, {0, 0, 0, 1}}, .wide = 4, .deep = .4f, .high = .6f, .firm = .02f, .stiff = 500});
    const Ground g = around.under({});
    Order o;
    o.wish.gait = Gait::Walk, o.wish.speed = 1.6f;
    enter(room, b, warmblood(), o, 0, 0, g);
    for (u32 i = 0; i < 720; i++) step(room, b, warmblood(), o, g, kTick), around.after(kTick), bent = max(bent, around.bent);
    EXPECT(b.fall.part == Feet::On);
    far[k] = -b.state.p.z;
  }
  std::printf("on turf %.2f m, through the twigs %.2f m, most %.0f N\n", double(far[0]), double(far[1]), double(bent));
  EXPECT(bent > 30 && far[1] < far[0] + .1f && far[1] > 6);
  EXPECT(!around.hedge[0].awake);
  SAME_BITS("horse through water and brush", hashOf(b.state) ^ hashOf(b.want));  // not all of him: between his numbers lie bytes that nobody writes
}
}  // namespace eq::horse
