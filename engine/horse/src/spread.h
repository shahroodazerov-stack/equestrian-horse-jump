// Which foot gives how much, so that together they come to a wanted push and moment.
#pragma once
#include "horse/gait.h"

namespace eq::horse {
struct Bearer {
  Vec3 arm;                    // from the point about which the moment counts
  Vec3 asks;                   // N, what the gait has it give
  Vec3 normal = {0, 1, 0};
  f32 ready = 0;               // how much it may differ from that, 0 to 1. Nought: it takes no part
  f32 grip = .9f, most = 0;    // friction, and N along the normal
  Vec3 gives;                  // out
  // What the muscles above it can hold: along each of these it gives at least `from` and at the most `to`, in N m.
  struct Bound { Vec3 along; f32 from, to; };
  const Bound* bounds = nullptr;
  u32 count = 0;
};
inline constexpr u32 kMostBearers = 16;
inline constexpr u32 kAgrees = 12;  // times that they come to terms
// `all` is the wanted force (v) and moment (w). Gives what is missing in the end.
Spatial spread(Bearer* on, u32 count, const Spatial& all, f32 weight, f32 tall, f32 softPush = 1, f32 softTurn = 1, u32 rounds = kAgrees);
}  // namespace eq::horse
