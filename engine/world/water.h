// Shallow water around the horse: 12.8 m square in 10 cm cells (128x128), folded into
// engine.wasm from sim/world/water.h with member scratch buffers (thread-safe, zero static
// globals) and parallelized grid passes via jobs::parallelFor.
#pragma once
#include "core/memory.h"
#include "core/scalar.h"

namespace eq::world {

struct WaterThing {
  f32 x, v, low, half;
};
struct WaterSplash {
  f32 x, v, litres, vx, vv, up;
  i32 from;
};

struct Water {
  static constexpr i32 kSize = 128;
  static constexpr i32 kWrap = kSize - 1;
  static constexpr i32 kAll = kSize * kSize;
  static constexpr i32 kThings = 16;
  static constexpr i32 kSplashes = 32;
  static constexpr f32 kCell = .1f;

  alignas(16) f32 rest[kAll] = {};
  alignas(16) f32 high[kAll] = {};
  alignas(16) f32 u[kAll] = {};
  alignas(16) f32 w[kAll] = {};
  alignas(16) f32 foam[kAll] = {};
  WaterThing thing[kThings] = {};
  WaterThing was[kThings] = {};
  i32 now = 0, before = 0;
  f32 held[kThings] = {};
  WaterSplash splash[kSplashes] = {};
  i32 splashed = 0;
  f32 drag = 0.f;
  i32 x0 = 0, v0 = 0;
  // Per-instance scratch (thread-safe, no static global).
  alignas(16) f32 sum[kAll] = {};

  void still();
  void step();
  f32 height(f32 x, f32 v) const;
};

Water* waterMake(Allocator& alloc);
void waterFree(Allocator& alloc, Water* w);

}  // namespace eq::world
