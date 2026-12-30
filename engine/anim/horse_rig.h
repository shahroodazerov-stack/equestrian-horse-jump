// Horse leg 3-link IK (placeLeg + segment matrices) and full 53-bone articulation
// (web/limb.ts + web/anatomy.ts) in deterministic C++20 SIMD writing directly into
// the unified canonical Skeleton buffer.
#pragma once
#include "anim/keeper.h"
#include "anim/skeleton.h"
#include "core/math.h"

namespace eq::anim {

// Outputs points[4] (root, upper, knee, end) and 3 segment Mat4s (upper, lower, cannon).
struct LegIKIn {
  Mat4 spine;
  Mat4 foot;
  Mat4 pastern;
  i32 index;
  f32 flex, unfold, gather;
  i32 leading;
  f32 trailFold, stage, carry;
  i32 glide;
  f32 lock;
};

struct LegIKOut {
  Vec3 points[4];
  Mat4 segments[3];
};

void horseLegIK(const LegIKIn& in, LegIKOut& out);

// Per-frame articulation inputs written once by JS/C++ before eq_horse_rig_articulate.
struct HorseRigIn {
  Mat4 trunk;
  Mat4 hips;
  Mat4 chest;
  Mat4 crest;
  Mat4 face;
  Mat4 limbs[4][5];
  Vec4 shoulders[4];
  f32 breath, jaw, flare, blink;
  f32 ears[2][3]; // XYZ Euler angles (Three.js default order)
  f32 work[2];
  f32 arch, crown;
  f32 neckUp, neckSide, neckWide, hasShape;
  i32 hasPastern[4]; // 1 if limbs[i][4] is distinct pastern, 0 to reuse limbs[i][3]
};

struct HorseRig {
  explicit HorseRig(Allocator& from) : keep(from) {}
  Keeper keep;

  // Bone indices into the canonical Skeleton (mapped once at creation).
  i32 spine = 0, loin = 0, pelvis = 0, root = 0, neck = 0, nape = 0, head = 0, front = 0;
  i32 legs[4][8] = {};
  i32 pasterns[4] = {};
  i32 jaw = 0;
  i32 earBone[2] = {}, nostrilBone[2] = {}, lidBone[2] = {}, ribsBone[2] = {};

  // Static fit geometry (configured once from fitOf(build)).
  Vec3 ear[2];
  Vec3 eye[2];
  Vec3 hinge;
  Vec3 rib[2];
  Vec3 corner;

  // Per-frame input buffer in WASM memory.
  HorseRigIn in = {};

  void articulate(Skeleton& skel) const;
};

HorseRig* horseRigMake(Allocator& from);

}  // namespace eq::anim
