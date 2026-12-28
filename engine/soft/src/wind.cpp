#include "soft/wind.h"

namespace eq::soft {
using anim::spread;
namespace {
// The part of a turn, so that a clock of many hours is as fine as one of a second.
f32 part(f64 turns) { return f32(turns - floor(turns)) * (2 * kPi); }
} // namespace
Air::Air(const Wind& w) {
  // Three slow waves that have nothing to do with each other come and go like gusts.
  const f64 t = w.seconds;
  const f32 g = .5f * sin(part(t * .11)) + .3f * sin(part(t * .271 + .3)) + .2f * sin(part(t * .617 + .7));
  mean_ = w.way * (w.speed * (1 + w.gust * g));
  Vec3 a, b;
  basis(w.way, a, b);
  // Each wave runs mostly with the wind and pushes to its side. Smaller ones are slower, by the third root of their length, as in real air.
  static constexpr struct {
    f32 length, fast, a, b, turn;
  } kind[kWaves] = {{1, 1, .30f, .10f, .00f},         {.71f, .892f, -.45f, .30f, .37f}, {.47f, .778f, .55f, -.50f, .61f},
                    {.33f, .691f, -.20f, .75f, .13f}, {.21f, .594f, .80f, .35f, .83f},  {.14f, .519f, -.65f, -.60f, .29f}};
  for (int i = 0; i < kWaves; i++) {
    const Vec3 along = eq::normalize(w.way + a * kind[i].a + b * kind[i].b);
    const f32 length = max(.05f, w.size * kind[i].length), k = 2 * kPi / length;
    // Upright waves and flat ones take turns.
    const Vec3 side = eq::normalize(cross(along, i & 1 ? a : b));
    wave_[i].along = spread(along * k), wave_[i].push = spread(side * (w.whirl * w.speed * kind[i].fast));
    wave_[i].turn = F4(part(-t * f64(w.speed) * f64(dot(along, w.way)) / f64(length) + f64(kind[i].turn)));
  }
}
V3x4 Air::at(V3x4 p) const {
  V3x4 v = spread(mean_);
  for (const Wave& w : wave_) v += w.push * sin(dot(w.along, p) + w.turn);
  return v;
}
Vec3 Air::at(Vec3 p) const {
  const V3x4 v = at(spread(p));
  return {v.x[0], v.y[0], v.z[0]};
}
} // namespace eq::soft
