// Limbs that reach: a hoof for the ground, a hand for the rein, a face for whatever it looks at. All of it starts from a pose
// that somebody has made already and changes as little of it as it can.
//
// Everything is in the space of the figure. `figure` holds the frames of toFigure() and is kept up to date for what has moved.
#pragma once
#include "anim/skeleton.h"

namespace eq::anim {
// Where the middle joint of two bones goes, when the first one stands at `root` and the last one has to be at `aim`.
// bend: which way the middle one looks from the line between them. The end stays short of a target that is too far away.
// soft: from this share of its whole length on a limb no longer stretches as fast as it is asked to, so that the knee never
// snaps straight. 1 turns that off.
struct Bent {
  Vec3 middle, end;
  f32 short_ = 0; // how far the end is from its aim
};
Bent bend(Vec3 root, Vec3 aim, Vec3 bend, f32 upper, f32 lower, f32 soft = .97f);
// The same for four limbs.
struct Bent4 {
  V3x4 middle, end;
  F4 short_;
};
Bent4 bend(V3x4 root, V3x4 aim, V3x4 bend, F4 upper, F4 lower, F4 soft);

struct Limb {
  int upper, lower, end; // hip, knee and hock; or shoulder, elbow and wrist
  Vec3 hinge{0, 0, 1};   // about this axis of the lower joint it bends, as seen from the lower joint
};
struct Reach {
  Vec3 at;                   // where the end has to be
  Quat turned;               // how it lies there, in the figure
  f32 weight = 1, turns = 0; // how much of each. turns nought leaves the end as it lay in the pose
  f32 soft = .97f;
};
// Gives how far the end stays from its aim.
f32 reach(const Skeleton& s, Pose p, Frame* figure, const Limb& limb, const Reach& to);

// A row of joints, such as neck and head or the back, that turns to bring an end somewhere or to look at something. All of them
// turn at once, each by its share, and none by more than `most` from how it stands in the pose. From the first one to the last.
struct Row {
  static constexpr int kMost = 16;
  int joints[kMost];
  f32 share[kMost]; // how willing it is beside the others
  f32 most[kMost];  // radians
  int count = 0;
};
// tip: a place on the last joint that has to get to `at`. Gives how far it stays from it.
f32 bring(const Skeleton& s, Pose p, Frame* figure, const Row& row, Vec3 tip, Vec3 at, int turns = 6, f32 near = .001f);
// eye and ahead: on the last joint, where it looks from and which way. It turns until that way points to `at`. Gives the angle that is left.
f32 face(const Skeleton& s, Pose p, Frame* figure, const Row& row, Vec3 eye, Vec3 ahead, Vec3 at, f32 weight = 1, int turns = 4);

// A foot that has come down stays where it is on the ground until it goes up again, whatever the body above it does, and slides
// back into the movement within a moment. Four feet at once. Places are in the world, for the figure moves over them.
class Planted {
 public:
  struct Ground {
    f32 height;
    Vec3 up;
  };
  // down: from 0, in the air, to 1, all of the weight. sole: how high the end joint is over the ground when it stands.
  struct Asked {
    V3x4 at;
    F4 down;
    f32 sole = 0;
  };
  // Where they have to be now. ground is asked under each foot that comes down.
  V3x4 to(const Asked& a, f32 dt, FunctionRef<Ground(f32 x, f32 z)> ground);
  void forget() { held_ = F4::zero(), off_ = V3x4::zero(), new_ = true; }
  f32 lets = .10f; // seconds in which one that goes up finds back into the movement
  f32 most = .35f; // farther than this from where the movement wants it, it lets go by itself
  Vec3 normal[4];  // of the ground under each

 private:
  V3x4 stands_ = V3x4::zero(), off_ = V3x4::zero();
  F4 held_ = F4::zero();
  bool new_ = true;
};
} // namespace eq::anim
