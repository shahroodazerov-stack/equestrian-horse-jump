// A cotton lead rope of three strands: from the ring under the chin, through the fist, and what is left over hangs down from it, or lies in the
// other hand in a bight that hangs between the two and ends below that one.
//
// Up to the fist it is one cord and behind it another, each with weight (cord.h), so it swings after a horse that throws up his head, goes
// tight, and comes to rest. The first picture, and one that does not follow on the one before, has it as a formula hangs it.
// It is drawn as a rope is laid: three strands that wind round each other, over one even curve through all places of the cords.
#pragma once
#include "soft/cord.h"

namespace eq::soft {
struct Rope {
  static constexpr int before = 15, behind = 12, tail = 7; // places of each cord, both ends counted
  struct Now {
    f32 from[3], into[3], out[3]; // the ring, and where it goes into the fist and comes out again, in the world
    f32 length;                   // between ring and fist
    f32 swing[3];                 // how far the formula has its middle aside
    f32 other[2][3], spare;       // where the other fist has it, if spare
    f32 dt;                       // seconds since the last picture. Below nought: it does not follow on it
  };
  struct Look {
    f32 thick, lay, hangs;    // half its width, metres for one turn of a strand, metres that hang from the fist
    f32 colour[3], second[3]; // two strands and the third
  };
  explicit Rope(Allocator& from) : keep(from), cords(from) {}
  ~Rope() { gone(); }
  void gone();
  anim::Keeper keep;
  Allocator& cords;
  int rows = 0, ring = 0;
  Look look = {};
  Now now = {};
  Vec3 *place = nullptr, *normal = nullptr, *tone = nullptr; // (rows + 1) * (ring + 1)
  // Of the strands, and always the same: how far out each place of a ring is and which way its slope looks.
  Vec4* laid = nullptr;
  f32 long_ = 0; // for this length
  f32 wound = 0; // how often that was worked out: then its colours are new
  Cord* cord[3] = {};
  bool spared = false;
  f32 bight = 0; // how long it is between the two hands
};
Rope* ropeMake(Allocator& from, int rows, int ring);
void ropeLay(Rope& r);
} // namespace eq::soft
