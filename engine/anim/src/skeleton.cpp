#include "anim/skeleton.h"
#include "core/hash.h"
#include "core/profile.h"
#include <cstring>

namespace eq::anim {
namespace {
u32 nameOf(const char* s) { return u32(hash64(s, std::strlen(s))); }
// LeftFoot and RightFoot, KneeL and KneeR, hip_L and hip_R. Empty when it has no side.
bool other(const char* name, char (&to)[64]) {
  const usize n = std::strlen(name);
  if (n + 2 > sizeof to) return false;
  const auto swapped = [&](const char* a, const char* b) {
    const char* at = std::strstr(name, a);
    if (!at) return false;
    const usize before = usize(at - name), la = std::strlen(a), lb = std::strlen(b);
    if (n - la + lb + 1 > sizeof to) return false;
    std::memcpy(to, name, before), std::memcpy(to + before, b, lb), std::memcpy(to + before + lb, at + la, n - before - la + 1);
    return true;
  };
  if (swapped("Left", "Right") || swapped("Right", "Left") || swapped("left", "right") || swapped("right", "left")) return true;
  if (n > 1 && (name[n - 1] == 'L' || name[n - 1] == 'R')) {
    std::memcpy(to, name, n + 1), to[n - 1] = name[n - 1] == 'L' ? 'R' : 'L';
    return true;
  }
  // Legs of a horse: LFFoot, RHUpper.
  if (n > 2 && (name[0] == 'L' || name[0] == 'R') && (name[1] == 'F' || name[1] == 'H')) {
    std::memcpy(to, name, n + 1), to[0] = name[0] == 'L' ? 'R' : 'L';
    return true;
  }
  return false;
}
} // namespace
Skeleton* Skeleton::make(Allocator& from, Span<const JointOf> joints) {
  const int n = int(joints.size());
  if (n < 1 || n > kMost) return nullptr;
  for (int i = 0; i < n; i++)
    if (joints[usize(i)].parent >= i || joints[usize(i)].parent < kNoJoint) return nullptr;
  Skeleton& s = *create<Skeleton>(from, from);
  s.count = n, s.blocks = (n + 3) >> 2;
  s.parent = s.keep_.make<i16>(usize(n)).data;
  s.mirror = s.keep_.make<i16>(usize(n)).data;
  s.name = s.keep_.make<u32>(usize(n)).data;
  s.back = s.keep_.make<Frame>(usize(n)).data;
  s.rest = s.keep_.make<Joint4>(usize(s.blocks)).data;
  for (int b = 0; b < s.blocks; b++) s.rest[b] = {V3x4::zero(), Q4::none(), F4(1.f)};
  for (int i = 0; i < n; i++) {
    const JointOf& j = joints[usize(i)];
    s.parent[i] = i16(j.parent), s.name[i] = nameOf(j.name);
    setLane(s.rest[i >> 2], i & 3, {j.rest.p, eq::normalize(j.rest.q), j.rest.scale});
  }
  for (int i = 0; i < n; i++) {
    char name[64];
    const int k = other(joints[usize(i)].name, name) ? s.find(name) : kNoJoint;
    s.mirror[i] = i16(k == kNoJoint ? i : k);
  }
  toFigure(s, {s.rest, s.blocks}, s.back);
  for (int i = 0; i < n; i++) s.back[i] = inverse(s.back[i]);
  return &s;
}
int Skeleton::find(const char* what) const {
  const u32 h = nameOf(what);
  for (int i = 0; i < count; i++)
    if (name[i] == h) return i;
  return kNoJoint;
}
void Skeleton::below(int joint, f32* to, f32 weight) const {
  for (int i = 0; i < count; i++) to[i] = i == joint || (parent[i] >= 0 && i > joint && to[parent[i]] != 0) ? weight : 0;
}
void toRest(Pose p, const Skeleton& s) { copy(p, {s.rest, s.blocks}); }
void copy(Pose to, Pose from) { std::memcpy(to.joint, from.joint, sizeof(Joint4) * usize(from.blocks)); }
Pose poseIn(Allocator& from, const Skeleton& s) {
  Pose p{from.make<Joint4>(usize(s.blocks)).data, s.blocks};
  toRest(p, s);
  return p;
}
Pose poseIn(ScratchScope& from, const Skeleton& s) {
  Pose p{from.make<Joint4>(usize(s.blocks)).data, s.blocks};
  toRest(p, s);
  return p;
}
void toFigure(const Skeleton& s, Pose p, Frame* to) {
  // The own matrices four at a time, and then down the tree.
  for (int b = 0; b < s.blocks; b++) {
    const Frame4 f = frameOf(p.joint[b]);
    for (int i = 4 * b, k = 0; k < 4 && i < s.count; k++, i++) {
      const Frame own = lane(f, k);
      const int up = s.parent[i];
      to[i] = up < 0 ? own : to[up] * own;
    }
  }
}
void toFigureBelow(const Skeleton& s, Pose p, int joint, Frame* to) {
  bool moved[Skeleton::kMost];
  for (int i = joint; i < s.count; i++) {
    const int up = s.parent[i];
    moved[i] = i == joint || (up >= joint && moved[up]);
    if (!moved[i]) continue;
    const Transform t = p.get(i);
    const Frame own = frameOf(t.q, t.p, t.scale);
    to[i] = up < 0 ? own : to[up] * own;
  }
}
void toSkin(const Skeleton& s, const Frame* figure, Frame* to) {
  for (int i = 0; i < s.count; i++) to[i] = figure[i] * s.back[i];
}
void mirrored(const Skeleton& s, Pose from, Pose to) {
  EQ_ASSERT(from.joint != to.joint, "a pose cannot be its own mirror");
  // Seen in the figure, so that it does not matter which way the axes of a joint lie: how far each joint stands from its rest,
  // turned over, is what the other one does.
  ScratchScope scratch;
  Frame *now = scratch.make<Frame>(usize(s.count)).data, *out = scratch.make<Frame>(usize(s.count)).data;
  toFigure(s, from, now);
  for (int i = 0; i < s.count; i++) {
    const int k = s.mirror[i];
    const Frame rest = inverse(s.back[i]);
    Frame by = now[k] * s.back[k]; // what became of the standing figure at the other joint
    by.x.z = -by.x.z, by.y.z = -by.y.z, by.z.x = -by.z.x, by.z.y = -by.z.y, by.at.z = -by.at.z;
    out[i] = by * rest;
  }
  for (int i = 0; i < s.count; i++) {
    const int up = s.parent[i];
    const Frame own = up < 0 ? out[i] : inverse(out[up]) * out[i];
    const f32 size = eq::length(own.x);
    Mat3 m{{own.x / size, own.y / size, own.z / size}};
    to.set(i, {own.at, toQuat(m), size});
  }
}
void toFigures(const Skeleton& s, const Joint4* joints, Frame4* to) {
  EQ_PROFILE("anim: figures");
  for (int i = 0; i < s.count; i++) {
    const Frame4 own = frameOf(joints[i]);
    const int up = s.parent[i];
    to[i] = up < 0 ? own : to[up] * own;
  }
}
} // namespace eq::anim
