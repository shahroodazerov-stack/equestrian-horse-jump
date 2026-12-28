#include "horse/rider.h"

#include "riding.h"
#include "spread.h"

namespace eq::horse {
namespace {
struct Bone { i8 parent; Joint joint; Vec3 at, middle, half; f32 kg; };
// Standing, for a height of 1.72 m, the right side. x the other way for the left.
constexpr Vec3 kHipAt{.085f, .905f, 0}, kKneeAt{.085f, .490f, 0}, kAnkleAt{.085f, .065f, .02f};
constexpr Vec3 kLumbar{0, 1.02f, .02f}, kNeckAt{0, 1.45f, .02f}, kShoulderAt{.175f, 1.39f, .01f}, kElbowAt{.19f, 1.11f, .02f};
constexpr Vec3 kRootAt{0, .905f, 0};
constexpr Bone kBones[kRiderParts] = {
    {-1, Joint::Free, kRootAt, {0, .96f, .01f}, {.16f, .11f, .11f}, 14.f},
    {kHips, Joint::Ball, kLumbar, {0, 1.23f, .01f}, {.17f, .23f, .11f}, 23.f},
    {kTrunk, Joint::Ball, kNeckAt, {0, 1.59f, -.01f}, {.08f, .13f, .10f}, 6.2f},
    {kTrunk, Joint::Ball, kShoulderAt, {.18f, 1.25f, .015f}, {.045f, .14f, .045f}, 2.2f}, {kTrunk, Joint::Ball, kShoulderAt, {.18f, 1.25f, .015f}, {.045f, .14f, .045f}, 2.2f},
    {kLeftArm, Joint::Hinge, kElbowAt, {.19f, .94f, .01f}, {.035f, .17f, .035f}, 1.9f}, {kRightArm, Joint::Hinge, kElbowAt, {.19f, .94f, .01f}, {.035f, .17f, .035f}, 1.9f},
    {kHips, Joint::Ball, kHipAt, {.09f, .73f, 0}, {.075f, .21f, .075f}, 9.6f}, {kHips, Joint::Ball, kHipAt, {.09f, .73f, 0}, {.075f, .21f, .075f}, 9.6f},
    {kLeftThigh, Joint::Hinge, kKneeAt, {.085f, .30f, .015f}, {.05f, .21f, .05f}, 3.5f}, {kRightThigh, Joint::Hinge, kKneeAt, {.085f, .30f, .015f}, {.05f, .21f, .05f}, 3.5f},
    {kLeftShank, Joint::Hinge, kAnkleAt, {.085f, .03f, -.04f}, {.04f, .035f, .13f}, 1.1f}, {kRightShank, Joint::Hinge, kAnkleAt, {.085f, .03f, -.04f}, {.04f, .035f, .13f}, 1.1f}};
constexpr f32 rad(f32 degrees) { return degrees * kDegree; }
constexpr Range kSpine{rad(-40), rad(75), 260, 220, 9, 900, 55}, kSpineSide{rad(-30), rad(30), 180, 180, 8, 800, 45}, kNape{rad(-50), rad(50), 45, 45, 12, 60, 4},
    kArm{rad(-60), rad(150), 80, 80, 16, 60, 5}, kElbowJoint{rad(0), rad(145), 60, 70, 18, 60, 4}, kThigh{rad(-20), rad(125), 260, 220, 14, 420, 26}, kThighSide{rad(-45), rad(45), 160, 160, 12, 420, 26},
    kKneeJoint{rad(-140), rad(0), 130, 240, 16, 320, 18}, kAnkle{rad(-45), rad(30), 150, 60, 14, 160, 8};

constexpr f32 kRubber = .55f, kGrips = .75f, kPalm = .8f;  // friction: breeches on leather, knee on the flap, a hand in the mane
constexpr f32 kReinStiff = 900, kReinDamp = 14;  // leather and the fingers around it
constexpr f32 kSteep = .5f, kRoll = .34f;  // the flaps under his knees stand steeper than the horse is round, and end in a roll so far ahead of the seat (m)
constexpr f32 kReach = .45f, kTorn = 320, kHair = 6000, kHairDamp = 160;  // m to the mane, and N, N/m, N s/m of a fist in it
constexpr f32 kFingers = 110;                    // N at which a rein slips through them
// The barrel under the saddle, from the root of the horse's trunk: an egg along his spine.
constexpr f32 kWide = .275f, kDeep = .40f, kBelly = -.02f;

EQ_INLINE Vec3 mirror(Vec3 p, bool left) { return left ? Vec3{-p.x, p.y, p.z} : p; }
EQ_INLINE Vec3 atMost(Vec3 v, f32 most) { const f32 l = length(v); return l > most ? v * (most / l) : v; }
EQ_INLINE f32 strength(f32 v, f32 fast) {
  const f32 u = v / fast;
  if (u <= 0) return 1.5f - .5f * (1 + u) / (1 - 7 * u);
  return u >= 1 ? 0.f : (1 - u) / (1 + 4 * u);
}
// The turn that brings the x, y axes to these. Both of length one and square to each other.
Quat axes(Vec3 x, Vec3 y) {
  const Vec3 z = cross(x, y);
  // By way of the largest of the four, so that nothing small is divided by.
  const f32 t = x.x + y.y + z.z;
  Quat q;
  if (t > 0) { const f32 s = sqrt(t + 1) * 2; q = {(y.z - z.y) / s, (z.x - x.z) / s, (x.y - y.x) / s, .25f * s}; }
  else if (x.x > y.y && x.x > z.z) { const f32 s = sqrt(1 + x.x - y.y - z.z) * 2; q = {.25f * s, (y.x + x.y) / s, (z.x + x.z) / s, (y.z - z.y) / s}; }
  else if (y.y > z.z) { const f32 s = sqrt(1 + y.y - x.x - z.z) * 2; q = {(y.x + x.y) / s, .25f * s, (z.y + y.z) / s, (z.x - x.z) / s}; }
  else { const f32 s = sqrt(1 + z.z - x.x - y.y) * 2; q = {(z.x + x.z) / s, (z.y + y.z) / s, .25f * s, (x.y - y.x) / s}; }
  return normalize(q);
}
struct Bend { Quat upper; f32 angle = 0; };
// Two bones from `from` to `to`. The middle joint goes to the side of `pole`. `folds` is the sign of its angle.
Bend bend(Vec3 from, Vec3 to, f32 upper, f32 lower, Vec3 pole, f32 folds) {
  const Vec3 way = to - from;
  const f32 far = clamp(length(way), abs(upper - lower) + .02f, upper + lower - .004f);
  const Vec3 on = normalize(way, {0, -1, 0}), out = normalize(pole - on * dot(pole, on), {0, 0, -1});
  const f32 c = clamp((upper * upper + far * far - lower * lower) / (2 * upper * far), -1.f, 1.f), s = sqrt(max(1 - c * c, 0.f));
  const Vec3 a = on * c + out * s, b = normalize(on * far - a * upper, on);
  const Vec3 x = normalize(folds > 0 ? cross(a, b) : cross(b, a), {1, 0, 0});
  return {axes(x, -a), folds * acos(clamp(dot(a, b), -1.f, 1.f))};
}
// How far a point is off the barrel (x), and which way is out (y, z: across and up). In the frame of the trunk.
Vec3 flap(Vec3 c) {
  const f32 x = c.x / kWide, y = (c.y - kBelly) / kDeep, n = sqrt(max(x * x + y * y, 1e-4f));
  const Vec3 out = normalize(Vec3{x / kWide, y / kDeep, 0}, {c.x < 0 ? -1.f : 1.f, 0, 0});
  return {(n - 1) * kWide, out.x, out.y};
}
struct Saddle { Vec3 seat, bar[2], withers[2], crest[2]; };
Saddle saddleOf(const Anatomy& h) {
  const Vec3 s = h.saddle;
  return {s, {s + Vec3{-.24f, -.12f, -.13f}, s + Vec3{.24f, -.12f, -.13f}}, {s + Vec3{-.07f, .06f, -.36f}, s + Vec3{.07f, .06f, -.36f}}, {s + Vec3{-.04f, .14f, -.46f}, s + Vec3{.04f, .14f, -.46f}}};
}
EQ_INLINE bool overWithers(Vec3 from) { return abs(from.x) < .12f && abs(from.z) < .20f && from.y < .03f && from.y > -.10f; }
}  // namespace

void build(RiderAnatomy& a, f32 height, f32 mass) {
  a = {};
  const f32 size = height / 1.72f;
  f32 all = 0;
  for (const Bone& p : kBones) all += p.kg;
  for (u32 i = 0; i < kRiderParts; i++) {
    const Bone& p = kBones[i];
    const bool left = i >= kLeftArm && (i & 1);
    Link l;
    l.parent = p.parent, l.joint = p.joint;
    const Vec3 at = mirror(p.at, left);
    l.at = p.parent < 0 ? Vec3{} : (at - mirror(kBones[p.parent].at, left)) * size;
    l.mass = p.kg / all * mass, l.middle = (mirror(p.middle, left) - at) * size;
    l.inertia = i <= kSkull ? ellipsoid(l.mass, p.half * size) : rod(l.mass, p.half * size);
    a.model.add(l);
  }
  const auto set = [&](u32 link, const Range& x, const Range& y, const Range& z) { const u32 d = a.model.link[link].dof; a.range[d] = x, a.range[d + 1] = y, a.range[d + 2] = z; };
  const auto one = [&](u32 link, const Range& x) { a.range[a.model.link[link].dof] = x; };
  set(kTrunk, kSpine, kSpineSide, kSpineSide), set(kSkull, kNape, kNape, kNape);
  for (u32 s = 0; s < 2; s++) {
    set(kLeftArm + s, kArm, kArm, kArm), one(kLeftHand + s, kElbowJoint);
    set(kLeftThigh + s, kThigh, kThighSide, kThighSide), one(kLeftShank + s, kKneeJoint), one(kLeftFoot + s, kAnkle);
    const bool left = s == 0;
    a.bone[s] = mirror(Vec3{.060f, -.085f, .035f}, left) * size;
    a.ball[s] = mirror(Vec3{0, -.055f, -.11f}, left) * size;
    a.knee[s] = mirror(Vec3{-.055f, .02f, 0}, left) * size;
    a.calf[s] = mirror(Vec3{-.048f, -.215f, .035f}, left) * size;
    a.palm[s] = mirror(Vec3{0, -.31f, -.01f}, left) * size;
  }
  for (u32 d = 6; d < a.model.dofs; d++) a.model.armature[d] = .015f;
  a.thigh = length(kKneeAt - kHipAt) * size, a.shank = length(kAnkleAt - kKneeAt) * size;
  a.arm = length(kElbowAt - kShoulderAt) * size, a.fore = .31f * size;
  a.hips = kRootAt.y * size, a.ankle = kAnkleAt.y * size;
}
const RiderAnatomy& usualRider() {
  static const RiderAnatomy a = [] {
    RiderAnatomy x;
    build(x);
    return x;
  }();
  return a;
}

// How he wants to be, seen from how the horse is.
struct Posture { Vec3 hips; Quat turn, trunk, head; Vec3 foot[2], hand[2]; };
// How far the horse's nose is on its way down, in radians, beyond what every stride does.
static f32 divesOf(const Work& on) {
  const Vec3 ahead = rotate(on.q[kChest], {0, 0, -1});
  const f32 falls = -dot(on.moves[kChest].w, normalize(cross(ahead, {0, 1, 0}), {1, 0, 0}));
  return clamp(asin(clamp(-ahead.y, -1.f, 1.f)) + .08f * falls - .14f, 0.f, .7f);
}
static Posture postureOf(const Rider& r, const RiderAnatomy& a, const Anatomy& horse, const Work& on, const Seat& seat) {
  const Sitting& hold = a.hold;
  Posture p;
  const Quat q = on.q[kChest];
  const Saddle s = saddleOf(horse);
  const Vec3 ahead = rotate(q, {0, 0, -1});
  const Vec3 level = normalize(Vec3{ahead.x, 0, ahead.z}, {0, 0, -1}), right = cross(level, {0, 1, 0});
  const f32 nose = asin(clamp(ahead.y, -1.f, 1.f));
  // Upright by himself, and not as the horse lies. Only the hips go with the saddle, as far as he sits.
  const Quat faces = axes(right, {0, 1, 0});
  const f32 sits = 1 - seat.rises;
  const auto leans = [&](f32 forward) { return faces * Quat::around({1, 0, 0}, -forward); };
  // What goes down in front comes up again, and throws whoever has gone down with it.
  const f32 dives = divesOf(on), lean = seat.lean - hold.stays * dives;
  p.turn = leans(lean * (.45f + .35f * seat.rises) - .35f * sits * nose);
  p.trunk = leans(lean), p.head = leans(.3f * seat.lean);
  // Into the saddle, or over his feet.
  const Vec3 low = pointOn(on, kChest, s.seat) + Vec3{0, hold.deep + .01f * seat.rises, 0};
  p.hips = low + Vec3{0, .09f * seat.rises, 0} + level * (hold.at - seat.back) + right * seat.aside;
  for (u32 k = 0; k < 2; k++) {
    const Vec3 bar = pointOn(on, kChest, s.bar[k]), hangs = normalize(rotate(q, {k ? .16f : -.16f, -1, -hold.heel}) * .7f + Vec3{0, -.3f, 0});
    p.foot[k] = bar + normalize(hangs + ahead * (hold.braces * dives + hold.landBraces * r.lands)) * r.bars;
    // The hand carries the rein: on the line from his elbow to the mouth.
    const Vec3 mouth = pointOn(on, kHead, horse.mouth) + rotate(on.q[kHead], {k ? .06f : -.06f, 0, 0});
    const Vec3 elbow = p.hips + rotate(p.trunk, Vec3{k ? .20f : -.20f, .30f, -.10f});
    const Vec3 line = normalize(elbow - mouth, -level);
    p.hand[k] = mouth + line * (r.rein[k] + seat.pull[k] / kReinStiff) + level * seat.gives[k];
    if (r.props > 0) p.hand[k] = lerp(p.hand[k], pointOn(on, kChest, s.withers[k] - Vec3{0, .02f, 0}), r.props);
  }
  return p;
}
// The joints that come to it.
static void jointsOf(const RiderAnatomy& a, const Posture& p, Vec3 hips, Quat turn, const Work& on, f32* angle, Quat* pose) {
  const Model& m = a.model;
  pose[kTrunk] = conjugate(turn) * p.trunk, pose[kSkull] = conjugate(p.trunk) * p.head;
  const Quat q = on.q[kChest];
  const Vec3 ahead = rotate(q, {0, 0, -1}), side = rotate(q, {1, 0, 0});
  const Vec3 chest = hips + rotate(turn, m.link[kTrunk].at);
  for (u32 k = 0; k < 2; k++) {
    const f32 out = k ? 1.f : -1.f;
    const Vec3 hip = hips + rotate(turn, m.link[kLeftThigh + k].at);
    Vec3 foot = p.foot[k];
    // The foot lies in the stirrup, heel a little down. The ankle is behind and above it.
    const Vec3 level = normalize(Vec3{ahead.x, 0, ahead.z}, {0, 0, -1});
    const Quat sole = axes(cross(level, {0, 1, 0}), {0, 1, 0}) * Quat::around({1, 0, 0}, .16f);
    // Knees on the flap: as far out as the horse is wide there. And the calf beside him, with the foot out as far as that needs.
    Bend leg;
    f32 low = -.6f, high = 1.4f;
    for (u32 n = 0; n < 9; n++) {
      if (n == 4 || n == 7) {
        const Vec3 skin = hip - rotate(leg.upper, {0, a.thigh, 0}) + rotate(leg.upper * Quat::around({1, 0, 0}, leg.angle), a.calf[k]);
        foot += side * (out * clamp(-1.4f * (flap(rotateBack(q, skin - on.p[kChest])).x + .004f), -.04f, .12f));
        const f32 room = n == 4 ? .25f : .1f;
        low = max(-.6f, low - room), high = min(1.4f, high + room);
      }
      const Vec3 ankle = foot - rotate(sole, a.ball[k]);
      const f32 mid = .5f * (low + high);
      leg = bend(hip, ankle, a.thigh, a.shank, ahead + side * (out * mid), -1);
      const Vec3 joint = hip - rotate(leg.upper, {0, a.thigh, 0}), in = joint + rotate(leg.upper * Quat::around({1, 0, 0}, leg.angle), a.knee[k]);
      if (flap(rotateBack(q, in - on.p[kChest])).x < -.004f) low = mid;
      else high = mid;
    }
    pose[kLeftThigh + k] = conjugate(turn) * leg.upper;
    angle[m.link[kLeftShank + k].dof] = leg.angle;
    const Quat shank = leg.upper * Quat::around({1, 0, 0}, leg.angle);
    angle[m.link[kLeftFoot + k].dof] = clamp(toRotation(conjugate(shank) * sole).x, a.range[m.link[kLeftFoot + k].dof].least, a.range[m.link[kLeftFoot + k].dof].most);
    const Vec3 shoulder = chest + rotate(p.trunk, m.link[kLeftArm + k].at);
    const Bend arm = bend(shoulder, p.hand[k], a.arm, a.fore, Vec3{0, -1, 0} - ahead * .5f + side * (out * .25f), 1);
    pose[kLeftArm + k] = conjugate(p.trunk) * arm.upper;
    angle[m.link[kLeftHand + k].dof] = arm.angle;
  }
}

void mount(Rider& r, const RiderAnatomy& a, const Anatomy& horse, const State& of, const Seat& seat) {
  Work on;
  place(horse.model, of, on);
  r = {};
  r.on = true, r.bars = .42f * a.thigh / .415f;
  for (u32 k = 0; k < 2; k++) {
    // So long that the hands are over the withers while the elbow is bent.
    const Vec3 mouth = pointOn(on, kHead, horse.mouth), withers = pointOn(on, kChest, horse.saddle + Vec3{k ? .07f : -.07f, .10f, -.38f});
    r.rein[k] = r.took[k] = distance(mouth, withers);
  }
  const Posture p = postureOf(r, a, horse, on, seat);
  r.state.p = p.hips, r.state.q = p.turn;
  jointsOf(a, p, p.hips, p.turn, on, r.state.angle, r.state.turn);
  // He goes along with him, but he does not nod as he does.
  const Vec3 v = speedAt(on, kChest, p.hips);
  const Vec3 w{0, on.moves[kChest].w.y, 0};
  for (u32 i = 0; i < 3; i++) r.state.speed[i] = v[int(i)], r.state.speed[3 + i] = w[int(i)];
  for (u32 d = 6; d < a.model.dofs; d++) r.want[d] = r.state.angle[d];
  for (u32 i = 0; i < a.model.links; i++) r.pose[i] = r.state.turn[i];
}

void pieces(const Rider& r, const RiderAnatomy& a, Piece out[kPieces]) {
  Work w;
  place(a.model, r.state, w);
  constexpr u8 from[kPieces] = {kHips, kTrunk, kSkull, kLeftArm, kLeftHand, kRightArm, kRightHand, kLeftThigh, kLeftShank, kRightThigh, kRightShank, kLeftHand, kRightHand, kLeftFoot, kRightFoot};
  const Quat turned = Quat::around({0, 1, 0}, .5f * kPi);  // his x is ahead, ours is to the right
  for (u32 i = 0; i < kPieces; i++) {
    const u32 l = from[i];
    // The forearm carries its hand here. Theirs are two.
    const f32 wrist = i == 11 || i == 12 ? a.fore * .80f + .085f : a.fore * .40f;
    out[i].at = l == kLeftHand || l == kRightHand ? pointOn(w, l, {0, -wrist, 0}) : w.middle[l];
    out[i].turn = w.q[l] * turned, out[i].goes = speedAt(w, l, out[i].at), out[i].spins = w.moves[l].w;
  }
}

void ready(Astride& w, Rider& r, const RiderAnatomy& a, const Anatomy& horse, const State& h, const Work& on, const Seat& given, bool leaps, bool lands, f32 dt) {
  const Model& m = a.model;
  const Sitting& hold = a.hold;
  State& s = r.state;
  r.folds = settle(r.folds, leaps ? 1.f : 0.f, .09f, dt);
  r.lands = settle(r.lands, lands ? 1.f : 0.f, .07f, dt);
  Seat seat = given;
  seat.rises = lerp(seat.rises, 1.f, r.folds), seat.lean += hold.foldLeans * r.folds, seat.back += hold.foldBack * r.folds;
  seat.rises = lerp(seat.rises, clamp(seat.rises + hold.landRises, 0.f, 1.f), r.lands), seat.lean -= hold.landLeans * r.lands, seat.back += hold.landBack * r.lands;
  for (f32& by : seat.gives) by += hold.foldGives * r.folds;
  for (Spatial& p : w.work.pushed) p = {};
  place(m, s, w.work);
  w.took = w.tookHead = {}, w.n = 0;
  const f32 weight = m.mass * kGravity;
  const Saddle sad = saddleOf(horse);
  // He is off when his seat is no longer over the horse. Then nothing holds him but what still catches.
  const Vec3 own = rotateBack(on.q[kChest], s.p - pointOn(on, kChest, sad.seat));
  if (r.on && (abs(own.x) > .30f || own.y < -.12f || own.y > .75f || abs(own.z) > .55f)) r.on = false, r.holds[0] = r.holds[1] = false;

  f32 want[kMaxDofs] = {}, accel[kMaxDofs] = {};
  Quat pose[kMaxLinks];
  // Tipping forward, or about to: hands on the withers. Nothing else can hold him then, for his seat and his feet are behind him.
  if (r.on) {
    const Vec3 on_ = rotate(on.q[kChest], {0, 0, -1}), level = normalize(Vec3{on_.x, 0, on_.z}, {0, 0, -1}), side = cross(level, {0, 1, 0}), tall = rotate(w.work.q[kTrunk], {0, 1, 0});
    const f32 tips = asin(clamp(dot(tall, level), -1.f, 1.f)) - seat.lean - .25f * dot(w.work.moves[kTrunk].w - on.moves[kChest].w, side);
    const f32 to = smoothstep(.10f, .40f, max(tips, max(2 * (-own.z - .04f), hold.fears * divesOf(on))));
    r.props = settle(r.props, to, to > r.props ? .05f : .25f, dt);
    // Left behind, or about to be: he takes hold of the mane, and pulls no more than it takes to stay over his feet.
    const f32 slips = dot(speedAt(on, kChest, s.p) - Vec3{s.speed[0], s.speed[1], s.speed[2]}, level);
    r.pulls = clamp(hold.maneFirm * (own.z - hold.minds) + hold.maneStop * slips, 0.f, kTorn);
    for (u32 k = 0; k < 2; k++) {
      const f32 far = distance(pointOn(w.work, kLeftHand + k, a.palm[k]), pointOn(on, kChest, sad.crest[k]));
      if (r.mane[k] == 0 && r.pulls > 60 && far < kReach) r.mane[k] = far;
      else if (r.mane[k] > 0 && (r.pulls <= 0 || far > r.mane[k] + .2f)) r.mane[k] = 0;
    }
  } else r.props = 0, r.mane[0] = r.mane[1] = 0;
  Posture p = postureOf(r, a, horse, on, seat);
  if (r.on) {
    // Standing in the stirrups he has his middle over his feet: the more he leans, the farther back his hips.
    const Vec3 ahead = rotate(on.q[kChest], {0, 0, -1}), level = normalize(Vec3{ahead.x, 0, ahead.z}, {0, 0, -1});
    const f32 over = dot((p.foot[0] + p.foot[1]) * .5f - (w.work.centre - s.p) - p.hips, level);
    p.hips += level * (seat.rises * clamp(over + hold.over, -.25f, .20f));
  }
  // Seen from between where his hips are and where they belong: so his legs bring them back.
  if (r.on) jointsOf(a, p, lerp(s.p, p.hips, hold.firm), nlerp(s.q, p.turn, hold.firm), on, want, pose);
  else for (u32 i = 0; i < m.links; i++) pose[i] = r.pose[i], want[m.link[i].dof] = r.want[m.link[i].dof];
  // As fast as it goes from tick to tick, so that he does not lag behind it.
  for (u32 i = 1; i < m.links; i++) {
    const u32 d = m.link[i].dof;
    if (m.link[i].joint == Joint::Ball) {
      const Vec3 by = toRotation(pose[i] * conjugate(r.pose[i])) / dt;
      for (u32 k = 0; k < 3; k++) r.goes[d + k] = lerp(r.goes[d + k], clamp(by[int(k)], -14.f, 14.f), .5f);
      r.pose[i] = pose[i];
    } else r.goes[d] = lerp(r.goes[d], clamp((want[d] - r.want[d]) / dt, -16.f, 16.f), .5f), r.want[d] = want[d];
  }
  if (r.on && r.tone > .2f) {
    // Where his hips go. He gives way in hip, knee and ankle, so that he goes smoother than the horse.
    const Vec3 under = speedAt(on, kChest, s.p), is{s.speed[0], s.speed[1], s.speed[2]}, spin{s.speed[3], s.speed[4], s.speed[5]};
    const f32 sits = 1 - seat.rises;
    Vec3 goes;
    for (u32 i = 0; i < m.links; i++) goes += speedAt(w.work, i, w.work.middle[i]) * (m.link[i].mass / m.mass);
    const Vec3 off = p.hips - s.p, c = w.work.centre - s.p, late = under - goes;
    const Vec3 lift{hold.goFirm * off.x + hold.goStop * late.x, (hold.upFirm + hold.upSits * sits) * off.y + (hold.upStop + hold.upStopSits * sits) * late.y, hold.goFirm * off.z + hold.goStop * late.z};
    const Vec3 turns = hold.turnFirm * toRotation(p.turn * conjugate(s.q)) + hold.turnStop * (Vec3{0, on.moves[kChest].w.y, 0} - spin);
    const Vec3 turning = atMost(turns, 60.f), moving = atMost(lift, 14.f) - cross(turning, c);
    for (u32 i = 0; i < 3; i++) accel[i] = moving[int(i)], accel[3 + i] = turning[int(i)];
    // What holds him: seat bones, knees, stirrups.
    Bearer b[kHolds];
    const Vec3 up = rotate(on.q[kChest], {0, 1, 0}), side = rotate(on.q[kChest], {1, 0, 0});
    for (u32 k = 0; k < 2; k++) {
      const f32 out = k ? 1.f : -1.f;
      const Vec3 bone = pointOn(w.work, kHips, a.bone[k]), knee = pointOn(w.work, kLeftShank + k, a.knee[k]), ball = pointOn(w.work, kLeftFoot + k, a.ball[k]), calf = pointOn(w.work, kLeftShank + k, a.calf[k]);
      const bool sat = bone.y - pointOn(on, kChest, sad.seat).y < .05f;
      b[k].arm = bone - s.p, b[k].normal = up, b[k].grip = kRubber, b[k].most = 6 * weight, b[k].asks = Vec3{0, (.5f - hold.share) * weight * sits, 0}, b[k].ready = sat ? hold.seat + sits : 0.f;
      // Knee and calf hold by being pressed on: the more he stands, the more he needs them.
      for (u32 j = 2; j < 8; j += 4)
        b[j + k].arm = (j == 2 ? knee : calf) - s.p, b[j + k].normal = side * out, b[j + k].grip = kGrips, b[j + k].most = 420, b[j + k].asks = side * (out * seat.squeeze[k] * (1 + hold.grips * seat.rises)), b[j + k].ready = flap(rotateBack(on.q[kChest], s.p + b[j + k].arm - on.p[kChest])).x < .012f ? hold.knees : 0.f;
      const Vec3 palm = pointOn(w.work, kLeftHand + k, a.palm[k]);
      b[8 + k].arm = palm - s.p, b[8 + k].normal = up, b[8 + k].grip = kPalm, b[8 + k].most = 400, b[8 + k].asks = {}, b[8 + k].ready = overWithers(rotateBack(on.q[kChest], palm - on.p[kChest]) - sad.withers[k]) ? r.props : 0.f;
      b[4 + k].arm = ball - s.p, b[4 + k].normal = normalize(pointOn(on, kChest, sad.bar[k]) - ball, up), b[4 + k].grip = .02f, b[4 + k].most = 3 * weight;
      b[4 + k].asks = b[4 + k].normal * ((hold.share + (.5f - hold.share) * seat.rises) * weight), b[4 + k].ready = r.foot[k] ? hold.irons + (1 - hold.irons) * seat.rises : 0.f;
    }
    wants(m, s, w.work, {accel, m.dofs}, {w.torque, m.dofs});
    // The reins pull him too: his seat and legs carry that.
    Spatial all{{w.torque[3], w.torque[4], w.torque[5]}, {w.torque[0], w.torque[1], w.torque[2]}};
    Vec3 pulls[2] = {}, hand[2] = {};
    for (u32 k = 0; k < 2; k++) {
      hand[k] = pointOn(w.work, kLeftHand + k, a.palm[k]) - s.p;
      if (!r.holds[k] && r.mane[k] == 0) continue;
      pulls[k] = normalize(pointOn(on, kHead, horse.mouth) - s.p - hand[k], up) * r.bit[k];
      if (r.mane[k] > 0) pulls[k] += normalize(pointOn(on, kChest, sad.crest[k]) - s.p - hand[k], up) * r.pull[k];
      all.v -= pulls[k], all.w -= cross(hand[k], pulls[k]);
    }
    const Spatial left = spread(b, kHolds, all, weight, 1.f, hold.softPush, hold.softTurn);
    for (u32 i = 0; i < 3; i++) accel[i] -= left.v[int(i)] / m.mass;
    wants(m, s, w.work, {accel, m.dofs}, {w.torque, m.dofs});
    const u32 links[kHolds] = {kHips, kHips, kLeftShank, kRightShank, kLeftFoot, kRightFoot, kLeftShank, kRightShank, kLeftHand, kRightHand};
    const auto takes = [&](u32 link, Vec3 at, Vec3 f) {
      const Spatial x{cross(at, f), f};
      const u32 last = m.last(link);
      for (u32 t = 0; t <= m.depth[last]; t++) {
        const u32 d = m.path[last][t];
        w.torque[d] -= dot(w.work.axis[d].w, x.w) + dot(w.work.axis[d].v, x.v);
      }
    };
    for (u32 i = 0; i < kHolds; i++) takes(links[i], b[i].arm, b[i].gives);
    for (u32 k = 0; k < 2; k++) takes(kLeftHand + k, hand[k], pulls[k]);
  } else {
    for (f32& t : w.torque) t = 0;
  }
  for (u32 d = 6; d < m.dofs; d++) {
    const Range& g = a.range[d];
    Drive& x = w.drive[d];
    const f32 speed = .5f * (s.speed[d] + r.goes[d]);
    x = {};
    x.most = g.forth * r.tone * strength(speed, g.fast), x.least = -g.back * r.tone * strength(-speed, g.fast);
    x.stiff = g.stiff * hold.stiff * r.tone, x.damp = g.damp * hold.damp * r.tone, x.drag = .06f * g.damp;
    x.torque = w.torque[d] * r.tone;
  }
}

void bind(Astride& w, Rider& r, const RiderAnatomy& a, const Anatomy& horse, Solver& s, u32 tree, const Work& on) {
  const Model& m = a.model;
  Drive* const now = w.now;  // read again when the step is over
  for (u32 d = 0; d < 6; d++) now[d] = {};  // nothing drives the whole of him
  for (u32 i = 1; i < m.links; i++) {
    const u32 d = m.link[i].dof, many = m.link[i].dofs;
    const Vec3 off = many == 3 ? toRotation(r.pose[i] * conjugate(r.state.turn[i])) : Vec3{};
    for (u32 k = 0; k < many; k++) {
      now[d + k] = w.drive[d + k];
      now[d + k].torque += w.drive[d + k].damp * r.goes[d + k];
      now[d + k].off = many == 3 ? off[int(k)] : r.want[d] - r.state.angle[d];
    }
  }
  w.tree = s.add(m, r.state, {now, m.dofs}, w.work);
  for (i32& i : w.id) i = -1;
  w.rein[0] = w.rein[1] = w.mane[0] = w.mane[1] = w.roll[0] = w.roll[1] = -1;
  const Quat q = on.q[kChest];
  const Saddle sad = saddleOf(horse);
  for (u32 k = 0; k < 2; k++) {
    // The seat: hollow along the spine, falling away to the sides.
    const Vec3 bone = w.at[k] = pointOn(w.work, kHips, a.bone[k]), b = rotateBack(q, bone - on.p[kChest]) - sad.seat;
    const f32 top = clamp(1.1f * b.z * b.z - .9f * b.x * b.x, -.1f, .07f), gap = b.y - top;
    if (gap < .03f && gap > -.12f && abs(b.x) < .2f && b.z > -.24f && b.z < .26f)
      w.id[k] = s.point(w.tree, kHips, bone, rotate(q, normalize(Vec3{1.8f * b.x, 1, -2.2f * b.z})), {.gap = gap, .stiff = 42000, .damp = gap > 0 ? 0.f : 1500.f, .rub = kRubber, .warm = r.warm[k].x, .warmRub = r.rub[k]}, tree, kChest);
    // The flap, and the horse under it.
    for (u32 j = 2; j < 8; j += 4) {
      const Vec3 skin = w.at[j + k] = pointOn(w.work, kLeftShank + k, j == 2 ? a.knee[k] : a.calf[k]), c = rotateBack(q, skin - on.p[kChest]), f = flap(c);
      if (f.x < .03f && f.x > -.14f && c.z > -.75f && c.z < .55f)
        w.id[j + k] = s.point(w.tree, kLeftShank + k, skin, rotate(q, normalize(Vec3{f.y, kSteep * f.z, 0})), {.gap = f.x, .stiff = 16000, .damp = f.x > 0 ? 0.f : 420.f, .rub = kGrips, .warm = r.warm[j + k].x, .warmRub = r.rub[j + k]}, tree, kChest);
    }
    // The roll of the saddle: a knee that slides ahead comes up against it.
    const Vec3 knee = w.at[kHolds + 4 + k] = w.at[2 + k], in = rotateBack(q, knee - on.p[kChest]);
    const f32 room = in.z - sad.seat.z + kRoll;
    if (room < .03f && room > -.10f && abs(in.x) < .36f && in.y - sad.seat.y > -.34f && in.y - sad.seat.y < -.02f)
      w.roll[k] = s.point(w.tree, kLeftShank + k, knee, rotate(q, {0, 0, 1}), {.gap = room, .stiff = 20000, .damp = room > 0 ? 0.f : 500.f, .rub = .3f, .warm = r.warmRoll[k]}, tree, kChest);
    const Vec3 palm = w.at[8 + k] = pointOn(w.work, kLeftHand + k, a.palm[k]), over = rotateBack(q, palm - on.p[kChest]) - sad.withers[k];
    if (overWithers(over)) w.id[8 + k] = s.point(w.tree, kLeftHand + k, palm, rotate(q, {0, 1, 0}), {.gap = over.y, .stiff = 9000, .damp = over.y > 0 ? 0.f : 260.f, .rub = kPalm, .warm = r.warm[8 + k].x, .warmRub = r.rub[8 + k]}, tree, kChest);
    // The iron hangs on its leather: it only pulls.
    if (r.foot[k]) {
      const Vec3 ball = w.at[4 + k] = pointOn(w.work, kLeftFoot + k, a.ball[k]), bar = pointOn(on, kChest, sad.bar[k]);
      const f32 long_ = distance(ball, bar) - r.bars;
      if (long_ > -.03f) w.id[4 + k] = s.line(w.tree, kLeftFoot + k, ball, tree, kChest, bar, {.gap = long_, .stiff = 60000, .damp = 900, .least = -9000, .most = 0, .warm = r.warm[4 + k].x});
      // Foot out of the iron: he has pulled it up and away.
      if (long_ < -.16f) r.foot[k] = false;
    }
    if (r.mane[k] > 0) {
      const Vec3 fist = w.at[kHolds + 2 + k] = pointOn(w.work, kLeftHand + k, a.palm[k]), crest = pointOn(on, kChest, sad.crest[k]);
      const f32 long_ = distance(fist, crest) - .06f;
      if (r.pulls > 0) w.mane[k] = s.line(w.tree, kLeftHand + k, fist, tree, kChest, crest, {.gap = long_, .stiff = kHair, .damp = kHairDamp, .least = -r.pulls, .most = 0, .warm = r.warmMane[k]});
    }
    if (r.holds[k]) {
      const Vec3 hand = w.at[kHolds + k] = pointOn(w.work, kLeftHand + k, a.palm[k]), mouth = pointOn(on, kHead, horse.mouth) + rotate(on.q[kHead], {k ? .06f : -.06f, 0, 0});
      // What slipped through his fingers he takes up again when the mouth comes back to him.
      f32 long_ = distance(hand, mouth) - r.rein[k];
      const f32 slips = clamp(long_ - 1.1f * kFingers / kReinStiff, 0.f, .02f);
      if (slips > 0) r.rein[k] += slips, long_ -= slips;
      else if (long_ < .5f * kFingers / kReinStiff) r.rein[k] = max(r.took[k], r.rein[k] - .0006f);
      if (long_ > -.02f) w.rein[k] = s.line(w.tree, kLeftHand + k, hand, tree, kHead, mouth, {.gap = long_, .stiff = kReinStiff, .damp = kReinDamp, .least = -kFingers, .most = 0, .warm = r.warmRein[k]});
    }
  }
}

void after(Astride& w, Rider& r, const RiderAnatomy&, const Solver& s, const Work& on, f32 share) {
  if (w.n == 0) r.seat = 0, r.stirrup[0] = r.stirrup[1] = r.knee[0] = r.knee[1] = r.hand[0] = r.hand[1] = r.bit[0] = r.bit[1] = r.pull[0] = r.pull[1] = 0;
  for (u32 i = 0; i < kHolds; i++) {
    if (w.id[i] < 0) { r.warm[i] = {}, r.rub[i] = {}; continue; }
    const Contact& c = s.at(w.id[i]);
    r.warm[i].x = c.push, r.rub[i] = c.rubbed;
    const f32 load = length(c.force) * share;
    w.took.v -= c.force * share, w.took.w -= cross(w.at[i] - on.p[0], c.force) * share;
    if (i < 2) r.seat += load;
    else if (i == 4 || i == 5) r.stirrup[i - 4] += load;
    else (i < 8 ? r.knee : r.hand)[i & 1] += load;
  }
  for (u32 k = 0; k < 2; k++) {
    if (w.roll[k] < 0) { r.warmRoll[k] = 0; continue; }
    const Contact& c = s.at(w.roll[k]);
    r.warmRoll[k] = c.push, r.knee[k] += length(c.force) * share;
    w.took.v -= c.force * share, w.took.w -= cross(w.at[kHolds + 4 + k] - on.p[0], c.force) * share;
  }
  for (u32 k = 0; k < 2; k++) {
    if (w.mane[k] < 0) { r.warmMane[k] = 0; continue; }
    const Contact& c = s.at(w.mane[k]);
    r.warmMane[k] = c.push, r.pull[k] += length(c.force) * share;
    w.took.v -= c.force * share, w.took.w -= cross(w.at[kHolds + 2 + k] - on.p[0], c.force) * share;
  }
  for (u32 k = 0; k < 2; k++) {
    if (w.rein[k] < 0) { r.warmRein[k] = 0; continue; }
    const Contact& c = s.at(w.rein[k]);
    r.warmRein[k] = c.push, r.bit[k] += length(c.force) * share;
    w.tookHead.v -= c.force * share, w.tookHead.w -= cross(w.at[kHolds + k] - on.p[0], c.force) * share;
  }
  w.n++;
  if (share * f32(w.n) > .999f) r.bears = w.took, r.reins = w.tookHead;
}
}  // namespace eq::horse
