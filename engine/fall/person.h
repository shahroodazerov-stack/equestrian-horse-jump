// A person who falls: fifteen pieces with the weight of a body, joints that
// bend as far as joints do, and muscles that pull towards what the person wants
// and are no stronger than muscles are. The ground pushes back. So a fall is
// never the same twice, unless it is the same fall.
//
//   Person p; p.make(lengths);      // the bones of this rider
//   p.part[i] = ...; p.begin();     // how they sat and how fast, as it began
//   p.want(kBack, turn, tone);      // what a muscle tries: child in its parent
//   p.step();                       // 1/120 s, and p.part is where they are
//
// The jointed body is that of the horse (horse/tree.h). A joint is an angle in
// it, so nothing ever comes apart, however hard the blow. x ahead, y up, z to
// the right. The y of a limb points from its far end to its near one, and x is
// where a knee points or an elbow does not.
#pragma once
#include "horse/tree.h"

namespace eq::fall {
enum Part : int { kPelvis, kChest, kHead, kArmL, kForeL, kArmR, kForeR, kThighL, kShinL, kThighR, kShinR, kHandL, kHandR, kFootL, kFootR, kParts };
// One more than its joint is the part that hangs on it.
enum Bend : int { kBack, kNeck, kShoulderL, kElbowL, kShoulderR, kElbowR, kHipL, kKneeL, kHipR, kKneeR, kWristL, kWristR, kAnkleL, kAnkleR, kBends };
struct Piece {
  Vec3 at; // of its middle
  Quat turn;
  Vec3 goes, spins;
};
struct Lengths {
  f32 thigh, shin, upper, fore, hip;
  Vec3 shoulder, nape; // from the hip
  f32 weight;
};
struct Ground {
  Vec3 at, up{0, 1, 0}; // the plane under the body
  f32 rub = .75f;       // how cloth holds on it
  f32 soft = 1;         // 1 sand, 0 a road
};
// Something in his way. A round bar: the barrel of his horse, a neck, a leg, a
// rail. Or with a `half` a box about `from`: a wall, a table, the wing of a
// fence, a flower pot. It goes its own way, and unless it weighs nothing here,
// he moves it as he lands on it. What he gave it in a tick is told afterwards.
struct Bar {
  Vec3 from, to;
  f32 r = 0;
  Vec3 goes; // m/s
  Vec3 half; // of the box, without its rounding r
  Quat turn;
  Vec3 spins; // rad/s
  f32 kg = 0; // 0: he does not move it
  Vec3 push;  // newton seconds of the last tick,
  Vec3 where; // and about where they went in
  bool box() const { return half.x > 0; }
  Vec3 middle() const { return box() ? from : (from + to) * .5f; }
  Vec3 speedAt(Vec3 p) const { return goes + cross(spins, p - middle()); }
  // How far p is from its skin, and the way out.
  f32 off(Vec3 p, Vec3& away) const;
  void take(Vec3 j, Vec3 p);
  void go(f32 h);
};
// Where somebody holds on, or is held: a seat in the saddle, a boot in its iron, a knee
// at the flap. It gives like flesh and leather, and lets go of nothing but of what is
// more than `most`. With a `rope` it only pulls, once it is farther away than that:
// a hand on a rein.
struct Grip {
  int part = 0;
  Vec3 on;                           // which place of the piece, from its middle
  Vec3 to, goes;                     // where that place belongs when the tick begins, and how fast it moves on
  f32 stiff = 0, damp = 0, most = 0; // newtons for a metre, for a metre a second, and at most
  f32 rope = 0;
  f32 lifts = 1; // how much of it holds him down, along the up of the ground: a saddle pushes and does not pull
};
class Person {
 public:
  static constexpr int kGrips = 8;
  static constexpr int kBars = 24;
  static constexpr int kBalls = 40, kSmall = 4, kRounds = 8;
  void make(const Lengths& l);
  void begin();
  void want(int bend, Quat q, f32 tone);
  // Newton metres that turn the pelvis (0) or the chest (1) towards a direction
  // in the world: getting up is more than joints alone can do here.
  void help(int i, Quat to, f32 most) { help_[i] = {to, most}; }
  // Hands and boots that hold where he is while he gets up: newtons that brake
  // the pelvis along the ground.
  void brace(f32 most) { brace_ = most; }
  void step();
  Piece part[kParts];
  f32 blow[kParts] = {}; // m/s that the ground took from each in this tick
  u32 met = 0;           // which of them lie on something, by bits
  Ground ground;
  Grip grip[kGrips];
  int grips = 0; // how many of them hold. Said again before each step, their places move on only within it
  Bar bar[kBars];
  int bars = 0;   // how many of them there are. They move on by themselves in a
                  // step, so whoever knows better says so before each
  u32 struck = 0; // which bars he touches
  f32 weighs(int i) const { return model_.link[i].mass; }

 private:
  struct Muscle {
    f32 strong, quick; // newton metres, and the share of it for each radian
    Quat want;         //
    f32 tone = 1;      //
    Vec3 ease;         // a ball: where the child points when at ease
    f32 cone = -1,
        twist = 1;           // the cosine of how far it may leave that, and the sine of
                             // half of what it may turn about itself
    f32 least = 0, most = 0; // a hinge: from where to where it goes
  };
  struct Ball {
    int part;
    Vec3 at;
    f32 r;
    f32 warm;
    Vec3 rubbed;
    u32 clear; // of which bars it has once been free. Until then it lies on them as he sat
  };
  struct Help {
    Quat to;
    f32 most = 0;
  };
  void read();
  void pull(horse::Drive* drives) const;
  horse::Model model_;
  horse::State state_;
  Muscle muscle_[kBends];
  Ball ball_[kBalls];
  Vec3 middle_[kParts]; // of each piece, from its joint
  Help help_[2];
  f32 brace_ = 0;
  int balls_ = 0;
  f32 shock_ = 0; // a blow leaves the muscles slack for a moment
};
} // namespace eq::fall
