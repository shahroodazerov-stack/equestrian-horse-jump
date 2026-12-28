// A figure of simple parts for the tests, and turns by chance.
#pragma once
#include "anim/skeleton.h"
#include "core/random.h"
#include "core/test.h"

namespace eq::anim::kit {
inline const JointOf joints[] = {
    {"Pelvis", -1, {{0, 1, 0}, {}, 1}},    {"Spine", 0, {{0, .2f, 0}, {}, 1}},    {"Chest", 1, {{0, .2f, 0}, {}, 1}},
    {"Neck", 2, {{0, .2f, 0}, {}, 1}},     {"Head", 3, {{0, .1f, 0}, {}, 1}},     {"ArmL", 2, {{0, .15f, -.2f}, {}, 1}},
    {"ForeL", 5, {{0, -.3f, 0}, {}, 1}},   {"HandL", 6, {{0, -.25f, 0}, {}, 1}},  {"ArmR", 2, {{0, .15f, .2f}, {}, 1}},
    {"ForeR", 8, {{0, -.3f, 0}, {}, 1}},   {"HandR", 9, {{0, -.25f, 0}, {}, 1}},  {"ThighL", 0, {{0, -.05f, -.1f}, {}, 1}},
    {"ShinL", 11, {{0, -.45f, 0}, {}, 1}}, {"FootL", 12, {{0, -.42f, 0}, {}, 1}}, {"ThighR", 0, {{0, -.05f, .1f}, {}, 1}},
    {"ShinR", 14, {{0, -.45f, 0}, {}, 1}}, {"FootR", 15, {{0, -.42f, 0}, {}, 1}}};
inline Quat turnBy(Random& r, f32 most) {
  return Quat::around(eq::normalize(Vec3(r.between(-1, 1), r.between(-1, 1), r.between(-1, 1)), {0, 1, 0}), r.between(-most, most));
}
// Everybody turned a little.
inline void any(Pose p, const Skeleton& s, Random& r, f32 most = .6f) {
  toRest(p, s);
  for (int i = 0; i < s.count; i++) {
    Transform t = p.get(i);
    t.q = turnBy(r, most) * t.q;
    p.set(i, t);
  }
}
inline f32 apart(const Skeleton& s, Pose a, Pose b) {
  ScratchScope scratch;
  Frame *x = scratch.make<Frame>(usize(s.count)).data, *y = scratch.make<Frame>(usize(s.count)).data;
  toFigure(s, a, x), toFigure(s, b, y);
  f32 most = 0;
  for (int i = 0; i < s.count; i++) most = max(most, max(distance(x[i].at, y[i].at), .1f * max(distance(x[i].x, y[i].x), distance(x[i].y, y[i].y))));
  return most;
}
struct Figure {
  Heap heap{MemTag::Anim, 1 << 20};
  Skeleton* s = Skeleton::make(heap, joints);
  Random r{7};
  ~Figure() { destroy(heap, s); }
};
} // namespace eq::anim::kit
