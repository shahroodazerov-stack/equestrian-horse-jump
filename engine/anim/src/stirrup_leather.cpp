#include "anim/stirrup_leather.h"
#include "anim/through.h"

namespace eq::anim {
namespace {
constexpr f32 kHalf = .0125f, kThick = .0021f, kBar = .0071f;
// Across the strap: where, how far out of the middle, and which way it faces. How it is coloured there stands in web/costume/stirrup.ts.
constexpr f32 kAcross[StirrupLeather::across][4] = {
    {-1, .8f, -.2f, 1}, {-.92f, 1, 0, 1},     {-.5f, 1.04f, 0, 1},  {.5f, 1.04f, 0, 1}, {.92f, 1, 0, 1},    {1, .8f, .2f, 1},
    {1, .8f, 1, .2f},   {1, .06f, 1, 0},      {1, -.06f, 1, 0},     {1, -.8f, 1, -.2f}, {1, -.8f, .2f, -1}, {.92f, -1, 0, -1},
    {-.92f, -1, 0, -1}, {-1, -.8f, -.2f, -1}, {-1, -.8f, -1, -.2f}, {-1, -.06f, -1, 0}, {-1, .06f, -1, 0},  {-1, .8f, -1, .2f}};
constexpr f32 kRows[StirrupLeather::rows] = {0,    .08f, .17f,  .26f,  .36f,  .46f,  .56f,  .65f,  .73f, .80f,
                                             .86f, .91f, .945f, .965f, .978f, .987f, .993f, .997f, 1};
f32 ramp(f32 x, f32 a, f32 b) {
  const f32 t = saturate((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
} // namespace

void StirrupLeather::lay(f32 side, const Quat* turn) {
  const Span<const Vec3> knots(at, usize(links));
  const int pieces = links - 1;
  const Vec3 ahead = turn ? rotate(*turn, Vec3(1, 0, 0)) : Vec3();
  int had = -1;
  Bow piece = {};
  auto of = [&](f32 u) {
    const f32 p = f32(pieces) * u;
    const int i = min(pieces - 1, int(p));
    if (i != had) piece = bow(knots, had = i);
    return piece.at(p - f32(i));
  };
  auto way = [&](f32 u) {
    // The curve's own slope, a thousandth of a piece to both sides.
    const f32 h = .001f / f32(pieces);
    return normalize(of(min(1.f, u + h)) - of(max(0.f, u - h)));
  };
  for (int i = 0; i < rows; i++) {
    const f32 u = kRows[i];
    const Vec3 p = of(u), along = way(min(u, .985f));
    Vec3 out = normalize(Vec3(0, 0, side) - along * (side * along.z));
    if (turn) {
      const SinCos t = sincos(ramp(u, .45f, .93f) * kPi / 2);
      const Vec3 q = normalize(ahead - along * dot(ahead, along) + out * (dot(ahead, along) * dot(out, along) - dot(ahead, out)));
      out = out * t.cos + q * t.sin;
    }
    const Vec3 wide = normalize(cross(along, out));
    // Round the bar and up again: the end of the strap is a loop.
    const f32 d = (u - .987f) / .013f;
    const f32 round = !turn ? kThick : d > 0 ? kBar * sqrt(max(0.f, 1 - d * d)) : kThick + (kBar - kThick) * ramp(u, .94f, .987f);
    for (int j = 0; j < across; j++) {
      const f32* s = kAcross[j];
      place[i * across + j] = p + wide * (s[0] * kHalf) + out * (s[1] * round);
      normal[i * across + j] = (wide * s[2] + out * s[3]) * (1 / sqrt(s[2] * s[2] + s[3] * s[3]));
    }
  }
}
} // namespace eq::anim
