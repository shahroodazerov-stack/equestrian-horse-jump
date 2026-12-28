#include "horse/anatomy.h"

namespace eq::horse {
namespace {
// All of him as he stands, metres, the ground at nought. x is the distance from the middle.
struct Point { f32 x, y, z; };
struct Bone {
  Point joint;                 // where it begins
  Point middle;                // of its mass
  Vec3 half;                   // of the box or egg that is as heavy
  f32 share;                   // of the weight of the whole horse
};
constexpr Point kRoot{0, 1.20f, -.10f};
constexpr Bone kChestBone{kRoot, {0, 1.19f, -.26f}, {.29f, .36f, .62f}, .4418f};
constexpr Bone kPelvisBone{{0, 1.30f, .30f}, {0, 1.20f, .36f}, {.27f, .30f, .40f}, .238f};
constexpr Bone kNeckBone{{0, 1.22f, -.62f}, {0, 1.38f, -.80f}, {.10f, .20f, .26f}, .042f};
constexpr Bone kCrestBone{{0, 1.50f, -.98f}, {0, 1.62f, -1.08f}, {.08f, .16f, .17f}, .018f};
constexpr Bone kHeadBone{{0, 1.76f, -1.16f}, {0, 1.60f, -1.33f}, {.10f, .27f, .15f}, .040f};
constexpr Bone kFore[kForeJoints] = {
    {{.16f, 1.42f, -.42f}, {.17f, 1.34f, -.46f}, {.03f, .10f, .08f}, .003f},
    {{.16f, 1.42f, -.42f}, {.18f, 1.24f, -.54f}, {.05f, .20f, .13f}, .0165f},
    {{.18f, 1.09f, -.70f}, {.18f, 1.00f, -.59f}, {.06f, .13f, .13f}, .0125f},
    {{.17f, .93f, -.49f}, {.165f, .77f, -.50f}, {.05f, .22f, .06f}, .0110f},
    {{.15f, .50f, -.50f}, {.15f, .38f, -.50f}, {.03f, .14f, .03f}, .0030f},
    {{.15f, .245f, -.50f}, {.15f, .16f, -.55f}, {.03f, .09f, .05f}, .0013f},
    {{.15f, .075f, -.60f}, {.15f, .04f, -.63f}, {.06f, .04f, .07f}, .0020f}};
constexpr Bone kHind[kHindJoints] = {
    {{.15f, 1.27f, .52f}, {.16f, 1.22f, .48f}, {.04f, .10f, .08f}, .004f},
    {{.15f, 1.27f, .52f}, {.17f, 1.10f, .45f}, {.09f, .22f, .17f}, .034f},
    {{.17f, .96f, .27f}, {.16f, .80f, .43f}, {.06f, .20f, .13f}, .0145f},
    {{.14f, .60f, .60f}, {.14f, .44f, .60f}, {.04f, .20f, .04f}, .0052f},
    {{.14f, .245f, .60f}, {.14f, .16f, .56f}, {.03f, .09f, .05f}, .0013f},
    {{.14f, .075f, .52f}, {.14f, .04f, .49f}, {.06f, .04f, .07f}, .0018f}};

constexpr f32 rad(f32 degrees) { return degrees * kDegree; }
// To the side, blade, shoulder, elbow, knee, fetlock, coffin. A fetlock that sinks opens forwards,
// so more is deeper. The knee only folds back, the hock only forwards.
constexpr Range kForeRange[kForeJoints] = {
    {rad(-22), rad(22), 2200, 2200, 16, 5200, 160},
    {rad(-28), rad(28), 3800, 3400, 24, 7000, 210},
    {rad(-36), rad(42), 4200, 5200, 26, 6000, 150},
    {rad(-30), rad(78), 3400, 1700, 32, 4200, 90},
    {rad(-112), rad(3), 1600, 1500, 40, 2600, 38},
    {rad(-85), rad(58), 420, 160, 34, 420, 9},
    {rad(-55), rad(48), 420, 160, 34, 300, 5}};
constexpr Range kHindRange[kHindJoints] = {
    {rad(-24), rad(24), 2200, 2200, 16, 6200, 200},
    {rad(-36), rad(52), 6200, 4200, 26, 9000, 300},
    {rad(-76), rad(32), 2600, 5200, 28, 7000, 170},
    {rad(-32), rad(80), 4200, 1100, 32, 5200, 95},
    {rad(-85), rad(56), 420, 160, 34, 420, 9},
    {rad(-55), rad(48), 420, 160, 34, 300, 5}};
constexpr Range kBack{rad(-16), rad(16), 5200, 5200, 6, 20000, 900}, kBackSide{rad(-14), rad(14), 3800, 3800, 6, 14000, 600};
constexpr Range kNeckUp{rad(-62), rad(38), 1100, 2100, 7, 3600, 260}, kNeckSide{rad(-42), rad(42), 900, 900, 7, 2600, 190}, kNeckRound{rad(-35), rad(35), 450, 450, 7, 1500, 90};
constexpr Range kCrestUp{rad(-50), rad(40), 450, 800, 9, 1500, 80}, kPoll{rad(-62), rad(42), 260, 340, 10, 700, 28};
}  // namespace

void build(Anatomy& a, f32 size, f32 mass) {
  a = {};
  // Strength grows with the cut through a muscle, and its lever with the length: together as the weight does.
  const f32 strong = mass / 590, turn = strong;
  const auto point = [size](const Point& p, f32 side) { return Vec3{p.x * side, p.y, p.z} * size; };
  const auto add = [&](const Bone& b, i32 parent, Vec3 parentAt, f32 side, Joint kind, Vec3 axis, bool egg) {
    Link l;
    l.parent = i8(parent), l.joint = kind, l.axis = axis;
    const Vec3 at = point(b.joint, side);
    l.at = parent < 0 ? Vec3{} : at - parentAt;
    l.mass = b.share * mass, l.middle = point(b.middle, side) - at;
    l.inertia = egg ? ellipsoid(l.mass, b.half * size) : rod(l.mass, b.half * size);
    return a.model.add(l);
  };
  const auto range = [&](u32 dof, Range r) {
    r.back *= strong, r.forth *= strong, r.stiff *= turn, r.damp *= turn;
    a.range[dof] = r;
  };
  add(kChestBone, -1, {}, 0, Joint::Free, {}, true);
  add(kPelvisBone, kChest, point(kRoot, 0), 0, Joint::Ball, {}, true);
  add(kNeckBone, kChest, point(kRoot, 0), 0, Joint::Ball, {}, true);
  add(kCrestBone, kNeck, point(kNeckBone.joint, 0), 0, Joint::Hinge, {1, 0, 0}, true);
  add(kHeadBone, kCrest, point(kCrestBone.joint, 0), 0, Joint::Hinge, {1, 0, 0}, true);
  range(6, kBack), range(7, kBackSide), range(8, kBackSide);
  range(9, kNeckUp), range(10, kNeckSide), range(11, kNeckRound);
  range(12, kCrestUp), range(13, kPoll);
  for (u32 leg = 0; leg < kLegs; leg++) {
    const bool fore = isFore(leg);
    const f32 side = sideOf(leg);
    const Bone* bones = fore ? kFore : kHind;
    const Range* ranges = fore ? kForeRange : kHindRange;
    Limb& l = a.leg[leg];
    l.count = u8(fore ? u32(kForeJoints) : u32(kHindJoints));
    l.first = u8(a.model.links), l.dof = u8(a.model.dofs);
    l.root = point(bones[0].joint, side) - point(kRoot, 0);
    l.stands = bones[0].joint.y * size;
    i32 up = fore ? kChest : kPelvis;
    Vec3 at = point(fore ? kRoot : kPelvisBone.joint, 0);
    for (u32 k = 0; k < l.count; k++) {
      range(a.model.dofs, ranges[k]);
      up = i32(add(bones[k], up, at, side, Joint::Hinge, k ? Vec3{1, 0, 0} : Vec3{0, 0, 1}, false));
      at = point(bones[k].joint, side);
      // The muscle that is bound to a joint turns with it.
      a.model.armature[a.model.dofs - 1] = (k < 3 ? .5f : k < 5 ? .06f : .012f) * strong * size * size;
    }
    const f32 coffin = bones[l.count - 1].joint.y;
    l.toe = Vec3{0, -coffin, -.085f} * size, l.heel = Vec3{0, -coffin, .045f} * size;
  }
  for (int k = 0; k < 2; k++) a.fetlock[k][0] = (k ? 150.f : 118.f) * strong, a.fetlock[k][1] = (k ? 1500.f : 1350.f) * strong, a.fetlock[k][2] = (k ? 2600.f : 2400.f) * strong;
  a.height = kRoot.y * size;
  a.saddle = Vec3{0, 1.60f - kRoot.y, -.17f - kRoot.z} * size;
  a.mouth = Vec3{0, -.44f, -.33f} * size;
  a.poll = Vec3{0, .05f, .02f} * size;
  Work w{};
  const State s = standing(a);
  place(a.model, s, w);
  a.centre = w.centre - s.p;
  Sym3 all{};
  for (u32 i = 0; i < a.model.links; i++) all = all + turned(w.q[i], a.model.link[i].inertia) + pointMass(a.model.link[i].mass, w.middle[i] - w.centre);
  a.inertia[0] = all.xx, a.inertia[1] = all.yy, a.inertia[2] = all.zz;
}

const Anatomy& warmblood() {
  static const Anatomy a = [] {
    Anatomy x;
    build(x);
    return x;
  }();
  return a;
}
State standing(const Anatomy& a) {
  State s;
  s.p = {0, a.height, 0};
  return s;
}
}  // namespace eq::horse
