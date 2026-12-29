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
// The joints lie where those of the drawn horse lie (docs/horse-rig.md, ahead is -z here), so that what is worked out here
// can be put on him as it is: no hoof slides and no leg is stretched.
constexpr Point kRoot{0, 1.22f, -.10f};
constexpr Bone kChestBone{kRoot, {0, 1.20f, -.29f}, {.29f, .36f, .66f}, .4418f};
constexpr Bone kPelvisBone{{0, 1.387f, .43f}, {0, 1.21f, .54f}, {.27f, .30f, .40f}, .238f};
constexpr Bone kNeckBone{{0, 1.46f, -.575f}, {0, 1.55f, -.72f}, {.10f, .20f, .26f}, .042f};
constexpr Bone kCrestBone{{0, 1.72f, -.83f}, {0, 1.81f, -.94f}, {.08f, .16f, .17f}, .018f};
constexpr Bone kHeadBone{{0, 1.969f, -1.08f}, {0, 1.78f, -1.25f}, {.10f, .27f, .15f}, .040f};
constexpr Bone kFore[kForeJoints] = {
    {{.13f, 1.545f, -.41f}, {.15f, 1.44f, -.50f}, {.03f, .10f, .08f}, .003f},
    {{.13f, 1.545f, -.41f}, {.16f, 1.36f, -.55f}, {.05f, .20f, .13f}, .0165f},
    {{.167f, 1.225f, -.69f}, {.175f, 1.11f, -.59f}, {.06f, .13f, .13f}, .0125f},
    {{.167f, .95f, -.49f}, {.167f, .79f, -.54f}, {.05f, .22f, .06f}, .0110f},
    {{.167f, .544f, -.62f}, {.167f, .40f, -.62f}, {.03f, .14f, .03f}, .0030f},
    {{.167f, .178f, -.62f}, {.167f, .12f, -.65f}, {.03f, .09f, .05f}, .0013f},
    {{.167f, .066f, -.68f}, {.167f, .04f, -.695f}, {.06f, .04f, .07f}, .0020f}};
constexpr Bone kHind[kHindJoints] = {
    {{.15f, 1.30f, .735f}, {.16f, 1.25f, .70f}, {.04f, .10f, .08f}, .004f},
    {{.15f, 1.30f, .735f}, {.17f, 1.14f, .64f}, {.09f, .22f, .17f}, .034f},
    {{.167f, .955f, .51f}, {.167f, .79f, .67f}, {.06f, .20f, .13f}, .0145f},
    {{.167f, .56f, .845f}, {.167f, .41f, .82f}, {.04f, .20f, .04f}, .0052f},
    {{.167f, .178f, .784f}, {.167f, .12f, .755f}, {.03f, .09f, .05f}, .0013f},
    {{.167f, .066f, .728f}, {.167f, .04f, .71f}, {.06f, .04f, .07f}, .0018f}};

// Balls under his hide, from the breast to the buttocks, and on what sticks out of a leg. With a side of nought: one in the
// middle, else one on each side. `leg` 0 is the trunk, neck and head, 1 the forelegs, 2 the hind legs.
struct Ball { Point at; f32 round; u8 leg, link; };
constexpr Ball kBalls[] = {
    {{0, 1.16f, -.70f}, .15f, 0, kChest}, {{0, 1.03f, -.36f}, .14f, 0, kChest}, {{0, 1.07f, .10f}, .17f, 0, kChest}, {{0, 1.57f, -.26f}, .06f, 0, kChest},
    {{0, 1.48f, .03f}, .09f, 0, kChest}, {{.13f, 1.21f, -.58f}, .13f, 0, kChest}, {{.15f, 1.23f, -.18f}, .15f, 0, kChest}, {{.17f, 1.22f, .16f}, .15f, 0, kChest},
    {{0, 1.52f, .54f}, .10f, 0, kPelvis}, {{.20f, 1.40f, .46f}, .07f, 0, kPelvis}, {{.13f, 1.27f, .84f}, .12f, 0, kPelvis},
    {{0, 1.62f, -.75f}, .12f, 0, kNeck}, {{0, 1.86f, -1.00f}, .10f, 0, kCrest}, {{0, 1.96f, -1.14f}, .08f, 0, kHead}, {{0, 1.57f, -1.38f}, .06f, 0, kHead},
    {{.175f, .95f, -.47f}, .07f, 1, kElbow}, {{.167f, .544f, -.63f}, .045f, 1, kKnee}, {{.185f, .955f, .50f}, .08f, 2, kStifle}, {{.167f, .56f, .87f}, .045f, 2, kHock},
    {{.167f, .178f, -.61f}, .04f, 1, kForeFetlock}, {{.167f, .178f, .79f}, .04f, 2, kHindFetlock}};
constexpr f32 rad(f32 degrees) { return degrees * kDegree; }
// To the side, blade, shoulder, elbow, knee, fetlock, coffin. A fetlock that sinks opens forwards,
// so more is deeper. The knee only folds back, the hock only forwards.
constexpr Range kForeRange[kForeJoints] = {
    {rad(-22), rad(22), 2200, 2200, 16, 5200, 160},
    {rad(-28), rad(28), 3800, 3400, 24, 7000, 210},
    {rad(-36), rad(42), 4200, 5200, 26, 6000, 150},
    {rad(-30), rad(78), 3400, 1700, 32, 4200, 90},
    {rad(-138), rad(3), 1600, 1500, 40, 2600, 38},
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
  for (const Ball& b : kBalls)
    for (u32 k = 0; k < (b.at.x > 0 ? 2u : 1u); k++) {
      const f32 side = k ? 1.f : -1.f;
      const Point from = b.leg == 1 ? kFore[b.link].joint : b.leg == 2 ? kHind[b.link].joint : b.link == kChest ? kRoot : b.link == kPelvis ? kPelvisBone.joint : b.link == kNeck ? kNeckBone.joint : b.link == kCrest ? kCrestBone.joint : kHeadBone.joint;
      const u32 leg = 2 * k + (b.leg == 1);
      a.spot[a.spots++] = {point(b.at, side) - point(from, side), b.round * size, u8(b.leg ? a.leg[leg].first + b.link : b.link)};
    }
  for (int k = 0; k < 2; k++) a.fetlock[k][0] = (k ? 150.f : 118.f) * strong, a.fetlock[k][1] = (k ? 1500.f : 1350.f) * strong, a.fetlock[k][2] = (k ? 2600.f : 2400.f) * strong;
  a.height = kRoot.y * size;
  a.saddle = Vec3{0, 1.625f - kRoot.y, -.04f - kRoot.z} * size;
  a.mouth = Vec3{0, -.457f, -.226f} * size;
  a.poll = Vec3{0, .09f, 0} * size;
  Work w{};
  const State s = standing(a);
  place(a.model, s, w);
  a.centre = w.centre - s.p;
  for (u32 i = 0; i < a.model.links; i++) a.bind[i] = w.p[i] + (point(kRoot, 0) - s.p);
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
