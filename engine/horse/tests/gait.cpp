#include "core/test.h"
#include "horse/gait.h"
#include <cstdio>
namespace eq::horse {
EQ_TEST(the_trunk_swings_as_it_was_measured) {
  const Anatomy& a = warmblood();
  struct { Gait g; f32 v, run; } const list[] = {{Gait::Walk, 1.7f, 0}, {Gait::Trot, 3.6f, 0}, {Gait::Canter, 5.8f, 0}, {Gait::Gallop, 9, .7f}, {Gait::Gallop, 13, 1}};
  for (const auto& x : list) {
    const Pace p = paceOf({.gait = x.g, .speed = x.v, .run = x.run});
    Orbit o;
    o.work(p, a.model.mass, a.inertia[0], a.height + a.centre.y, a.habits.inward);
    f32 up[2] = {9, -9}, tip[2] = {9, -9}, air = 0;
    for (u32 i = 0; i < 200; i++) {
      const Swing s = o.at(f32(i) / 200);
      up[0] = min(up[0], s.up), up[1] = max(up[1], s.up), tip[0] = min(tip[0], s.pitch), tip[1] = max(tip[1], s.pitch);
      bool any = false;
      for (u32 k = 0; k < kLegs; k++) any |= standing(p, k, f32(i) / 200) >= 0;
      air += any ? 0.f : 1 / 200.f;
    }
    std::printf("gait %d %4.1f m/s: %.2f strides/s, %.2f m, up and down %.3f m, pitch %.1f degrees, in the air %.2f\n", int(x.g), x.v, p.rate, x.v / p.rate, up[1] - up[0], (tip[1] - tip[0]) / kDegree, air);
  }
}
}  // namespace eq::horse
