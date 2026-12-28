// The two long tails of a dressage coat: lined wool with lead sewn into the hem, each on its seam at the small of the back. They lie over the
// cantle and on the horse behind it, the stride throws them up and the lead brings them down first.
//
// Seen from the side each is seven links, and of every link there is only how far it has turned. So no link gets longer, none sinks into the
// horse, and none folds sharper than lined wool does, whatever the ride does to them. They are gone through from the seam to the hem: what one
// does moves the next. That the next one pulls back is left out, it weighs a few grams.
#pragma once
#include "core/math.h"

namespace eq::soft {
struct Tails {
  static constexpr int links = 7, places = links + 1, knots = 27;
  struct Made {
    f32 link;         // metres from one joint to the next
    f32 weight;       // kilograms of one link
    f32 lead;         // and of what is sewn into the hem
    f32 area;         // square metres of one link, its broad side
    f32 stiff;        // newton metres a radian between two links
    f32 inner;        // of its bending it loses this share in a second
    f32 from, apart;  // where `under` begins, in front of the hip, and from there backwards
    f32 under[knots]; // how high saddle and back are, in the frame of the saddle
  };
  struct Frame {
    f32 p[3], q[4];            // the saddle in the world
    f32 seam[2][3], way[2][3]; // left and right in its frame: where the tail begins, and which way it leaves the back
    f32 croup[2];              // how much higher than at the halt the horse is 48 and 72 cm behind the hip
  };
  struct Now {
    Frame from, to;       // at the last picture and at this one
    f32 wind[3];          // in the world, metres a second
    f32 seconds;          // the clock of the ride, for the whirls
    f32 at[2][places][3]; // in: as drawn, for the first step. out: in the frame of the saddle
  };
  Made made = {};
  Now now = {};
  // By link: how far from hanging plumb, a quarter lies level behind him, and how fast it turns. Each is seen from the saddle.
  f32 turn[2][links] = {}, goes[2][links] = {};
  f32 sway[2] = {}, sways[2] = {}; // of the hem to the right, metres
  Vec3 joint[2][links];            // how fast the joint went at which each link hangs, in the world
};
// From where they are drawn, `at`, and as fast as the saddle.
void tailsBegin(Tails& t, f32 dt);
void tailsStep(Tails& t, f32 dt);
} // namespace eq::soft
