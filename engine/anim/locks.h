// A tail, lock by lock. The lines along which the bundles hang are known (from the ropes or from the
// wave); this lays every single lock along its bundle, lets the air open and stir it, keeps it off the
// quarters and out of the hocks, and writes what the graphics card draws: broad bands for the dark
// heart and the shadow, and a line for every lock along which the single strands are bent.
//
// Four locks go side by side. What no moment changes about a place is worked out once (Place), so
// a picture costs sums and hardly any wave.
#pragma once
#include "anim/clearance.h"
#include "anim/keeper.h"
namespace eq::anim {
struct LocksShape {
  int count, joints, fine, lines;
}; // locks, joints of each, steps of a line, lines
// How each place of a lock was given: 30 numbers and 3 steps, one place after the other.
constexpr int each = 30;
struct LocksIn {
  // c, s of the six waves that run through the hair at this moment.
  f32 wave[12];
  f32 airS, airC, sideS, sideC; // two slow ones that move whole locks
  f32 open, gale, fans, bursts, soaked, damp, wet, held, puffs, frays, trails, step, keeps, air0, air1, stirs, wind;
  f32 sx, sy, dockZ, back, rise; // where the hair begins, and how far the dock has moved
  f32 hock[4];                   // x y of the left one, then of the right one
  f32 sits[17];                  // how far back the quarters reach, every 5 cm from .85 m on
  Bar bar[bars];
  i32 ropes; // whether the lines come from ropes
  // The ground, for hair that lies on it: where dot(ground, place) is low.
  Vec3 ground;
  f32 low;
  i32 grounded;
};
struct Locks {
  explicit Locks(Allocator& from) : keep(from) {}
  Keeper keep;
  LocksShape shape;
  int blocks;
  f32* given;
  i32* steps;
  f32* lock; // as the page wrote them: each*count*(joints), 3*count*joints, 6*count
  F4* place;
  I4* at;
  F4* own;
  I4* line;                   // the same in lanes
  f32 *spun, *middle, *cross; // the lines, their middle, and nine numbers for the cut through each step
  // What comes out. The band of a lock has two corners at every second joint and at the last one.
  int band; // corners
  f32* position;
  i16 *normal, *flow; // four numbers each, 32767 is one
  f32 *curves, *ends;
  F4 *x, *y, *z, *slid;
  V3x4 *u, *v;
  LocksIn in = {};
};
Locks* locksMake(Allocator& from, LocksShape shape, bool curves);
void locksReady(Locks& l);
void locksLay(Locks& l);
} // namespace eq::anim
