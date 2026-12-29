// What the hair of a tail hangs on: nine heavy ropes, one in the middle and eight around it. Hair has weight, the
// air holds it back, the ends are lighter than the root, and it slides over croup and hocks without going into them.
// The dock leads, everything below follows by itself. The rules are those of sim/world/tail.h, for four ropes at once.
//
// All places are in the horse's own frame: x ahead, y up, z to his right, metres from the point on the ground below
// him. The frame moves and turns, and the hair feels that.
//
// A pendulum remembers. So that a replay may run backwards and be looked at slowly:
//   - the ropes go on in whole ticks of 1/120 s, and a picture between two of them is drawn between two;
//   - the last seconds are kept, and one step back is taken out of them. The outer hair is laid along the ropes as
//     they were up to a fifth of a second ago, so it comes after the core and the tail parts;
//   - after a leap in time they start from what is known of this moment alone: they are hung up a while ago, and he
//     takes the strides, or the jump, up to here once more, roughly. The first picture shows a tail in motion, and
//     the same one every time.
#pragma once
#include "anim/frame.h"
#include "anim/keeper.h"
#include "anim/wide.h"

namespace eq::anim {
struct Hanging {
  static constexpr int ropes = 9, points = 12, blocks = 3, rounds = 5; // the last block holds one rope, four times
  static constexpr int late = 24, step = 2, lines = late / step + 1;   // how many ticks the outer hair may lag, and a line for every second one
  static constexpr int most = 150, steps = 30, each = 3;               // pictures that are kept; the way that is gone once more after a leap
  // What holds the ropes, at one moment.
  struct Round {
    Vec3 a, b;
    f32 half = 0;
  };
  struct Hold {
    Vec3 at, along, up;       // the end of the dock, the way it points, its upper side
    f64 x = 0, z = 0;         // where he is on the course
    f32 y = 0, yaw = 0;       // his height there and his heading
    f32 swing = 0;            // how hard he throws the tail himself, and to which side: -1 to 1
    Round round[rounds] = {}; // croup, thighs and hocks
    Vec3 ground;              // which way the ground looks, if the hair can get there, and where: dot(ground, place) is low
    f32 low = 0;
  };
  struct Hair {
    V3x4 p[blocks][points], v[blocks][points];
  };
  struct Body {
    Hair hair;
    Hold hold;
    i64 tick = 0;
    bool alive = false;
  };
  struct Mood {
    f32 is[3] = {}, goes[3] = {}; // flag, clamp and swish, and how fast each of them comes
  };
  struct Kept {
    i64 tick;
    f64 clock;
    Hold hold;
    Mood mood;
    Body body;
  };
  // What it is told in each picture beside where he is.
  struct Asked {
    f64 clock;
    Vec3 at, along, up; // the end of the dock in the frame of the back
    f32 speed, turn, length, swing, wet;
    bool calm; // whether the landing is quietened
    f32 fence;
    f32 rise[steps + 1];  // how much higher the dock was that many steps of the way ago
    Vec2 wind[steps + 1]; // the air over the course, now and that many steps ago
    Vec3 ground;          // as in TailNow::floor, nought for none
    f32 low;
  };
  // The standing horse: which places of the flesh the hair may not go into. The first four are carried by the joints
  // of the legs, the last one by the pelvis.
  Round flesh[rounds] = {};

  Kept* past = nullptr; // a ring
  int first = 0, kept = 0;
  Body body;
  Hold hold;
  Mood mood;
  f64 now = 0;
  bool fresh = true;
  // The ropes as they were, in the frame of the back: lines[k][rope][point].
  F4 (*was)[ropes][points] = nullptr;

  void init(Allocator& from);
  // Comes before the picture: whether what was kept still leads to this moment, and what he feels, which moves a heavy
  // dock only after a while.
  void begin(f64 clock, const f64* root, const f32 feels[3], f32 out[3]);
  // Takes the ropes to this moment. root and dock are matrices of the world, joints those of the skeleton.
  void to(const Asked& a, const f64* root, const f64* dock, const Frame joints[rounds]);

 private:
  Kept& at(int i) const { return past[(first + i) % most]; }
  void keep(i64 tick, f64 clock, const Hold& h);
  void pull(i64 tick, const Hold& h, f32 length, Vec2 wind, f32 speed);
};
// A little air that never quite stands still, in a stable neither.
Vec2 stillAir(f64 seconds);
// An angle that has grown with the time, for the sine of one number.
EQ_INLINE f32 around(f64 x) { return f32(x - 6.283185307179586 * floor(x * 0.15915494309189535 + .5)); }
} // namespace eq::anim
