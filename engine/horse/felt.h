#pragma once
#include "horse/gait.h"

// What a rider has of the horse under them, in every tick of a round: how hard the saddle bears them up, how his back swings, which leg he stands
// on and with how much, his push at a fence, and how much there is in each rein.
//
// It is taken from the movement that is drawn, and from the body of horse/landing.h as far as that one is shown. So what is felt goes with what
// is seen, and no second horse has to run beside the first. A trunk that is thrown up at one g is borne by legs that push twice as hard as he
// weighs: there is nothing else that could do it. Which of the feet on the ground push it shares out as on a horse who has been measured
// (the numbers are in felt.cpp).
namespace eq::horse {
// The horse of the riding after a tick. Metres, radians, seconds, for the feet and the legs in the order of `Leg`.
struct Drawn {
  f32 high = 0;                // the middle of his trunk
  f32 ground = 0;              // under him: `up` is told from there, or a landing on a bank would leave him half a metre high
  f32 pitch = 0;               // nose up
  f32 speed = 0, turn = 0;     // m/s and rad/s
  f32 foot[kLegs] = {};        // how far each foot is ahead of the middle of his trunk
  bool down[kLegs] = {};       // stands on the ground
  bool over = false;           // a fence, from when he leaves for it until he touches: what is still on the ground pushes him off
  f32 forehand = .3f;          // 0 to 1, how much he leans on it; so much one who carries himself
  f32 rein[2] = {};            // left and right, as the riding has them: 0 to 1
  // The body that comes down after a fence: how much of it is shown, and how hard it stands on each leg, as a share of its weight.
  f32 shown = 0;
  f32 stands[kLegs] = {};
};
struct Felt {
  f32 load[kLegs] = {};        // on each leg, as a share of his weight
  f32 seat = 1;                // how heavy a rider is in the saddle: 1 at the halt, nought where it falls away under them
  f32 up = 0, rises = 0;       // of the saddle against where it is in the mean: m and m/s
  f32 nose = 0, nods = 0;      // of his trunk, nose up, against the mean: radians and rad/s
  f32 surge = 0;               // m/s2 ahead: he brakes in front and pushes from behind, in every stride
  f32 aside = 0;               // of the weight of a rider, how much a turn presses them outward
  f32 push = 0;                // of his hind legs as he jumps, as a share of his weight
  f32 rein[2] = {};            // N, left and right
};
struct Feels {
  Felt felt;
  u32 ticks = 0;               // since it began: the first two know nothing of how fast he goes
  f32 high[2] = {}, pitch[2] = {}, speed = 0;  // in the ticks before
  f32 mean = 0, level = 0, goes = 0;  // of the height of the saddle, of his pitch and of what his legs push ahead, over a stride or two
  f32 bears[2] = {}, pushes[2] = {}, tips[2] = {};  // smoothed twice: how hard his feet and the saddle push, and how fast he nods
  f32 legs[kLegs][2] = {};
  f32 stood[kLegs] = {}, from[kLegs] = {}, to[kLegs] = {-.6f, -.6f, -.6f, -.6f};  // s that a foot stands, where it came down, and where it left the last time
};
void feels(Feels& f, const Drawn& d, f32 dt);
}  // namespace eq::horse
