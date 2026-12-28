// Moving air. A steady wind, gusts that travel with it, and whirls that are carried along: without those a flag in a steady wind
// would only stand out like a board. The whirls are waves that push across the way they travel, so no air is made or lost.
#pragma once
#include "anim/wide.h"

namespace eq::soft {
struct Wind {
  Vec3 way{1, 0, 0}; // where it goes, of length one
  f32 speed = 0;     // metres a second
  f32 gust = .3f;    // how much of the speed comes and goes
  f32 whirl = .25f;  // how fast the whirls turn, as a share of the speed
  f32 size = 1.2f;   // of the greatest whirls, in metres
  f64 seconds = 0;   // on the clock of the place: the same clock gives the same wind
};
// The wind of one moment, for as many places as anybody asks.
class Air {
 public:
  explicit Air(const Wind& w);
  V3x4 at(V3x4 place) const;
  Vec3 at(Vec3 place) const;

 private:
  static constexpr int kWaves = 6;
  Vec3 mean_;
  struct Wave {
    V3x4 along, push; // the same in all lanes
    F4 turn;
  };
  Wave wave_[kWaves];
};
} // namespace eq::soft
