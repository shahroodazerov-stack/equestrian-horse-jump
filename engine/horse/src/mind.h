// What the parts of a tick share: the room they work in, and what comes after every decision,
// muscles and then weight, ground and rider.
#pragma once
#include "horse/body.h"
#include "riding.h"

namespace eq::horse {
struct Frame { Vec3 on, right; };  // ahead and to the right, level
EQ_INLINE Frame facing(f32 yaw) {
  const SinCos r = sincos(yaw);
  return {{r.sin, 0, -r.cos}, {r.cos, 0, r.sin}};
}
EQ_INLINE Vec3 soleOf(const Limb& l) { return (l.toe + l.heel) * .5f; }
EQ_INLINE u32 foot(const Limb& l) { return l.first + l.count - 1u; }
struct Mind {
  Habits habit;                // those of the gait he is in
  Pace pace;
  Orbit orbit;
  Work work;
  Solver solver;
  Drive drive[kMaxDofs];
  Astride astride;
  Spatial hand;                // a hand on his trunk while he gets up, about its middle
};

static_assert(sizeof(Mind) <= sizeof(Room));
EQ_INLINE Mind& mindIn(Room& room) { return *reinterpret_cast<Mind*>(room.bytes); }

// What a muscle still has at this speed. Hill: it is weaker the faster it shortens, and
// holds half as much again when it is drawn out. In a leg a long tendon stretches and springs back in line with it, so the
// muscle itself goes slower than the joint (Biewener 1998, Wilson et al. 2003). That is why the curve sags less than a bare
// muscle's would.
EQ_INLINE f32 hill(f32 v, f32 fast) {
  const f32 u = v / fast;
  if (u <= 0) return 1.5f - .5f * (1 + u) / (1 - 7 * u) ;
  return u >= 1 ? 0.f : (1 - u) / (1 + 2 * u);
}

// How strong each joint is now, how firmly it is held, and the torque it begins with.
void muscles(Mind& mind, const Body& b, const Anatomy& a, const f32* torque);
// What becomes of it: weight, muscle, ground and rider for one tick, in kSteps steps. `held` is what the pushes ask of each
// joint. Gives the share of the joints that had to give all they have.
f32 moves(Mind& mind, Body& b, const Anatomy& a, const Ground& g, const Turf* turf, const f32* held, const Order& o, f32 dt, Up* who);
// Getting up is the one thing he does not do by his own balance alone: what his feet cannot give, a hand under his trunk gives,
// up to three tenths of his weight, and with a moment of as much a metre out. Once he stands it lets go within kHelps seconds.
constexpr f32 kHelps = 1.5f;
Spatial handOf(const Spatial& left, f32 weight, f32 share);
// He lies, falls or gets up. False: he is on his feet, and the gaits go on.
bool down(Mind& mind, Body& b, const Anatomy& a, const Order& o, const Ground& g, f32 dt, Told* told, Up* who);
}  // namespace eq::horse
