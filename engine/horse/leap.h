// Over a fence: the push off the ground, the flight, and the way down.
//
// Nothing here moves him. It says how hard each foot has to push so that he leaves the ground
// with the height, the speed and the turn that the fence asks for, and so that after it his
// forelegs catch him and he canters on. That is worked out anew all the time from how he
// really goes. What he does not get off the ground he does not have in the air either.
//
// What real horses do: van den Bogert, Jansen & Deen, "Kinematics of the hind limb push-off in
// elite show jumping horses", Equine Vet. J. Suppl. 17 (1994); Bobbert & Santamaria, "Contribution
// of the forelimbs and hindlimbs of the horse to mechanical energy changes in jumping", J. Exp.
// Biol. 208 (2005): the forelegs turn his way upwards, the hind legs give most of the height.
#pragma once
#include "horse/gait.h"

namespace eq::horse {
// What he is asked to jump. Nought high: nothing.
struct Fence {
  f32 high = 0, wide = 0;      // m
  f32 ahead = 0;               // from the middle of his weight to the middle of the fence, along his way
};
enum class Air : u8 { None, Push, Fly, Land };
struct Leap {
  Air part = Air::None;
  f32 t = 0;                   // s in this part
  f32 from[kLegs] = {}, to[kLegs] = {};  // when each foot is meant to be down, in the same count
  bool had[kLegs] = {}, gone[kLegs] = {};  // it has come down in this part, and left again
  bool next[kLegs] = {};       // and is on its way into the next stride
  f32 stands[kLegs] = {};      // m ahead of the middle of his weight, halfway through its time
  f32 up[2] = {}, on[2] = {};  // how hard the first and the second pair push, in weights, and how much of it goes ahead
  f32 top = 0;                 // m, how high the middle of his weight is to come
  f32 speed = 0;               // m/s that he wants to keep
  f32 nose = 0, falls = 0;     // rad, how his trunk should lie when he leaves the ground and when he comes down
  f32 far = 0;                 // m from where he began to the top of his flight
  f32 whole = 0;               // s that the flight takes in all
  i32 lead = 1;                // on which he lands
};

// He as one body in the plane of his way, height above the ground.
struct Flat { f32 x = 0, y = 0, on = 0, climbs = 0, nose = 0, turns = 0; };
struct Prop {
  f32 from = 0, to = 0;
  f32 foot = 0;                // where it stands, or while it is in the air: how far ahead of his middle it will land
  bool down = false;
  u8 pair = 0;
};
struct Need { f32 y, climbs, on, nose, turns; bool top; };  // `top`: y is the height that he will reach, and climbs does not count
struct Leaper { f32 weight, mass, inertia, tall, radial; };
// How a foot at `way` ahead of his middle pushes at `s` of its time: up and ahead, in N.
struct Push2 { f32 up, on; };
EQ_INLINE Push2 pushOf(const Leaper& l, f32 up, f32 on, f32 s, f32 way) {
  const f32 f = l.weight * up * bearing(s);
  return {f, f * (on - l.radial * way / l.tall)};
}
// Better `up` and `on` of both pairs, so that he comes to `need` at the time `until`. One round.
void aim(const Leaper& l, const Flat& now, f32 t, f32 until, const Prop* feet, u32 count, const Need& need, f32 up[2], f32 on[2]);
// Seconds until he has fallen, or risen and fallen, to height `y`.
f32 fallsTo(const Flat& f, f32 y);
}  // namespace eq::horse
