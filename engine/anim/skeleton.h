// A skeleton: which joint hangs on which, how each stands at rest, and which one is its mirror. And a pose of it.
//
// Joints come parents first. A pose keeps where each joint is as seen from its parent, four joints beside each other, so
// that whatever is done to a pose is done to four joints at a time.
#pragma once
#include "anim/keeper.h"
#include "anim/quat4.h"
#include "core/containers.h"

namespace eq::anim {
constexpr int kNoJoint = -1;
struct JointOf {
  const char* name;
  int parent; // before this one in the list, or kNoJoint
  Transform rest;
};
class Skeleton {
 public:
  // Null when a joint comes before its parent, or there are too many of them.
  static Skeleton* make(Allocator& from, Span<const JointOf> joints);
  static constexpr int kMost = 256;

  int count = 0, blocks = 0; // joints, and groups of four of them
  i16* parent = nullptr;
  i16* mirror = nullptr; // the same joint of the other side: Left and Right, or an L and an R at the end of the name
  u32* name = nullptr;
  Joint4* rest = nullptr;
  Frame* back = nullptr; // from the standing figure into each joint: what a skin is bound with
  int find(const char* name) const;
  // The joint and all that hang on it. to has count places.
  void below(int joint, f32* to, f32 weight = 1) const;

 private:
  Keeper keep_;

 public:
  explicit Skeleton(Allocator& from) : keep_(from) {}
};

// A pose does not own its memory: it lies in scratch while a picture is made, or in somebody's own block.
struct Pose {
  Joint4* joint = nullptr;
  int blocks = 0;
  Transform get(int i) const { return lane(joint[i >> 2], i & 3); }
  void set(int i, const Transform& t) { setLane(joint[i >> 2], i & 3, t); }
};
inline usize bytesOfPose(const Skeleton& s) { return sizeof(Joint4) * usize(s.blocks); }
Pose poseIn(Allocator& from, const Skeleton& s); // as it stands at rest
Pose poseIn(ScratchScope& from, const Skeleton& s);
void toRest(Pose p, const Skeleton& s);
void copy(Pose to, Pose from);

// From parent to parent up to the figure itself.
void toFigure(const Skeleton& s, Pose p, Frame* to);
// Only what hangs on `joint`, itself included, after somebody has turned it.
void toFigureBelow(const Skeleton& s, Pose p, int joint, Frame* to);
// The skin wants each joint seen from where it stood when it was bound.
void toSkin(const Skeleton& s, const Frame* figure, Frame* to);
// Left becomes right. The mirror is the plane across z of the figure.
void mirrored(const Skeleton& s, Pose from, Pose to);

// The same four figures at a time, for people in a stand: one Joint4 is one joint of four of them.
void toFigures(const Skeleton& s, const Joint4* joints, Frame4* to);
} // namespace eq::anim
