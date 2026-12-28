// The tail over a fence. What the body feels: the croup is pressed down while he pushes off, then it shoots up and
// weighs nothing, so the dock goes up in an arch, the hair floats and the air draws it out behind him. On the way down
// he leaves it above him. The landing takes the croup away under it, and it comes down in pieces over half a second.
// The ropes know of this only that the dock goes up and down: on their own they hang like a broom at the highest point.
// So here the line is worked out as angles against the ground (0 level, above nought up), and the ropes are drawn
// towards it. All of it follows from the clock of the jump. The same as web/horse/tail-flight.ts.
#pragma once
#include "anim/wide.h"

namespace eq::anim {
struct Flight {
  static constexpr int keys = 10, places = 4, hanks = 7, points = 12;
  bool is = false, turns = false; // whether there is one; whether it has a line of its own
  f32 on = 0, open = 0, press = 0;
  f32 angle(f32 f, f32 late) const; // how the tail points at a share of its length, for hair that comes that much later
  // Where each point of a wisp is, seen from the middle of the tail: up and down with the air under it, out to the
  // side, and a slow wave runs down it, or it flies like a board. pitch turns it into the frame of his back.
  void fan(int hank, f32 beat, f32 own, f32 pitch, f32 length, F4 to[points]) const;
  // touch: seconds since the forefeet came down, below nought in the air. flight: how long the whole jump takes.
  // t is the clock, in which no two jumps throw it alike.
  void set(f32 touch, f32 flight, f32 prepare, f64 t, f32 drive, f32 carriage, f32 flag, f32 wet);

 private:
  f32 touch_ = 0, when_[keys] = {}, key_[keys][places] = {}, slope_[keys][places] = {}, middle_[points - 1] = {};
  f32 lift_[hanks] = {}, side_[hanks] = {}, waves_[3] = {};
};
// How much of a fence there is in this moment: from the way down until he canters on.
f32 fenceIn(f32 touch, f32 flight, f32 prepare);
} // namespace eq::anim
