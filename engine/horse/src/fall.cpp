// When he is not on his feet: he falls, lies, rolls on to his breast and gets up.
//
// How a horse gets up: he brings himself on to his breast, puts one foreleg and then the other
// out in front of him, throws his neck up and pushes with both hind legs, front end first.
// (A cow does it the other way round.) After a fall he does that as soon as he has his breath.
#include "mind.h"
#include "reach.h"
#include "spread.h"

namespace eq::horse {
namespace {
// Blade and hip outwards, then down the leg.
constexpr f32 kBraceFore[kMostJoints] = {0, .15f, .10f, .55f, -.85f, -.10f, 0}, kBraceHind[kMostJoints] = {0, .25f, -.45f, .55f, -.20f, -.10f, 0};
constexpr f32 kReach[kMostJoints] = {0, .20f, .50f, .20f, -.05f, .15f, 0};
constexpr f32 kFoldFore[kMostJoints] = {0, .20f, .25f, .95f, -2.25f, -.60f, -.20f}, kFoldHind[kMostJoints] = {0, .62f, -1.20f, 1.25f, -.60f, -.30f, 0};

// All joints go to a pose, no faster than a horse moves them who is not in a hurry.
void goTo(Body& b, const Anatomy& a, const f32* want, f32 fast, f32 dt) {
  for (u32 d = 6; d < a.model.dofs; d++) {
    const f32 by = clamp(clamp(want[d], a.range[d].least, a.range[d].most) - b.want[d], -fast * dt, fast * dt);
    b.want[d] += by, b.goes[d] = by / dt;
  }
}
void legs(const Anatomy& a, f32* want, u32 k, const f32* pose, f32 out) {
  for (u32 i = 0; i < a.leg[k].count; i++) want[a.leg[k].dof + i] = pose[i];
  want[a.leg[k].dof] = sideOf(k) * out;
}
// One pose of the way from his side on to his breast.
void roll(const Anatomy& a, const f32* p, f32 side, f32* want) {
  want[9] = p[0], want[10] = -side * p[1], want[12] = p[2], want[8] = side * p[3];
  for (u32 k = 0; k < kLegs; k++) {
    const f32* q = p + 4 + (isFore(k) ? 0 : 8) + (sideOf(k) == side ? 0 : 4);
    f32* w = want + a.leg[k].dof;
    w[0] = sideOf(k) * q[0], w[1] = q[1];
    if (isFore(k)) w[2] = .15f, w[3] = q[2], w[4] = q[3], w[5] = .25f * q[3];
    else w[2] = q[2], w[3] = q[3], w[4] = .5f * q[2];
  }
}
// Away from whatever he lies against.
Vec3 clear(const State& s, const Ground& g) {
  Vec3 away{};
  for (const Block& x : g.blocks) {
    const Vec3 off{s.p.x - x.at.x, 0, s.p.z - x.at.z}, along = facing(x.yaw).right, across = facing(x.yaw).on;
    const f32 r = dot(off, along), z = dot(off, across);
    if (abs(r) > x.half.x + 1.2f || abs(z) > x.half.z + 1.2f) continue;
    away += x.half.x - abs(r) < x.half.z - abs(z) ? along * (r < 0 ? -1.f : 1.f) : across * (z < 0 ? -1.f : 1.f);
  }
  return away;
}
// Up from his breast. True: he stands.
bool rises(Mind& mind, Body& b, const Anatomy& a, const Turf& under, const Turf* turf, const Vec3* sole, f32* torque, f32 dt) {
  Fall& f = b.fall;
  State& s = b.state;
  const Model& m = a.model;
  const Rising& way = a.rising;
  Work& w = mind.work;
  const f32 weight = m.mass * kGravity, floor = under.height;
  const Frame face = facing(f.yaw);
  b.tone = 1;
  // Where his trunk belongs now.
  const f32 highs[5] = {f.from.y, way.high[0], way.high[1], way.high[2], .99f * a.height}, noses[5] = {0, way.nose[0], way.nose[1], way.nose[2], 0}, necks[5] = {b.want[9], way.neck[0], way.neck[1], way.neck[2], 0};
  f32 t = f.t;
  u32 i = 0;
  while (i < 3 && t >= way.when[i]) t -= way.when[i++];
  const f32 part = smoothstep(0.f, way.when[i], t), rate = 1.5f / way.when[i];
  const f32 high = lerp(highs[i], highs[i + 1], part), nose = lerp(noses[i], noses[i + 1], part);
  const f32 all = way.when[0] + way.when[1] + way.when[2] + way.when[3], gone = clamp(f.t / all, 0.f, 1.f);
  // He stands along a hill, not level on it. Across it he keeps upright.
  const f32 climbs_ = -.8f * dot(under.normal, face.on) / max(under.normal.y, .5f);
  const Quat aims = Quat::around({0, 1, 0}, -f.yaw) * Quat::around({1, 0, 0}, nose + atan2(climbs_, 1)) * Quat::around({0, 0, 1}, f.lean * (1 - smoothstep(0.f, way.level, f.t)) + (i < 3 ? f.side * way.leans[i] : 0.f));
  const f32 upY = rotate(s.q, {0, 1, 0}).y;
  if (s.p.y - floor > .86f * a.height && upY > .92f && abs(rotate(s.q, {0, 0, -1}).y) < .3f) return true;
  if (f.t > all + 2.5f || upY < .25f) { f.part = Feet::Falls, f.t = 0, f.quiet = 0, f.tries += 1; return false; }
  const Vec3 root{f.from.x, floor + high, f.from.z}, aim = root + face.on * (way.goes * gone);

  f32 want[kMaxDofs] = {};
  roll(a, a.rolling.pose[2], f.side, want);
  const f32 bends = want[8], turned = want[10], gives = 1 - smoothstep(0.f, way.level, f.t);
  want[8] = bends * gives, want[10] = turned * gives - f.side * way.aside[i];
  want[9] = i ? lerp(necks[i], necks[i + 1], part) : way.neck[0], want[12] = .15f;
  Bearer bears[kMostBearers];
  u32 count = 0;
  u32 links[kMostBearers];
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const bool fore = isFore(k);
    Hoof& h = b.hoof[k];
    const f32* step = way.step[(sideOf(k) == f.side ? 0 : 2) + (fore ? 0 : 1)];
    const f32 begins = step[0], lands = max(step[1], .1f);
    if (f.t < begins) { f.planted[k] = sole[k]; continue; }
    const Vec3 at = root + face.on * step[2] + face.right * (sideOf(k) * step[3]);
    const f32 q = clamp((f.t - begins) / lands, 0.f, 1.f);
    Vec3 to = lerp(f.planted[k], at, q * q * (3 - 2 * q));
    to.y = under.height - (under.normal.x * (to.x - s.p.x) + under.normal.z * (to.z - s.p.z)) / max(under.normal.y, .5f) + .16f * 4 * q * (1 - q) - (q >= 1 ? .01f : 0.f);
    const f32 above = min(pointOn(w, foot(l), l.toe).y, pointOn(w, foot(l), l.heel).y) - turf[k].height;
    if (q > .8f && above < .01f && !h.bears) h.bears = true, h.at = sole[k], h.since = 0;
    if (h.bears) to = {h.at.x, turf[k].height - .01f, h.at.z};
    // His joints for that.
    const u32 up = fore ? u32(kChest) : u32(kPelvis);
    Aim x;
    const Vec3 first = w.p[up] + rotate(w.q[up], m.link[l.first].at);
    x.sole = rotateBack(w.q[up], to - first), x.tilt = -asin(clamp(rotate(w.q[up], {0, 0, -1}).y, -1.f, 1.f));
    const f32 folds = clamp((l.stands - (first.y - floor)) / (.6f * l.stands), 0.f, 1.f);
    for (u32 j = 0; j < l.count; j++) x.pose[j] = (fore ? kFoldFore : kFoldHind)[j] * folds, x.loose[j] = 1;
    x.loose[l.count - 2] = .1f, x.pose[l.count - 2] = 0;
    f32 now[kMostJoints];
    for (u32 j = 0; j < l.count; j++) now[j] = b.want[l.dof + j];
    reach(a, k, x, now, 3);
    for (u32 j = 0; j < l.count; j++) want[l.dof + j] = now[j];
    if (!h.bears || above > .05f) continue;
    Bearer& e = bears[count];
    links[count++] = foot(l);
    const f32 share = smoothstep(0.f, .15f, h.since);
    e.arm = sole[k] - w.p[0], e.normal = turf[k].normal, e.grip = turf[k].grip * .8f, e.most = 2.2f * weight, e.asks = Vec3{0, .15f * weight * share, 0}, e.ready = way.ready * share;
  }
  // What he lies on carries him too, as long as it does.
  for (u32 n = 0; n < a.spots && count < kMostBearers; n++) {
    if (b.pressed[n] < 60) continue;
    const Spot& x = a.spot[n];
    Bearer& e = bears[count];
    links[count++] = x.link;
    e.arm = pointOn(w, x.link, x.at) - Vec3{0, x.round, 0} - w.p[0], e.normal = under.normal, e.grip = .4f, e.most = 1.5f * weight, e.asks = {0, .5f * min(b.pressed[n], weight), 0}, e.ready = .5f;
  }
  goTo(b, a, want, 11, dt);
  const Vec3 is{s.speed[0], s.speed[1], s.speed[2]}, spin{s.speed[3], s.speed[4], s.speed[5]}, off = aim - s.p;
  const f32 climbs = (highs[i + 1] - highs[i]) * rate * 4 * part * (1 - part), turns = (noses[i + 1] - noses[i]) * rate * 4 * part * (1 - part);
  Vec3 lift{way.goFirm * off.x - way.goStop * is.x, way.upFirm * off.y + way.upStop * (climbs - is.y), way.goFirm * off.z - way.goStop * is.z};
  Vec3 turn = way.turnFirm * toRotation(aims * conjugate(s.q)) + way.turnStop * (face.right * turns - spin);
  for (int k = 0; k < 3; k++) lift[k] = clamp(lift[k], -9.f, 14.f), turn[k] = clamp(turn[k], -25.f, 25.f);
  f32 accel[kMaxDofs] = {};
  for (u32 k = 0; k < 3; k++) accel[k] = lift[int(k)], accel[k + 3] = turn[int(k)];
  wants(m, s, w, {accel, m.dofs}, {torque, m.dofs});
  Spatial left = spread(bears, count, {{torque[3], torque[4], torque[5]}, {torque[0], torque[1], torque[2]}}, weight, a.height, 1, 1);
  mind.hand = handOf(left, weight, 1);
  left.v -= mind.hand.v, left.w -= mind.hand.w;
  lift -= left.v / m.mass;
  const Vec3 l_ = rotateBack(s.q, left.w);
  turn -= rotate(s.q, {l_.x / a.inertia[0], l_.y / a.inertia[1], l_.z / a.inertia[2]});
  for (u32 k = 0; k < 3; k++) accel[k] = lift[int(k)], accel[k + 3] = turn[int(k)];
  wants(m, s, w, {accel, m.dofs}, {torque, m.dofs});
  for (u32 n = 0; n < count; n++) {
    const u32 end = m.last(links[n]);
    const Spatial x{cross(bears[n].arm, bears[n].gives), bears[n].gives};
    for (u32 j = 0; j <= m.depth[end]; j++) {
      const u32 d = m.path[end][j];
      torque[d] -= dot(w.axis[d].w, x.w) + dot(w.axis[d].v, x.v);
    }
  }
  for (u32 d = 0; d < m.dofs; d++) torque[d] = clamp(torque[d], -9000.f, 9000.f);
  return false;
}
}  // namespace

