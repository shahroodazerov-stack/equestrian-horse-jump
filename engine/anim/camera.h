// Deterministic camera smoothing springs and arena-board avoidance math in C++20
// (matching web/pursuit.ts Spring and web/view/cameras.ts).
#pragma once
#include "core/memory.h"
#include "core/scalar.h"

namespace eq::anim {

struct CamSpring {
  f32 x = 0.f, v = 0.f, goal = 0.f;
  f32 track(f32 target, f32 dt, f32 w);
};

struct CamRig {
  static constexpr int kSprings = 16;
  CamSpring springs[kSprings];
  void reset();
  f32 track(int slot, f32 target, f32 dt, f32 w);
};

CamRig* camRigMake(Allocator& from);
void camRigFree(Allocator& from, CamRig* c);

}  // namespace eq::anim
