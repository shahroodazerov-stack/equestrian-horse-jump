// One stride ahead. From how he goes now and from when each foot comes down next, he sees how he
// would lie at the end of it if every foot pushed as the gait has it, and how much harder, further
// ahead or more to the side each of them has to push or to stand so that he then goes as he should.
//
// A foot that is alone on the ground cannot hold his height, his nose and his side all at once. He
// lets go now what the next foot will do better. That is what puts a crooked landing right.
//
// The body as one lump over the feet that come: Di Carlo, Wensing, Katz, Bledt & Kim, "Dynamic
// locomotion in the MIT Cheetah 3 through convex model-predictive control" (2018). Here it is one
// round of least squares, because a stride of his has only a handful of steps in it.
#pragma once
#include "horse/gait.h"

namespace eq::horse {
// A time on the ground, from now on. Below nought: it has begun already.
struct Step {
  f32 from = 0, to = 0;
  f32 on = 0, aside = 0;       // where it stands, seen from his middle: now, or as it lands
  f32 under = 0;               // `Pace::under`, `bears` and `drives` of this leg
  f32 bears = 0, drives = 0;
  f32 more = 0, moreOn = 0, moreAside = 0;       // what it has had to give of late beside its habit, as in `Better`
  f32 grip = .9f;              // friction that he can count on there
  bool down = false;
};
inline constexpr u32 kMostSteps = 8;
// About his mean way: a stride that goes as it should ends as it began. Along right, up and ahead,
// and the turns about ahead (tips, right is more), up (yaws, left is more) and right (nose, up is more).
struct Goes {
  f32 up = 0, nose = 0, tips = 0, yaws = 0;      // m, rad
  f32 climbs = 0, ahead = 0, aside = 0;          // m/s
  f32 noses = 0, tipping = 0, yawing = 0;        // rad/s
};
struct Seer {
  f32 mass = 0, tall = 0, inertia[3] = {};       // about right, up and ahead
  f32 inward = 0, leans = 0;                     // Habits::inward, and the tangent of the lean
  f32 turn = 0;                                  // rad/s to the right
  Vec3 off, offTurn;                             // m/s2 and rad/s2 that come on top, right, up and ahead (Memory)
  f32 lifts = 0, drives = 0, noses = 0;          // what the stride as it is meant gives too much, m/s2 and rad/s2 (Orbit)
};
// How dear it is to him: one over what he would rather not be off, and how far a foot may leave its habit.
struct Cares {
  f32 high = 1, goes = 1, side = 1, nose = 1, tips = 1;
  f32 push = .3f, along = .12f, place = .1f;
};
// For each step: `up` more of its push, in shares of it, `on` and `aside` of the push along the ground
// in shares of what it carries, and for one that is still to come how far from its place it lands (m).
struct Better { f32 up = 0, on = 0, aside = 0, placeOn = 0, placeAside = 0; };
void look(const Seer& he, const Goes& now, const Goes& then, f32 until, const Step* steps, u32 count, const Cares& cares, Better* out);
}  // namespace eq::horse
