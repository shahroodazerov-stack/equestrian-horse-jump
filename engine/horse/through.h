// What he goes through: water that is deep enough to hold his legs or carry his belly, and brush whose twigs give way.
//
//   Through t;t.water(pool);t.brush(plan);               // once
//   ground=t.under(ground);                              // every step: the same ground as before, with this around him
//   t.after(dt);                                         // after it: what he has let go swings back
//
// The ground at the bottom of the water is the ground that `look` knows. The twigs that are bent belong in a snapshot.
#pragma once
#include "horse/body.h"
#include "physics/fence/brush.h"
#include "physics/fence/water.h"

namespace eq::horse {
// One water against all of him, w as he is. How much it pushes, N.
f32 soaks(const phys::Pool& pool, const Anatomy& a, Work& w, f32 dt);
struct Through {
  static constexpr u32 kPools = 4, kBrushes = 2;
  phys::Pool pool[kPools];
  phys::Brush hedge[kBrushes];
  u32 pools = 0, hedges = 0;
  f32 wet = 0, bent = 0;       // N of the water and of the twigs against him, in the last step

  void clear() { pools = hedges = 0, wet = bent = 0; }
  void water(const phys::Pool& p) { if (pools < kPools) pool[pools++] = p; }
  void brush(const phys::BrushPlan& p) { if (hedges < kBrushes) phys::grow(hedge[hedges++], p); }
  Ground under(const Ground& g);
  void after(f32 dt);
};
}  // namespace eq::horse
