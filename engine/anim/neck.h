// The neck of a horse for what lies on it or hangs beside it: the reins and their loose end. A rein that goes straight
// from the fist to the bit runs through the neck as soon as the hands go forward along it. Leather lies on the outside.
//
// It is a few hundred places of the skin, moved by the bones as the skin is: a net on both sides between fist and bit,
// and a grid over the top line. Which places, script reads from the model once (web/costume/beside.ts, web/bight.ts).
#pragma once
#include "anim/frame.h"
#include "anim/keeper.h"
#include "anim/skeleton.h"
#include "anim/strap.h"
#include "anim/wide.h"

namespace eq::anim {
// A place of the skin at rest, up to four bones and how much each of them moves it.
struct Spot {
  f32 at[3], bone[4], pull[4];
};
struct Neck {
  static constexpr int rows = 18, cols = 11; // of the crest: every 5 cm forward from the withers and every 4 cm outward
  explicit Neck(Allocator& from) : keep(from) {}
  Keeper keep;
  int spots = 0, blocks = 0, bones = 0;
  Spot *spot = nullptr, *crest = nullptr;
  f32* in = nullptr; // sixteen numbers for each bone
  Frame* bone = nullptr;
  const Skeleton* skel = nullptr;
  V3x4* side[2] = {}; // the net now: on the near side, and on the off side, where z is above nought
  Vec3 top[rows][cols];
  f32 middle = 0;       // how far to the side the neck stands, all of it
  f32 lens[3] = {};     // the eyes of the rider
  f32* swell = nullptr; // how far the working muscle lifts each place, on the near side and after all of those on the off side

  // How far out the skin lies on that side at this length and height. Above the crest and under the throat, where there is
  // no neck, it goes over softly into what the leather does by itself. For the eye the widest place near by counts.
  f32 out(f32 x, f32 y, f32 side, f32 free, bool widest) const;
  // How far out something has to be if the rider wants to see it past the neck. In a turn his eyes are not over the
  // middle of it, and the rein on the other side has to stand further out.
  f32 seen(f32 x, f32 y, f32 side, f32 free) const;
  // The height of the crest under a place, and how far to the side it stands at this length.
  f32 floor(f32 x, f32 z) const;
  f32 beside(f32 x) const;
};
Neck* neckMake(Allocator& from, int spots, int bones);
void neckBones(Neck& n); // the matrices are written
void neckFit(Neck& n);   // the net
void neckCrest(Neck& n); // the grid

// One rein from the bit to the hand. It hangs in its own weight, runs a wave when the horse gives, and lies on the
// outside of the neck.
struct ReinNow {
  Vec3 bit, hand;
  f32 sag, bow, time, speed; // how it hangs, and the wave: seconds since the jerk, and how fast he goes
  f32 much, beat;            // how much it hums, and where in the stride he is
  f32 eyes;                  // whether the picture is the rider's own
  Vec3 poll;
};
struct Rein {
  static constexpr int spans = 20;
  explicit Rein(Allocator& from) : keep(from) {}
  Keeper keep;
  const Neck* neck = nullptr;
  f32 side = 1;
  Strap strap;
  ReinNow now = {};
  f32 off[spans + 1] = {}, high = 0; // how far the neck pushes it out, and how high it runs for his own eyes
};
Rein* reinMake(Allocator& from, const Neck* neck, f32 side);
void reinLay(Rein& r);

// The loose end. Between the fists it lies over the mane, falls down on the off side between the neck and the right rein,
// and comes up again to the right hand: that is how it falls when a rider throws it over.
struct BightNow {
  Vec3 hand[2];
  Quat turn[2]; // the fists
  f32 clock, close, swing, lean;
  f32 joined[2]; // how far the left end and the right one are held by the other hand
  // The horse in the world at the last picture and at this one, his place counted from the last: place, then turn.
  f32 from[7], to[7];
  f32 dt;      // seconds between them. 0: the same picture again
  f32 wind[2]; // in the world, along x and z, metres a second
  f32 free;    // whether it swings by its own weight. Else it lies where the hands and the neck put it
};
struct Bight {
  static constexpr int most = 72;
  explicit Bight(Allocator& from) : keep(from) {}
  Keeper keep;
  const Neck* neck = nullptr;
  int rings = 0;
  f32 hair = 0;    // how high the mane lies
  Vec3 ends[2][2]; // where it leaves each fist over the first finger, and which way
  Strap strap;
  BightNow now = {};
  Vec3 points[most + 1];
  // While it swings: where each part of it is and how fast in the world, and where it would come to rest.
  static constexpr int parts = 20;
  Vec3 at[parts + 1], goes[parts + 1], rests[parts + 1];
  f32 drop = 0; // how far down it reached
  bool runs = false;
};
Bight* bightMake(Allocator& from, const Neck* neck, int rings, f32 hair);
void bightLay(Bight& b);
} // namespace eq::anim
