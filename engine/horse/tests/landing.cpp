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
  EXPECT(used >= all - 3), EXPECT(lost <= 5), EXPECT(late < .08f), EXPECT(far > -1), EXPECT(back < .5f), EXPECT(longest < 190);
  SAME_BITS("landing beside the riding", hash);
}

// With a pole between his legs or heavy on his forehand he comes down with his nose lower, and still finds his feet.
EQ_TEST(he_comes_down_heavier_when_he_is_heavy) {
  const struct { f32 heavy, knock; } ways[4] = {{0, 0}, {kEven, 0}, {.9f, 0}, {kEven, 90}};
  f32 nose[4] = {}, load[4] = {};
  int lost = 0, used = 0;
  for (int w = 0; w < 4; w++) {
    for (int i = 0; i < 24; i++) {
      const f32 speed = 5.4f + 1.4f * f32(i % 5) / 4;
      jumps(room, l, warmblood(), {.speed = speed, .sinks = 2.6f + .8f * f32(i % 12) / 11, .lead = i % 2 ? 1 : -1});
      while (nears(room, l, warmblood(), 1.f / 120));
      if (l.part != Lands::Waits) continue;
      used++;
      f32 low = 0, most = 0, phase = .43f;
      for (int k = 0; k < 90 && l.part != Lands::No; k++) {
        if (k > 15) phase = fract(phase + 2.4f / 120);
        lands(room, l, warmblood(), {.speed = speed, .phase = phase, .rate = 2.4f, .heavy = ways[w].heavy, .knock = ways[w].knock}, 1.f / 120);
        low = min(low, rotate(l.body.state.q, {0, 0, -1}).y);
        most = max(most, l.body.hoof[kLeftFore].load + l.body.hoof[kRightFore].load);
        if (l.part == Lands::Ebbs && l.fades < .2f && l.t < .01f) lost++;
      }
      nose[w] += low / 24, load[w] += most / 24;
    }
    std::printf("heavy %.2f, pole %.0f N s: nose %.3f down, both forefeet %.0f N\n", double(ways[w].heavy), double(ways[w].knock), double(-nose[w]), double(load[w]));
  }
  std::printf("%d of %d given up\n", lost, used);
  EXPECT(nose[0] > nose[1] && nose[1] > nose[2] && nose[3] < nose[1]), EXPECT(lost <= used / 12);
}

// Into water: it is there before the ground, takes some of his way from him and lets him stand.
EQ_TEST(he_lands_in_water) {
  for (f32 deep : {0.f, .2f, .32f}) {
    int lost = 0;
    f32 far = 0, most = 0, takes = 0;
    for (int i = 0; i < 24; i++) {
      const f32 speed = 4.8f + 1.4f * f32(i % 7) / 6;
      jumps(room, l, warmblood(), {.speed = speed, .sinks = 2.6f + .8f * f32(i % 12) / 11, .lead = i % 2 ? 1 : -1});
      while (nears(room, l, warmblood(), 1.f / 120));
      f32 phase = .43f;
      for (int k = 0; k < 110 && l.part >= Lands::Waits; k++) {
        if (k > 15) phase = fract(phase + 2.4f / 120);
        lands(room, l, warmblood(), {.speed = speed, .phase = phase, .rate = 2.4f, .deep = deep}, 1.f / 120);
        far = max(far, l.off.z), most = max(most, l.wet), takes += l.wet / (24 * 110);
        if (l.part == Lands::Ebbs && l.fades < .2f && l.t < .01f) lost++;
      }
    }
    std::printf("%.2f m of water: at most %.0f N of it, %.0f in the mean, %.2f m behind, %d of 24 given up\n", double(deep), double(most), double(takes), double(far), lost);
    EXPECT(lost <= 3), EXPECT(far < 1.6f), EXPECT(deep > 0 ? most > 100 : most == 0);
  }
}

// Across country: at a gallop, and down a drop.
EQ_TEST(he_lands_fast_and_off_a_drop) {
  const struct { f32 speed, sinks; } ways[] = {{7.5f, 2.8f}, {8.6f, 2.8f}, {9.6f, 2.8f}, {5.5f, 4.6f}, {7, 4.6f}, {8.5f, 4.6f}};
  for (const auto& w : ways) {
    int lost = 0;
    f32 most = 0;
    for (int i = 0; i < 40; i++) {
      const f32 speed = w.speed + .4f * f32(i % 5) / 4;
      jumps(room, l, warmblood(), {.speed = speed, .sinks = w.sinks + .4f * f32(i % 8) / 7 - .2f, .lead = i % 2 ? 1 : -1});
      while (nears(room, l, warmblood(), 1.f / 120));
      lost += l.part != Lands::Waits;
      f32 phase = .43f;
      for (int k = 0; k < 200 && l.part >= Lands::Waits; k++) {
        if (k > 15) phase = fract(phase + 2.25f / 120);
        lands(room, l, warmblood(), {.speed = speed, .phase = phase, .rate = 2.25f}, 1.f / 120);
        most = max(most, l.body.hoof[kLeftFore].load + l.body.hoof[kRightFore].load);
        if (l.part == Lands::Ebbs && l.fades < .2f && l.t < .01f) lost++;
      }
    }
    std::printf("%.1f m/s and %.1f down: %d of 40 given up, both forefeet at most %.0f N\n", double(w.speed), double(w.sinks), lost, double(most));
    EXPECT(lost <= (w.speed > 9 ? 12 : 8));
  }
}
