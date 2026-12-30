// The bones of the figures nearest to the lens, all of a picture in one go. Script says what each of them does (web/people/crowd-body.ts, which
// has the same in script), here their poses are blended and what this one person does is laid over them: shoulders and head that follow the horse,
// a lean, weight on one leg, a heel that lifts, arms that clap higher or lower than those of the neighbour, a walk.
#pragma once
#include "core/math.h"

namespace eq::anim {
struct Bystander {
  static constexpr int kBones = 26, kPoses = 10;
  const f32* joint; // three numbers for each bone
  i32 count;
  const f32* pose[kPoses]; // a quaternion for each bone against its carrier
  f32 weight[kPoses];
  f32 forth, up, over; // where the hips are against the pose
  f32 swing;           // of the whole body towards the horse
  f32 lean, sway;
  f32 legs, bend, heel, rock, idles, leg; // how much the feet stay where they are, and how the legs take up what the hips do
  f32 shoulders, turned;                  // of the shoulders with and without what the act wants
  f32 breath, lift;
  f32 arm[2], close[2];                       // higher or lower, and how near somebody stands
  f32 aim, pull, eager, look, looks;          // of the head: where the horse is, how much he cares, and somebody else he looks at
  f32 tied, still, gap, y, size, free, pitch; // what holds the head, how far the horse is, where he stands
  f32 wrapped, low, sunk;                     // a thick scarf, and how the head sits on the neck
  f32 goes, tip;                              // how much of a walk, and the head to one side
  struct Limbs {
    f32 thigh, knee, foot, upper, elbow;
  } walk[2]; // the left ones, then the right ones
  // Something in the hand, or ground under a foot: a place the limb goes to whatever the rest of the body does. The left one first.
  struct Hold {
    f32 at[3], with; // the middle of the grip, and how much of it: 0 leaves the arm as the pose has it
    f32 along[3];    // how the thing lies in the hand, to the side of the thumb
    f32 curl;        // 0 a flat hand, 1 a fist
    f32 elbow[3];    // which way it points
    f32 fingers[3];  // where they would like to point: the hand goes on from the forearm, and this is added to it
  } hold[2];
  struct Step {
    f32 at[3], with; // the ankle
    f32 yaw, pitch;  // of the foot: to the right, and the toe down
    f32 knee;        // how far it points to the outside
  } step[2];
};
// laid: for each bone the turn and the way as a dual quaternion against the standing body. where: its joint.
void lay(const Bystander& of, f32* laid, f32* where);

// Per-figure metadata for parallel SIMD stage packing + scanned-figure quaternion remapping + eye tracking.
struct CrowdSettleItem {
  u32 slot;          // row index into stage DataTexture
  const f32* fit;    // 26*4 scan fit quaternions, or nullptr for standard figures
  const f32* bind;   // 26*3 scan bind joints, or nullptr
  u32 flags;         // bit 0: copyToThen, bit 1: hasEye
  f32 eyeX, eyeZ;    // horse vector in figure frame
  f32 py, size;      // figure world y and scale
  f32 keen, busy;    // eye focus weights
  f32 eyeM3, phase;  // eye iris/tint scalar and figure phase
};
static_assert(sizeof(void*) != 4 || sizeof(CrowdSettleItem) == 12 * 4);

void settleOne(const f32* laid, const f32* where, const CrowdSettleItem& item, f32* stage, f32* thenStage, u32 wideFloats, f32 now);
} // namespace eq::anim
