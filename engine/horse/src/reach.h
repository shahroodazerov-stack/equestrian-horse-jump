// A leg finds its joints for a hoof that has to be somewhere.
#pragma once
#include "horse/anatomy.h"

namespace eq::horse {
struct Aim {
  Vec3 sole;                   // where the middle of the sole is wanted, seen from the first joint in the frame of the trunk
  f32 tilt;                    // of the sole against the trunk, up at the toe is more
  f32 pose[kMostJoints];       // how he would like to hold them
  f32 loose[kMostJoints];      // how little he minds to leave that
};
// `q` is where it begins and what comes out. Gives how far the hoof stays away, metres.
f32 reach(const Anatomy& a, u32 leg, const Aim& aim, f32* q, u32 rounds);
}  // namespace eq::horse
