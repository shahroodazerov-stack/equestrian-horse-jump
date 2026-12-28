// A horse's tail from the dock to what the graphics card draws. Near by it hangs on ropes (tail_ropes.h), and over a
// fence those are drawn towards a line of its own (tail_flight.h). Farther away, and on Performance, a wave runs down it
// that follows from the clock alone. Either way there is a line for each bundle, and the locks are laid along those.
//
// Script says once how the hair is divided and in each picture what the horse does. web/tail.ts is the same in script,
// for a browser without the engine.
#pragma once
#include "anim/locks.h"
#include "anim/tail_flight.h"
#include "anim/tail_ropes.h"

namespace eq::anim {
struct TailShape {
  int count, joints, fine, wisps; // locks, joints of each, steps of a line, bundles that hang on the ropes
  int which;                      // the horse, for what he does in his own way
  bool low, level, ropes;         // Performance; cut level above the fetlocks; whether there are ropes
  f32 full;                       // how much hair
};
// One bundle: where it hangs round the middle, its hank, the two ropes that it lies between and how near to the second,
// how far out, how many ticks it lags at its end, and how it differs from the others of its hank.
struct Wisp {
  f32 x, z, hank, one, two, f, out, late, own;
};
// What script writes before each picture, all of them numbers. web/engine/tail.ts has the same list.
struct TailWide {
  f64 clock, root[16], dock[16]; // the horse on the course, and the group of the tail
};
struct TailNow {
  f32 speed, phase, k, bend, seek, receive, touch, lead, pitch, x, y, z, flight, prepare, gathering;
  f32 clamp, flag, swish, lay, open, still; // his mood, as it is in the tail
  f32 walk, trot, canter, gallop;
  f32 turning, calmed, wet, near, moves;   // moves: whether the pelvis moves under the back
  f32 hock[4];                             // x y of the left one, then of the right one
  f32 trunk[16], group[16], joints[5][16]; // the back and the tail's group in it. Thighs, shanks and pelvis
  Bar bar[bars];
  f32 wind[Hanging::steps + 1][2];
  // Off his feet: which way the ground looks where he lies, in the world, and how far over the place of the horse it is.
  // Nought as long as he stands.
  f32 floor[4];
  f32 lets; // how far the muscles of the tail have let go since then, 0 to 1
};
struct Tail {
  static constexpr int maxFine = 96, bundles = 7;
  explicit Tail(Allocator& from) : keep(from) {}
  Keeper keep;
  TailShape shape = {};
  TailWide wide = {};
  TailNow now = {};
  Locks* locks = nullptr;
  Hanging hang;
  Flight flight;
  Wisp* wisp = nullptr;
  f32 reach[16] = {}, sits[17] = {};  // how far back the quarters reach, every 5 cm from .85 m on: at rest, and now
  f32 root[2] = {};                   // where the hair begins, seen from the place of the dock
  Vec3 rest;                          // the group of the tail on the standing horse
  bool strung = false, begun = false; // whether it is on ropes now
  f32 mood[5] = {};                   // flag, clamp, swish, open, still, as they reach the tail
  // The middle of the tail.
  Vec3 line[maxFine + 1];
};
Tail* tailMake(Allocator& from, const TailShape& shape);
void tailReady(Tail& t); // wisps, reach, rest, flesh and all of the locks are written
// Whether the ropes start anew, and so want the wind of a second ago as well.
bool tailBegin(Tail& t);
void tailLay(Tail& t);
} // namespace eq::anim
