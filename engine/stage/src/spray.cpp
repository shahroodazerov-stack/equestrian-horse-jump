#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
namespace {
// The chance of script (rand in web/mesh.ts), four grains side by side. Each grain asks eight times.
constexpr u32 kTimes = 1664525, kPlus = 1013904223, kAsks = 8;
struct Leap {
  u32 times = 1, plus = 0;
};
constexpr Leap leap(u32 n) {
  Leap l;
  for (; n; n--) l.times *= kTimes, l.plus = l.plus * kTimes + kPlus;
  return l;
}
struct Lots {
  I4 at;
  explicit Lots(u32 seed) {
    for (int k = 0; k < 4; k++, seed = seed * leap(kAsks).times + leap(kAsks).plus) at.set(k, i32(seed));
  }
  F4 next() {
    at = at * I4(i32(kTimes)) + I4(i32(kPlus));
    return toFloat((at >> 1) & I4(0x7fffffff)) * F4(1.f / 2147483648.f);
  }
  void onward() {
    constexpr Leap l = leap(3 * kAsks);
    at = at * I4(i32(l.times)) + I4(i32(l.plus));
  }
};
F4 slowed(F4 drag, F4 t) { return (F4(1.f) - exp(-drag * t)) / drag; }
}  // namespace

u32 spray(Span<const Plume> plumes, f32 damp, const f32 grain[3], Span<f32> matrices, Span<f32> colours) {
  EQ_PROFILE("spray");
  const u32 room = u32(min(matrices.count / 16, colours.count / 3));
  const f32 dry = 1 - damp;
  const F4 one(1.f), g(9.81f);
  u32 n = 0;
  for (const Plume& p : plumes) {
    Lots lots(p.seed);
    const F4 energy(p.energy);
    for (u32 j = 0; j < p.count && n < room; j += 4, lots.onward()) {
      // What a grain is comes before the question whether it flies yet.
      const F4 angle = (lots.next() - F4(.5f)) * F4(p.kick ? 2.4f : 5.56f), reach = F4(.061f) + lots.next() * F4(.031f);
      const F4 lift = lots.next(), vy = F4(.22f) + (F4(.16f) + F4(.79f) * lift * sqrt(lift)) * energy * F4(1.84f + .51f * dry);
      const F4 speed = F4(.14f) + (F4(.28f) + F4(1.54f) * lots.next()) * energy, t = F4(p.age) - lots.next() * F4(.028f), size = lots.next();
      const F4 diameter = (F4(.076f) + F4(.204f + .109f * damp) * exp(F4(2.27f) * log(max(size, F4(1e-9f))))) * F4(.67f + .54f * p.energy);
      const F4 shade = (F4(.77f) + F4(.72f) * lots.next() - F4(.13f * damp) * size) * F4(1 - .5f * p.wet), spin = (lots.next() - F4(.5f)) * F4(22.f);
      B4 here = (t >= F4::zero()) & (I4(0, 1, 2, 3) < I4(i32(p.count - j)));
      if (!any(here)) continue;
      // Exact flight under gravity and a drag that grows with speed. Small dry grains lose theirs before the damp clumps do.
      const F4 light = one - size, drag = F4(.42f) + F4(dry * 2.13f) * light * light, pull = g + drag * vy, elapsed = slowed(drag, t);
      F4 h = vy * elapsed - g * (t - elapsed) / drag, vertical = vy - pull * elapsed, travel = elapsed;
      const B4 down = h < F4::zero();
      if (any(down & here)) {
        // One low rebound, from the moment at which the first arc meets the sand.
        F4 hit = F4(2.f) * vy / (g + F4(.64f) * drag * vy);
        for (int pass = 0; pass < 2; pass++) {
          const F4 e = slowed(drag, hit);
          hit -= (vy * e - g * (hit - e) / drag) / (vy - pull * e);
        }
        const F4 age = t - hit, at = slowed(drag, hit), up = (pull * at - vy) * F4(.085f + .23f * dry) * (F4(.66f) + F4(.34f) * size), rise = age * (up - F4(4.905f) * age);
        here = here & (~down | ((t <= F4(2.f) * vy / g + F4(.095f)) & (vy >= F4(.68f)) & (rise > F4::zero())));
        h = select(down, rise, h), vertical = select(down, up - g * age, vertical), travel = select(down, at + F4(.34f) * age * (one - drag * at), travel);
      }
      const u32 fly = mask(here);
      if (!fly) continue;
      const SinCos4 a = sincos(angle), turn = sincos(spin * t + angle);
      const F4 u = a.sin * (reach + speed * travel);
      const F4 v = p.kick ? F4(-.062f) - speed * travel * (F4(.91f) + F4(.44f) * a.cos) : a.cos * (reach + speed * travel) - F4(.38f * p.pace) * travel;
      const F4 d = diameter * clamp(F4(.15f) + h * F4(141.f), F4::zero(), one);
      // The small ones are drawn out a little along their way, and the clumps turn over.
      const F4 streak = one + F4(.64f) * light * clamp(abs(vertical) * F4(.65f), F4::zero(), one), wide = d * (F4(1.14f) + F4(.4f) * a.sin), tall = d * F4(.85f) * streak;
      const F4 aside = speed * a.sin * (one - drag * elapsed), way = sqrt(aside * aside + vertical * vertical);
      const B4 clump = size > F4(.56f), still = way <= F4(1e-12f);
      const F4 sn = select(clump, turn.sin, select(still, F4::zero(), -aside / max(way, F4(1e-12f)))), cs = select(clump, turn.cos, select(still, one, vertical / max(way, F4(1e-12f))));
      const F4 x = F4(p.x) + F4(p.cos) * u + F4(p.sin) * v, z = F4(p.z) + F4(p.sin) * u - F4(p.cos) * v, y = h + F4(.007f);
      const F4 m0 = cs * wide, m1 = sn * wide, m4 = -sn * tall, m5 = cs * tall;
      for (int k = 0; k < 4 && n < room; k++) {
        if (!(fly >> k & 1)) continue;
        const f32 m[16] = {m0[k], m1[k], 0, 0, m4[k], m5[k], 0, 0, 0, 0, d[k], 0, x[k], y[k], z[k], 1};
        std::memcpy(&matrices[16 * usize(n)], m, sizeof m);
        for (u32 c = 0; c < 3; c++) colours[3 * usize(n) + c] = grain[c] * shade[k];
        n++;
      }
    }
  }
  return n;
}
}  // namespace eq::stage
