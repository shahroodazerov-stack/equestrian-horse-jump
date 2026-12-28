// The landing that the page shows: beside the riding he jumps, waits before the ground, and comes down with it.
#include "horse/landing.h"
#include "core/hash.h"
#include "core/test.h"
#include <cstdio>
using namespace eq;
using namespace eq::horse;
static Room room;
static Landing l;

EQ_TEST(he_comes_down_with_the_riding) {
  int used = 0, all = 0, lost = 0, longest = 0;
  f32 late = 0, far = 0, back = 0, most = 0, stays = 0;
  u64 hash = 0;
  for (int i = 0; i < 60; i++) {
    const f32 share = f32(i % 12) / 11, speed = 5.2f + 1.4f * f32(i % 5) / 4;
    jumps(room, l, warmblood(), {.speed = speed, .sinks = 2.4f + 1.2f * share, .lead = i % 2 ? 1 : -1});
    int steps = 0;
    while (nears(room, l, warmblood(), 1.f / 120)) steps++;
    longest = max(longest, steps), all++;
    if (l.part != Lands::Waits) continue;
    used++;
    f32 t = -kMeets, phase = .43f, touched = 9;
    while (l.part != Lands::No && t < 3) {
      t += 1.f / 120;
      const f32 rate = t < .2f ? 2.95f : 2.25f;
      if (t > 0) phase = fract(phase + rate / 120);
      lands(room, l, warmblood(), {.speed = speed, .turn = t > 0 ? .15f : 0, .phase = phase, .rate = rate}, 1.f / 120);
      if (l.part == Lands::Stands && touched > 8) touched = t;
      if (l.part == Lands::Stands) far = min(far, -l.off.z), back = max(back, eq::abs(l.off.x));
      for (const Hoof& h : l.body.hoof) most = max(most, h.load);
      if (l.part == Lands::Ebbs && l.fades < .2f && l.t < .01f) lost++;
    }
    late = max(late, eq::abs(touched)), stays += t;
    hash = hashOf(l.body.state, hash);
  }
  std::printf("%d of %d used, %d of them given up, touches at most %.3f s off, %.2f m behind and %.2f m aside at the most, %.0f N, %d ticks in the air, %.2f s in the picture\n", used, all, lost, double(late), double(-far), double(back), double(most),
              longest, double(stays / f32(used)));
  EXPECT(used >= all - 3), EXPECT(lost <= 5), EXPECT(late < .08f), EXPECT(far > -1), EXPECT(back < .5f), EXPECT(longest < 170);
  SAME_BITS("landing beside the riding", hash);
}
