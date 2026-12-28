// The room between the hind legs. Three tapered bars to a leg, thigh to hoof, in the frame of the
// back. Hair that comes near one is led round it to the inside, softly from two fingers away, so that
// no lock ever jumps. Four places at a time.
#pragma once
#include "anim/wide.h"
namespace eq::anim {
// One bar: where it begins, which way it goes in the plane of the side view, and how thick it is.
struct Bar {
  f32 ax, ay, az, dx, dy, dz, inverse, radius, taper, side;
};
constexpr int bars = 6;
EQ_INLINE F4 pass(const Bar* list, F4 x, F4 y, F4 z, F4 r) {
  for (int i = 0; i < bars; i++) {
    const Bar& p = list[i];
    const F4 side = F4(p.side);
    const B4 near = ~(side * z < F4(-.027f));
    if (!any(near)) continue;
    const F4 dx = x - F4(p.ax), dy = y - F4(p.ay), t = saturate((dx * F4(p.dx) + dy * F4(p.dy)) * F4(p.inverse));
    const F4 across = side * (F4(p.az) + F4(p.dz) * t), extent = F4(p.radius) + F4(p.taper) * t + r + F4(.012f);
    const F4 a = dx - t * F4(p.dx), b = dy - t * F4(p.dy), d2 = a * a + b * b;
    // A parabola outside of the round section, and beyond it straight on: a circle would have an edge there.
    const F4 relief = select(d2 <= extent * extent, F4(.45f) * d2 / extent, F4(.90f) * sqrt(d2) - F4(.45f) * extent);
    const F4 limit = max(F4(.014f), across - extent + relief), overlap = side * z - limit, soft = overlap + F4(.019f);
    const F4 by = select(overlap > F4(.019f), overlap, soft * soft * F4(1 / .076f));
    z = select(near & (overlap > F4(-.019f)), z - side * by, z);
  }
  return z;
}
} // namespace eq::anim
