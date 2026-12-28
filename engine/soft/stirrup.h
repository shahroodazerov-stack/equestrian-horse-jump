// A stirrup that has no foot in it: half a kilo of steel on a leather that does not stretch. It swings below its bar, knocks against
// the side of the horse and turns on its leather, and when the horse lies down it lies on him or beside him.
//
// Two places have weight: the eye, where the leather goes through, and the tread. What is between them is stiff. Beyond that there is
// only how far it has turned around its own length, and there the leather is a weak spring.
#pragma once
#include "core/math.h"

namespace eq::soft {
struct Stirrup {
  // How far the side of the horse is from his middle, on the standing horse: `wide` places along him by `high` upwards.
  static constexpr int wide = 31, high = 28;
  static constexpr f32 apart = .04f;
  struct Frame { // the ribs in the world, and how high the ground is under them
    f32 p[3], q[4], ground;
  };
  struct Made {
    f32 bar[3];        // where the leather is buckled, on the standing horse. Its z says which side
    f32 leather, tall; // from the bar to the eye, and from there to the tread
    f32 lies;          // how far it is turned when it lies flat on his side
    f32 left, low;     // where `side` begins
    f32 side[wide * high];
  };
  struct Shown { // on the standing horse
    f32 eye[3], q[4];
    f32 hits; // metres a second at which it knocked against him since the last picture, 0 for not at all
  };
  Made made = {};
  Frame from = {}, to = {}; // at the last picture and at this one
  Shown shown = {};
  Vec3 eye, tread, eyeGoes, treadGoes; // in the world
  f32 twist = 0, turns = 0;
  f32 over = 0, sunk[2] = {}; // how much too far from the bar, and too deep in the horse, the boot had left it. Soon nothing
};
// It is where the boot left it in the last picture, `shown`, and goes as fast as the ribs do from there to this one, dt seconds. The boot
// gives it a kick forwards, metres a second at the tread. Then the first step can come.
void stirrupBegin(Stirrup& s, f32 dt, f32 kick = 0);
void stirrupStep(Stirrup& s, f32 dt);
} // namespace eq::soft
