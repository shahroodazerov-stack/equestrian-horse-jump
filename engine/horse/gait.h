// The gaits: when each foot is down, how much it carries, and how the trunk swings because
// of it. The swing is not drawn by hand. It is what the pushes of the feet do to his weight
// over one stride, worked out so that the stride ends as it began.
//
// Times of the feet as the riding has them (sim/world/horse.h). That a gait follows from
// shaped pushes of the legs whose sum over a stride carries the weight: Park, Wensing & Kim,
// "High-speed bounding with the MIT Cheetah 2", Int. J. Robotics Research 36 (2017).
#pragma once
#include "horse/anatomy.h"

namespace eq::horse {
enum class Gait : u8 { Halt, Walk, Trot, Canter, Gallop, Back };

// One gait at one speed.
struct Pace {
  Gait gait = Gait::Halt;
  f32 rate = 0;                // strides a second
  f32 speed = 0;               // m/s
  f32 lands[kLegs] = {};       // share of the stride at which it comes down
  f32 stays[kLegs] = {};       // and for how long
  f32 bears[kLegs] = {};       // the highest push upwards, in weights of the whole horse
  f32 under[kLegs] = {};       // metres ahead of the middle of all weight at which it stands in the middle of its time
  f32 drives[kLegs] = {};      // push ahead for each newton upwards, over its whole time: hind legs push, forelegs hold
  f32 lift[kLegs] = {};        // how high the hoof goes
  f32 track = .15f;            // from the middle line to each side
};
// `run` 0 a canter, 1 a gallop. `spring` 0 to 1 how much goes upwards, `rear` the share of the weight behind.
struct Wish {
  Gait gait = Gait::Halt;
  i32 lead = 1;
  f32 speed = 0, run = 0, spring = .4f, rear = .43f;
  f32 rate = 0;                // nought: as he likes at this speed
};
Pace paceOf(const Wish& w, f32 size = 1);

// How a leg that is `s` of its time on the ground pushes, 1 about the most. It takes the weight
// sooner than it lets go, so on the whole it stands a little farther back than in the middle.
inline constexpr f32 kEarly = .4f;
EQ_INLINE f32 bearing(f32 s) { const SinCos u = sincos(kPi * s); return u.sin * (1 + kEarly * u.cos); }

// How far into its time on the ground a leg is, 0 to 1, or -1 in the air.
f32 standing(const Pace& p, u32 leg, f32 phase);
// How far on its way through the air, 0 to 1, or -1.
f32 swinging(const Pace& p, u32 leg, f32 phase);

// The trunk through one stride, about its mean.
struct Swing { f32 up, climbs, rises, pitch, turns, spins, ahead; };  // m, m/s, m/s2, rad, rad/s, rad/s2, m/s2
class Orbit {
 public:
  void work(const Pace& p, f32 mass, f32 pitchInertia, f32 tall, f32 inward);
  Swing at(f32 phase) const;
  f32 lifts = 0, drives = 0, noses = 0;  // m/s2 and rad/s2 that were left at the end of the stride and taken away
 private:
  static constexpr u32 kParts = 48;
  struct Part { f32 up, climbs, rises, pitch, turns, spins, ahead, pad; };
  Part part_[kParts + 1];
};
}  // namespace eq::horse
