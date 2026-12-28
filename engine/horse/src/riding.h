// The rider inside a tick of the horse: what he wants once, and what holds him in each step of the solver.
#pragma once
#include "horse/rider.h"

namespace eq::horse {
struct Astride {
  Work work;
  Drive drive[kMaxDofs], now[kMaxDofs];
  f32 torque[kMaxDofs];
  u32 tree = 0;
  i32 id[kHolds], rein[2], mane[2], roll[2];
  Vec3 at[kHolds + 6];                  // where each holds him
  Spatial took, tookHead;      // on the chest and on the head of the horse, about the root of his trunk
  u32 n = 0;
};
void ready(Astride& w, Rider& r, const RiderAnatomy& a, const Anatomy& horse, const State& h, const Work& on, const Seat& seat, bool leaps, bool lands, f32 dt);
void bind(Astride& w, Rider& r, const RiderAnatomy& a, const Anatomy& horse, Solver& s, u32 tree, const Work& on);
void after(Astride& w, Rider& r, const RiderAnatomy& a, const Solver& s, const Work& on, f32 share);
}  // namespace eq::horse
