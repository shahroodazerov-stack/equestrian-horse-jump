// The skirts of a riding coat behind the vents: two flaps of lined wool, each on its seam at the small of the back. They lie on his seat, the
// wind of the ride gets under them, they stay up when he falls away from under them, and a landing claps them down.
//
// The cloth itself is bent by the page, which knows how it was sewn. From here comes how far each flap stands off, backwards and aside.
#pragma once
#include "core/math.h"

namespace eq::soft {
struct Flaps {
  struct Made {
    f32 seam[2][3];      // in the frame of the hips, left and right
    f32 down[3], out[3]; // which way a flap lies there, and which way is off the seat
    f32 length;          // from the seam to the middle of its weight
    f32 weight, area;    // kilograms and square metres of one
    f32 stiff;           // newton metres a radian: how strongly the seam wants it back
    f32 inner;           // of its swing it loses this share in a second, in the lining
  };
  struct Frame { // the hips in the world
    f32 p[3], q[4];
  };
  struct Now {
    Frame from, to; // at the last picture and at this one
    f32 wind[3];    // in the world, metres a second, that which reaches him where he stands
    f32 seconds;    // the clock: gusts are the same ones in a replay
    f32 off[2];     // out: how far each stands off his seat, radians
    f32 side[2];    // out: how far to the right
    f32 claps;      // out: metres a second at which one has come down on him since the last picture
  };
  Made made = {};
  Now now = {};
  Vec3 at[2], goes[2]; // in the world, counted from the hips. So they may be told every picture from another place
};
// From where they are drawn, `off` and `side`, and as fast as he is.
void flapsBegin(Flaps& f, f32 dt);
void flapsStep(Flaps& f, f32 dt);
} // namespace eq::soft
