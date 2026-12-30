// Rider core skeleton posing (web/rider.ts drive()) in deterministic C++20 SIMD,
// writing all 37 core rider bones directly into the unified canonical Skeleton buffer.
#pragma once
#include "anim/keeper.h"
#include "anim/skeleton.h"
#include "core/math.h"

namespace eq::anim {

struct RiderSideConfig {
  f32 k; // -1 for L, +1 for R
  Vec3 sh, el, hp, kn, eye, turn;
  Mat4 arm, fore, hand, thigh, shin, foot, iron;
};

struct RiderRigIn {
  Mat4 torso;
  Mat4 lumbar;
  Mat4 thoracic;
  Mat4 head;
  Mat4 handMat[2];
  Mat4 shoeMat[2];
  Mat4 ironMat[2];
  Vec4 sh[2], el[2], wr[2], hp[2], kn[2], an[2];
  i32 hasIron[2];
  i32 loose;
  i32 hasFlown;
  f32 swing;
  f32 rise[2];
  f32 flownOff[2];
  f32 flownSide[2];
  f32 gaze, raise, down;
};

struct RiderRigOut {
  f32 strain[3];
  f32 arms[2];
  f32 riseDot[2];
  f32 crooked[2];
  f32 raised[2];
};

struct RiderRig {
  explicit RiderRig(Allocator& from) : keep(from) {}
  Keeper keep;

  // Static bind-pose data configured once per rider instance.
  Mat4 trunk0, head0;
  Vec3 neck, skull;
  RiderSideConfig sides[2];

  // Bone indices into canonical Skeleton (37 core bones).
  i32 pelvis = -1, lumbar = -1, thorax = -1, head = -1, neckBone = -1;
  i32 clav[2] = {-1, -1}, arm[2] = {-1, -1}, cap[2] = {-1, -1}, fore[2] = {-1, -1}, elbow[2] = {-1, -1};
  i32 hand[2] = {-1, -1}, twist[2] = {-1, -1}, thigh[2] = {-1, -1}, shin[2] = {-1, -1}, knee[2] = {-1, -1};
  i32 hip[2] = {-1, -1}, foot[2] = {-1, -1}, iron[2] = {-1, -1}, tail[2] = {-1, -1}, eye[2] = {-1, -1}, lid[2] = {-1, -1};

  RiderRigIn in = {};
  RiderRigOut out = {};

  void drive(Skeleton& skel);
};

RiderRig* riderRigMake(Allocator& from);

}  // namespace eq::anim
