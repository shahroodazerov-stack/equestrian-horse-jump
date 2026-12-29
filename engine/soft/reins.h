// The reins once nobody has them: both straps and their loose end are one piece of leather from ring to ring of the bit. It lies over
// the neck as long as the neck is under it, slides over the ears when he puts his head down, and trails in front of him.
//
// It is drawn with the straps that were drawn before, each on its own part of the length, so nothing changes in the picture in which
// the hands open.
#pragma once
#include "anim/neck.h"
#include "soft/cord.h"

namespace eq::soft {
struct Reins {
  // What the leather lies on: bars of the standing horse whose ends go with a bone each.
  struct Bar {
    f32 a[3], with, b[3], along, at, bt; // both ends, their bones, how thick
  };
  struct Now {
    f32 world[16]; // of the horse, its place counted from where he was as the reins came loose
    f32 bit[2][3]; // the rings, left and right, in his frame
    f32 floor[4];  // which way the ground looks and how far over his place it is; nought for none
    f32 go[3];     // before the first step: how fast he goes, in the world
    f32 dt;        // since the last picture, 0 for the first and for one that does not follow
  };
  static constexpr int places = 57;
  explicit Reins(Allocator& from) : keep(from), cords(from) {}
  ~Reins() { anim::destroy(cords, cord); }
  anim::Keeper keep;
  Allocator& cords;
  const anim::Neck* neck = nullptr;
  anim::Strap* strap[3] = {}; // left rein from the bit to the hand, the loose end, right rein from the bit to the hand
  int count = 0;
  Bar* bar = nullptr;
  Round *rounds = nullptr, *before = nullptr;
  Cord* cord = nullptr;
  f32 part[4] = {}; // where on it each strap begins
  Now now = {};
};
Reins* reinsMake(Allocator& from, const anim::Neck* neck, anim::Strap* left, anim::Strap* loose, anim::Strap* right, int bars);
void reinsFree(Allocator& from, Reins* r);
// The hands open: from where the three straps are drawn. The bones of the neck and `now` are written.
void reinsDrop(Reins& r);
void reinsLay(Reins& r);
} // namespace eq::soft
