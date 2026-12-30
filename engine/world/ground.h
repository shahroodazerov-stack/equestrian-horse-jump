// Ground that gives: folded into engine.wasm from sim/world/ground.h so active rides
// share one WASM memory with zero world.wasm boundary overhead and zero static globals.
// Metres, kilograms, seconds, newtons; +x right, +v ahead on the course plan. 1/120 s ticks.
#pragma once
#include "core/memory.h"
#include "core/scalar.h"

namespace eq::world {

struct GroundSoil {
  f32 soft, rub, shear, steep, loose, closes;
};

struct GroundPrint {
  f32 x, v, ax, av;       // middle of the hole, and where the toe points
  f32 level;              // height of what the hoof landed on
  f32 sink;               // metres under that
  f32 slide, sx, sv;      // how far it slid, and which way
  f32 toe;                // extra toe depth at push-off
  f32 dig;                // metres scraped backwards at push-off
  f32 rim;                // height of the displaced rim
  f32 load;               // peak weight in newtons
  f32 litres, tx, tv, ty; // thrown volume and velocity (m/s)
  f32 edge;               // width of the wall of the hole
  i32 limb, from, most, to;
  f32 closes;             // share of the hole that fills up again
};
static_assert(sizeof(GroundPrint) == 23 * 4);

struct GroundStep {
  f32 footX, footV;
  f32 aheadX, aheadV;
  GroundSoil soil;
  f32 speed, turn, gain, rise;
  bool on;
};

struct Ground {
  static constexpr i32 kMostPrints = 6144;
  static constexpr i32 kCells = 8192;
  static constexpr i32 kLinks = kMostPrints * 4;
  static constexpr i32 kLegs = 8;
  static constexpr i32 kMostPatch = 129 * 129;

  struct Leg {
    i32 print = -1;
    i32 since = 0;
    f32 way = 0, span = 1.3f;
    f32 flown = 0;
    f32 slipX = 0, slipV = 0;
    f32 used = 0;
  };

  GroundPrint print[kMostPrints];
  i32 count = 0, tick = 0;
  i32 head[kCells];
  i32 next[kLinks];
  i32 which[kLinks];
  i32 linked = 0;
  Leg leg[kLegs];
  f32 in[18] = {};
  f32* patchBuf = nullptr;

  void clear();
  void back(i32 toTick);
  i32 press(i32 limb, const GroundStep& s, i32 atTick);
  f32 height(f32 x, f32 v, f32 now) const;
  f32* patch(Allocator& alloc, f32 x, f32 v, f32 step, i32 n, i32 m, f32 now);
};

Ground* groundMake(Allocator& alloc);
void groundFree(Allocator& alloc, Ground* g);

}  // namespace eq::world
