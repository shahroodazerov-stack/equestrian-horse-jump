// Several poses into one, and one movement into the next.
#pragma once
#include "anim/skeleton.h"

namespace eq::anim {
// How much of something each joint takes. Kept in fours like a pose.
struct Mask {
  F4* of = nullptr;
  int blocks = 0;
};
Mask maskIn(Allocator& from, const Skeleton& s, f32 all = 0);
Mask maskIn(ScratchScope& from, const Skeleton& s, f32 all = 0);
// Everything from this joint down. `soft` joints above it take part a little less each, so that a waist is not a hinge.
void maskBelow(Mask m, const Skeleton& s, int joint, f32 weight = 1, int soft = 0);

// to = from the one towards the other by t. to may be one of them. With a mask each joint goes only so far.
void blend(Pose to, Pose a, Pose b, f32 t);
void blend(Pose to, Pose a, Pose b, f32 t, Mask m);

// Many at once, each with its weight. The weights need not come to one.
class Mixer {
 public:
  explicit Mixer(Pose to) : to_(to) {}
  void add(Pose p, f32 weight);
  void add(Pose p, f32 weight, Mask m);
  void done(const Skeleton& s); // what nobody has given a weight stands at rest

 private:
  void put(int block, const Joint4& j, F4 weight);
  Pose to_;
  F4 sum_[Skeleton::kMost / 4]; // of the weights
  bool any_ = false;
};

// A movement that goes on top of another one, such as breathing: what it does to the pose it was made over.
void difference(Pose to, Pose movement, Pose over);
void addOn(Pose to, Pose difference, f32 weight);
void addOn(Pose to, Pose difference, f32 weight, Mask m);

// From one movement into another without playing both of them. At the change each joint keeps how far it was from where the
// new one wants it, and how fast it went, and loses both within `seconds` along a curve that starts with that speed and ends
// at rest. After D. Bollo, "Inertialization: high-performance animation transitions in Gears of War", GDC 2018.
class Inertia {
 public:
  void init(Allocator& from, const Skeleton& s);
  // last: the pose of the last picture, before: that of the picture before it, dt apart. now: the first one of the new movement.
  void begin(Pose last, Pose before, f32 dt, Pose now, f32 seconds);
  // On the new movement, dt after the last call. False when nothing is left to do.
  bool onto(Pose p, f32 dt);
  bool live() const { return t_ < longest_; }
  void stop() { t_ = longest_ = 0; }

 private:
  // How far along one line, as a polynomial of the fifth degree in time.
  struct Fade {
    F4 a, b, c, half, v, x, end;
    void begin(F4 x0, F4 v0, F4 seconds);
    F4 at(F4 t) const;
  };
  struct Off {
    V3x4 way, axis;
    F4 size;
    Fade far, turned, sized;
  };
  Off* off_ = nullptr;
  int blocks_ = 0;
  f32 t_ = 0, longest_ = 0;
};
} // namespace eq::anim
