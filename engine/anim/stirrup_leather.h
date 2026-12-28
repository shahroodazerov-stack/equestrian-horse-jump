// The leather that holds the stirrup iron: two layers of it with a row of stitches at each edge. It lies flat on the flap at the top, makes
// a quarter turn on the way down and goes round the bar of the iron.
#pragma once
#include "anim/keeper.h"
#include "core/math.h"

namespace eq::anim {
struct StirrupLeather {
  static constexpr int rows = 19, across = 18;
  explicit StirrupLeather(Allocator& from, int n) : keep(from), links(n), at(keep.make<Vec3>(usize(n)).data) {
    place = keep.make<Vec3>(rows * across).data, normal = keep.make<Vec3>(rows * across).data;
  }
  // side: which way is away from the horse, one or minus one. turn: how the iron is turned, if the strap hangs in it.
  void lay(f32 side, const Quat* turn);

  Keeper keep;
  int links;
  Vec3* at;             // through these it goes, from the bar of the saddle down
  Vec3 *place, *normal; // row by row, as web/costume/stirrup.ts draws them
  f32 iron[4] = {};
};
} // namespace eq::anim
