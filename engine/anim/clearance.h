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
// The same in all four lanes, once for a picture.
struct BarWide {
  F4 ax, ay, az, dx, dy, dz, inverse, radius, taper, side;
  BarWide() = default;
  explicit BarWide(const Bar& b)
      : ax(b.ax), ay(b.ay), az(b.az), dx(b.dx), dy(b.dy), dz(b.dz), inverse(b.inverse), radius(b.radius), taper(b.taper), side(b.side) {}
};
EQ_INLINE F4 pass(const BarWide* list, F4 x, F4 y, F4 z, F4 r) {
  const F4 soft(.019f), more = r + F4(.012f);
  for (int i = 0; i < bars; i++) {
    const BarWide& p = list[i];
    const F4 own = p.side * z;
    const B4 near = ~(own < F4(-.027f));
    if (!any(near)) continue;
    const F4 dx = x - p.ax, dy = y - p.ay, t = saturate((dx * p.dx + dy * p.dy) * p.inverse);
    const F4 across = p.side * (p.az + p.dz * t), extent = p.radius + p.taper * t + more;
    const F4 a = dx - t * p.dx, b = dy - t * p.dy, d2 = a * a + b * b;
    // Most hair is nowhere near: farther than this from the middle of the bar it is free, and that needs no root.
    const F4 reach = own + soft - across + extent * 1.45f, free = reach * (1 / .90f);
    const B4 may = near & (reach > F4::zero()) & ((d2 < free * free) | (d2 <= extent * extent)) & (own > F4(.014f) - soft);
    if (!any(may)) continue;
    // A parabola outside of the round section, and beyond it straight on: a circle would have an edge there.
    const F4 relief = select(d2 <= extent * extent, d2 * .45f / extent, sqrt(d2) * .90f - extent * .45f);
    const F4 limit = max(F4(.014f), across - extent + relief), overlap = own - limit, eased = overlap + soft;
    const F4 by = select(overlap > soft, overlap, eased * eased * F4(1 / .076f));
    z = select(may & (overlap > -soft), z - p.side * by, z);
  }
  return z;
}
} // namespace eq::anim
