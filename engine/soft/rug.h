// The rug of a winner: a sheet of wool over the loins and quarters, pushed under the saddle in front and held at the dock by a cord. It lies on the
// back, falls down beside the thighs, slides over what works under it, and in the canter the air gets under its corners.
//
// Script cuts it on the horse that wears it (web/show/honour/rug.ts): how it lies on him when he stands, and which bones carry the back under each
// strip of it. From here comes where the wool is. A picture that does not follow on the one before has it as it was cut.
#pragma once
#include "anim/keeper.h"
#include "core/math.h"
#include "soft/cloth.h"

namespace eq::soft {
struct Rug {
  struct Strip { // from one side over the back to the other
    f32 bone[4], pull[4];
  };
  struct Spot { // the coat under a corner: a place of the standing horse and its own bones, for the quarters work beside the back
    f32 at[3], bone[4], pull[4];
  };
  struct Now {
    f32 from[7], to[7]; // the horse in the world at the last picture and at this one: place, counted from the last, and turn
    f32 dt;             // seconds between them. Below nought: they do not follow on each other
    f32 seconds;        // the clock, for the gusts
    f32 wind[3];        // in the world, metres a second
  };
  explicit Rug(Allocator& from) : keep(from), cloths(from) {}
  ~Rug() { anim::destroy(cloths, cloth); }
  anim::Keeper keep;
  Allocator& cloths;
  int strips = 0, rows = 0, corners = 0, bones = 0; // rows: from the back to the hem
  Vec3 *cut = nullptr, *face = nullptr;             // of the standing horse. A strip begins at the hem on the left
  Strip* strip = nullptr;
  f32* joint = nullptr; // sixteen numbers for each bone
  Spot* spot = nullptr;
  Now now = {};
  // For the graphics card, in the frame of the horse: first the left half and then the right one, each strip from the back down.
  Vec3 *place = nullptr, *normal = nullptr;
  Cloth* cloth = nullptr;
  Vec3 *lies = nullptr, *skin = nullptr, *skinWas = nullptr, *out = nullptr;
  int each() const { return 2 * rows + 1; }
};
Rug* rugMake(Allocator& from, int strips, int rows, int bones);
void rugReady(Rug& r); // once `cut`, `face` and `strip` are filled in
void rugLay(Rug& r);
} // namespace eq::soft