Spatial handOf(const Spatial& left, f32 weight, f32 share) {
  const f32 most = .3f * weight * share;
  return {left.w * min(1.f, most / max(length(left.w), 1.f)), left.v * min(1.f, most / max(length(left.v), 1.f))};
}

bool down(Mind& mind, Body& b, const Anatomy& a, const Order& o, const Ground& g, f32 dt, Told* told, Up* who) {
  Fall& f = b.fall;
  State& s = b.state;
  const Model& m = a.model;
  Work& w = mind.work;
  const Vec3 up = rotate(s.q, {0, 1, 0}), on = rotate(s.q, {0, 0, -1}), right = rotate(s.q, {1, 0, 0});
  const Turf under = g.at(s.p.x, s.p.z);
  const f32 floor = under.height, high = s.p.y - floor;
  if (f.part == Feet::On) {
    // Lost: tipped over, on his nose, or on his knees and still going down. In a turn he leans, and what counts is how much more.
    const f32 leans = -sin(atan2(b.pace * o.turn, kGravity));
    const bool lost = up.y < .3f || abs(right.y - leans) > .60f || abs(right.y) > .80f || on.y > .85f || on.y < -.72f || high < .60f * a.height;
    if (!lost) return false;
    f = {}, f.part = Feet::Falls, f.side = right.y < 0 ? 1.f : -1.f, f.rests = 1.2f;
    b.leap = {}, b.steps = -1, b.lifts = false;
    for (Hoof& h : b.hoof) h.bears = false, h.since = 0, h.pulls = 0, h.trip = 0;
  }
  f.t += dt;
  for (Spatial& p : w.pushed) p = {};
  mind.hand = {};
  place(m, s, w);
  if (who) w.pushed[kChest] = who->rider.bears, w.pushed[kHead] = who->rider.reins, ready(mind.astride, who->rider, who->anatomy, a, s, w, who->seat, false, false, dt);
  Turf turf[kLegs];
  Vec3 sole[kLegs];
  for (u32 k = 0; k < kLegs; k++) {
    sole[k] = pointOn(w, foot(a.leg[k]), soleOf(a.leg[k])), turf[k] = g.at(sole[k].x, sole[k].z);
    b.hoof[k].since += dt;
  }
  const Spatial goes = momentum(m, w);
  const f32 still = length(goes.v) / m.mass + length(Vec3{s.speed[3], s.speed[4], s.speed[5]});
  f.quiet = still < (up.y < .4f ? .8f : .35f) ? f.quiet + dt : 0.f;
  if (up.y < .5f) f.side = right.y < 0 ? 1.f : -1.f;

  f32 want[kMaxDofs] = {}, torque[kMaxDofs] = {};
  if (f.part == Feet::Falls) {
    // He holds his head away from the ground, and his legs half drawn up between him and it.
    bool down = b.hoof[kLeftFore].load + b.hoof[kRightFore].load > 1500;
    for (u32 n = 0; n < a.spots; n++) if (b.pressed[n] > 1500 && f.t > .25f) down = true;
    if (f.flies == 0 || down) f.flies = max(f.flies - 6 * dt, 0.f);
    if (f.flies < 1) b.tone = max(b.tone - (f.t > 1 ? .4f : 2.f) * dt, f.t > 1 ? .2f : .45f);
    for (u32 k = 0; k < kLegs; k++) legs(a, want, k, isFore(k) ? kBraceFore : kBraceHind, .05f);
    // As long as he flies he reaches for the ground with one foreleg. The other is the one that was caught: over that shoulder he goes down.
    for (u32 k = 0; k < kLegs && f.flies > 0; k++) {
      if (!isFore(k) || sideOf(k) == f.side) continue;
      f32* joint = want + a.leg[k].dof;
      for (u32 i = 0; i < kForeJoints; i++) joint[i] = lerp(joint[i], kReach[i], f.flies);
    }
    want[9] = .25f + .25f * f.flies, want[10] = .35f * f.side, want[12] = .10f, want[8] = -.05f * f.side;
    goTo(b, a, want, 7 + 7 * f.flies, dt);
    if (f.quiet > .4f) f.part = Feet::Lies, f.t = 0;
  } else if (f.part == Feet::Lies) {
    b.tone = max(b.tone - 1.5f * dt, .18f);
    for (u32 k = 0; k < kLegs; k++) legs(a, want, k, isFore(k) ? kBraceFore : kBraceHind, 0);
    want[9] = -.10f;
    goTo(b, a, want, 1.5f, dt);
    if (f.t > f.rests && f.quiet > .5f) f.part = Feet::Rolls, f.t = 0;
  } else if (f.part == Feet::Rolls) {
    b.tone = min(b.tone + 6 * dt, 1.f);
    const Rolling& way = a.rolling;
    f32 t = f.t;
    u32 i = 0;
    while (i < 2 && t >= way.when[i]) t -= way.when[i++];
    roll(a, way.pose[i], f.side, want);
    goTo(b, a, want, 9, dt);
    // He has not come round before, most often for something that he lies against: he pushes himself off it, harder every time.
    if (f.tries > 0) {
      const f32 hard = .3f * min(f.tries, 3.f) * m.mass * kGravity;
      mind.hand.v += clear(s, g) * hard, mind.hand.w += cross(up, Vec3{0, 1, 0}) * (.5f * hard);
    }
    if (f.t > .3f && up.y > (f.rests < 0 ? 9.f : .8f)) {
      f.part = Feet::Rises, f.t = 0, f.from = {s.p.x, high, s.p.z}, f.yaw = atan2(on.x, -on.z), f.lean = asin(clamp(right.y, -1.f, 1.f));
      for (u32 k = 0; k < kLegs; k++) f.planted[k] = sole[k];
    }
    // It did not come to that. Once more, from how he lies now.
    else if (f.t > 2.5f) f.part = Feet::Lies, f.t = f.rests, f.quiet = 0, f.tries += 1;
  } else if (rises(mind, b, a, under, turf, sole, torque, dt)) {
    // On his feet. From here on he stands like anybody.
    f = {}, f.helps = kHelps, b.tone = 1, b.gait = Gait::Halt, b.stride = paceOf(Wish{}), b.square = false, b.steps = -1, b.lifts = false, b.x = s.p.x, b.z = s.p.z, b.pace = 0, b.lags = b.dips = b.rolls = 0;
    for (u32 k = 0; k < kLegs; k++) b.hoof[k].bears = true, b.hoof[k].early = false, b.hoof[k].at = sole[k], b.hoof[k].since = 0;
    return false;
  }
  muscles(mind, b, a, torque);
  const f32 strained = moves(mind, b, a, g, turf, torque, o, dt, who);
  if (told) {
    place(m, s, w);
    told->centre = w.centre, told->goes = momentum(m, w).v / m.mass, told->off = 0, told->strain = strained / f32(m.dofs - 6), told->rounds = mind.solver.rows();
  }
  (void)o;
  return true;
}
}  // namespace eq::horse
