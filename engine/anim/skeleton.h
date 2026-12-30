// Unified canonical WASM skeleton buffer shared by horse/rider kinematics, flesh, mane,
// tail, neck, coat, and Three.js Skeleton skinning — eliminating 3-4x per-frame bone copies.
#pragma once
#include "anim/frame.h"
#include "anim/keeper.h"
#include "core/math.h"

namespace eq::anim {

struct Skeleton {
  static constexpr int kMostBones = 128;
  explicit Skeleton(Allocator& from) : keep(from) {}
  Keeper keep;
  int bones = 0;
  Mat4* local = nullptr;    // canonical bone matrices (16 floats each, column-major, 16-byte aligned)
  Mat4* inverses = nullptr; // bind-pose inverse matrices (uploaded once)
  Mat4* skin = nullptr;     // skinning matrices = rootWorld * local[i] * inverses[i]
  Frame* frames = nullptr;  // pre-extracted 12-float Frames synced from local
  u32 version = 0;

  void syncFrames();
  void computeSkin(const Mat4& rootWorld);
};

Skeleton* skeletonMake(Allocator& from, int bones);

}  // namespace eq::anim
