// What hangs loose on a horse: the belly, the quarters, the flesh behind the elbow, throat and breast. Each is a weight on a spring in the
// skin over its bone, and swings by what the bone does in the world: the bob of the stride, a turn, a stop, a stumble.
// Bones are smooth, and a hoof that comes down is not. So the feet are watched as well: what one loses of its speed when it meets the ground
// goes up the leg as a blow, and arrives weaker and a moment later the farther it has to go.
#pragma once
#include "anim/keeper.h"
#include "core/math.h"

namespace eq::soft {
struct Lump {
  Vec3 at;         // on the standing horse
  f32 hertz, damp; // how fast it swings, and the share of what would stop it dead
  f32 up, side;    // how much of the movement of its bone it feels
  f32 most;        // metres that the skin lets it go
  f32 blow[4];     // of each foot (left and right in front, left and right behind): metres a second it gets for one that the foot loses
  f32 late;        // seconds from the foot to here
  f32 bone;        // which joint carries it
};
class Flesh {
 public:
  static constexpr int kMost = 12, kSteps = 32;
  Lump lump[kMost];
  int count = 0;
  int foot[4] = {-1, -1, -1, -1}; // the joints of the hooves
  // Where a hoof touches the ground on the standing horse.
  Vec3 sole[4];
  // The places of now, in the world. seconds: a picture that does not follow on the last one leaves everything where `out` says.
  void step(f64 seconds, const Mat4& world, const Mat4* joint);
  f32 out[2 * kMost] = {}; // up and to the right, in metres, by lump

 private:
  struct Swing {
    Vec3 was, pace;
    f32 up, side, upPace, sidePace;
  };
  struct Blow {
    f32 left; // seconds until it is there
    f32 hard;
  };
  static constexpr int kBlows = 6;
  Swing swing_[kMost];
  Vec3 footWas_[4];
  f32 fell_[4] = {}, fellBefore_[4] = {};
  Blow blow_[4][kBlows] = {};
  f64 was_ = -1e30;
  int seen_ = 0; // pictures that followed on each other
};
} // namespace eq::soft
