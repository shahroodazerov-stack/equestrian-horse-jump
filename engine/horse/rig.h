// The body as the bones of the drawn horse want it (docs/horse-rig.md): metres, +x to the nose, +y up, +z to his right,
// the origin on the ground under him, and every bone as the way from where it is when he stands to where it is now.
#pragma once
#include "horse/body.h"

namespace eq::horse {
struct Turned { f32 m[16]; };  // as three.js keeps a Matrix4, column by column
enum RigBone : u32 { kRigTrunk, kRigHips, kRigNeck, kRigHead, kRigLegs };  // then five for each leg: upper, lower, cannon, hoof, pastern
inline constexpr u32 kRigBones = kRigLegs + 5 * kLegs;
struct Rigged {
  Turned bone[kRigBones];
  f32 shoulder[kLegs][3];      // the point of each shoulder. Nothing for the hind legs
  f32 x, y, z, yaw;            // where he is in the world and where he looks, right is more. y: the ground under him
};
void rigged(const State& s, const Anatomy& a, Work& w, f32 ground, Rigged& out);
// The way back: the body that stands as the drawn one does. What is not drawn, his shoulder blades and hips under the skin, follows.
void posed(const Rigged& r, const Anatomy& a, State& out);
// How fast everything went from one moment to a later one, into `now`.
void hurries(const Model& m, const State& was, State& now, f32 dt);
}  // namespace eq::horse
