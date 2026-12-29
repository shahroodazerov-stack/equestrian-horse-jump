#include "horse/body.h"

#include "ahead.h"
#include "mind.h"
#include "reach.h"
#include "spread.h"

namespace eq::horse {
namespace {
// 0, up to 1 at 0.4, and flat down to 0.
EQ_INLINE f32 arch(f32 s) { return 5.38f * s * (1 - s) * sqrt(max(1 - s, 0.f)); }
EQ_INLINE f32 gently(f32 s) { return s * s * s * (10 - s * (15 - 6 * s)); }

}  // namespace

void place(Body& b, const Anatomy& a, f32 x, f32 z, f32 yaw, const Ground& g) {
  b = {};
  b.state = standing(a);
  const Turf t = g.at(x, z);
  b.state.p = {x, t.height + a.height, z};
  b.state.q = Quat::around({0, 1, 0}, -yaw), b.yaw = yaw;
  b.x = x, b.z = z;
  Work w{};
  place(a.model, b.state, w);
  for (u32 k = 0; k < kLegs; k++) {
    Hoof& h = b.hoof[k];
    h.at = h.to = pointOn(w, foot(a.leg[k]), soleOf(a.leg[k]));
    h.bears = h.down = true;
  }
}

// From one gait into another. Each foot keeps the moment at which it is, and finds its new place in the stride over the next one.
// How he folds his legs over a fence.
// s before they land in which the forelegs are ready for the ground.
constexpr f32 kStretched = .09f;
constexpr f32 kForeTuck[kMostJoints] = {0, .46f, .10f, 1.22f, -2.20f, -.80f, -.30f}, kHindTuck[kMostJoints] = {0, .10f, -1.00f, 1.15f, -.70f, -.40f, 0};
constexpr f32 kStraight = 1.f, kSpent = 1.08f;  // so long is a leg that pushes with less, and one that has nothing left to push with
constexpr f32 kNods = 1.7f;      // rad/s at which he brings his nose back at the most
constexpr f32 kHeadUp = .95f;    // of what his trunk hangs down in front as he lands, so much he lifts his neck
constexpr f32 kStrains = 2.5f;   // times what a muscle holds: more than that he does not plan. The rest of what is too much the muscles cut off themselves
// Down a hill his forefeet have to reach lower than the hind ones: he goes with bent legs, and puts them down closer under him.
constexpr f32 kCrouches = .5f, kShortens = .6f;  // m for each metre a metre
constexpr f32 kLongest = 1.04f;  // of a leg, in heights at which it stands. Quite straight it has 1.11
constexpr f32 kHurry = 1.1f;     // strides a second when he has to catch himself
constexpr f32 kRisen = .42f;       // m that his hind legs have lifted him when the last of them leaves the ground
constexpr f32 kLeansIn = 3.f;        // m/s3: how fast the pull of a turn grows on him, and
constexpr f32 kCatchesUp = 2.6f;     // m/s2: how hard he turns at least to come round to where he should already look
constexpr f32 kAnswers = .2f;  // how much of the difference his stride takes over when a foot lands at another time
constexpr f32 kStep = .40f;  // seconds that a foot is in the air for a step at the halt
static Pace change(Body& b, const Pace& to, Gait gait, f32 half, f32 dt, bool drawn) {
  const auto near = [](f32 x) { return x - floor(x + .5f); };
  Pace& now = b.stride;
  const bool stands = gait == Gait::Halt || b.gait == Gait::Halt;
  if (drawn || (stands && gait != b.gait)) {
    if (!drawn && gait != Gait::Halt) {
      // Off from the halt with a hind foot.
      b.phase = to.lands[kLeftHind] + to.stays[kLeftHind] - .06f;
    }
    now = to, b.gait = gait;
    return now;
  }
  if (gait != b.gait) {
    // Counted anew from where the feet have the shortest way to their new places.
    f32 best = 1e9f, shift = 0;
    for (u32 i = 0; i < 48; i++) {
      const f32 by = f32(i) / 48;
      f32 far = 0;
      for (u32 k = 0; k < kLegs; k++) far += square(near(now.lands[k] + by - to.lands[k]));
      if (far < best) best = far, shift = by;
    }
    b.phase = fract(b.phase + shift);
    for (f32& x : now.lands) x = fract(x + shift);
    b.gait = gait;
  }
  const f32 u = 1 - settle(1.f, 0.f, half, dt);
  Pace is = to;
  is.rate = lerp(now.rate, to.rate, u), is.track = lerp(now.track, to.track, u);
  for (u32 k = 0; k < kLegs; k++) {
    is.lands[k] = fract(now.lands[k] + near(to.lands[k] - now.lands[k]) * u);
    is.stays[k] = lerp(now.stays[k], to.stays[k], u), is.bears[k] = lerp(now.bears[k], to.bears[k], u);
    is.under[k] = lerp(now.under[k], to.under[k], u), is.drives[k] = lerp(now.drives[k], to.drives[k], u), is.lift[k] = lerp(now.lift[k], to.lift[k], u);
  }
  return now = is;
}

EQ_INLINE u32 pairOf(const Leap& l, u32 leg) { return !isFore(leg); }

// The leap goes on: from one part to the next, and what each foot has to give.
static void leaping(Body& b, const Anatomy& a, const Order& o, const Pace& pace, const Work& w, const bool* lands, const Vec3* sole, const Frame& face, const Leaper& l, f32 floor, f32 dt) {
  Leap& p = b.leap;
  const Jumping& jump = a.jumping;
  const Spatial m = momentum(a.model, w);
  const Vec3 goes = m.v / l.mass;
  const Flat now{0, w.centre.y - floor, dot(goes, face.on), goes.y, asin(clamp(rotate(b.state.q, {0, 0, -1}).y, -1.f, 1.f)), dot(m.w, face.right) / l.inertia};
  const auto other = [](u32 k) { return k ^ 2u; };
  if (p.part == Air::None) {
    if (o.fence.high <= 0 || b.gait < Gait::Canter || b.gait == Gait::Back || o.fence.ahead < 0) return;
    // He begins as his first foreleg comes down, in the stride that brings him nearest to where he should be.
    const u32 first = pace.lands[kLeftFore] < pace.lands[kRightFore] ? kLeftFore : kRightFore;
    if (!lands[first]) return;
    const f32 stay = clamp(jump.way / max(now.on, 3.f), .14f, .32f), high = o.fence.high;
    p = {};
    p.top = max(high + jump.over, l.tall + jump.least + .15f * high), p.speed = max(now.on, 4.5f), p.nose = jump.nose + jump.noseHigh * high, p.falls = -jump.falls - jump.fallsHigh * high;
    const f32 up = sqrt(2 * kGravity * max(p.top - l.tall - .5f * p.nose, .05f)), goesOn = now.on * ((jump.hind + jump.hindStays) * stay + jump.pair + sqrt(2 * max(p.top - l.tall - kRisen, .05f) / kGravity));
    if (o.fence.ahead > goesOn + .5f * now.on / pace.rate) return;
    p.part = Air::Push, p.lead = o.wish.lead;
    p.whole = 2 * up / kGravity;
    const u32 out = p.lead > 0 ? kLeftHind : kRightHind;
    p.had[first] = true;
    p.from[first] = 0, p.to[first] = stay;
    p.from[other(first)] = jump.second * stay, p.to[other(first)] = (1 + jump.second) * stay;
    p.from[out] = jump.hind * stay, p.to[out] = (jump.hind + jump.hindStays) * stay;
    p.from[other(out)] = p.from[out] + jump.pair, p.to[other(out)] = p.to[out] + jump.pair;
    p.far = goesOn;
    for (u32 k = 0; k < kLegs; k++) p.stands[k] = isFore(k) ? jump.foreAt : -jump.hindAt;
    p.up[0] = 1.1f, p.up[1] = 1.3f, p.on[0] = -.05f, p.on[1] = .1f;
  }
  const u32 lead = p.lead > 0 ? kRightFore : kLeftFore, trail = other(lead), out = p.lead > 0 ? kLeftHind : kRightHind;
  // A foot counts from when it really came down. While it does not, its time waits.
  for (u32 k = 0; k < kLegs; k++) {
    if (p.part == Air::Fly) break;
    const f32 stay = p.to[k] - p.from[k];
    if (p.part == Air::Land) break;
    if (lands[k]) p.from[k] = p.t, p.to[k] = p.t + stay, p.had[k] = true;
    else if (p.had[k] && !b.hoof[k].bears) p.gone[k] = true;
  }
  if (p.part == Air::Push && p.gone[kLeftHind] && p.gone[kRightHind]) {
    p.part = Air::Fly, p.t = 0;
    p.whole = max(fallsTo(now, l.tall - .03f - .5f * p.falls), .1f);
  }
  if (p.part == Air::Fly) {
    // The more his nose hangs, the sooner the forefeet are down.
    f32 left = fallsTo(now, l.tall - .5f * p.falls);
    left = fallsTo(now, l.tall - .04f - .52f * sin(clamp(now.nose + now.turns * left, -.8f, .3f)));
    const f32 stay = clamp(jump.landWay / max(now.on, 3.f), .16f, .34f);
    p.from[trail] = p.t + left, p.from[lead] = p.t + left + jump.landSecond * stay;
    p.from[out] = p.t + left + jump.landHind * stay, p.from[other(out)] = p.t + left + (jump.landHind + jump.landHindSecond) * stay;
    for (u32 k = 0; k < kLegs; k++) p.to[k] = p.from[k] + stay, p.stands[k] = isFore(k) ? jump.landForeAt + clamp(jump.reaches * (p.falls - now.nose - now.turns * left) - jump.reachesFast * now.turns, -.1f, .5f) : -jump.landHindAt;
    if (lands[trail] || lands[lead]) {
      // From here on he canters: the forefoot that lands is the first one of a stride whose hind feet have not come yet.
      p.part = Air::Land, p.t = 0;
      b.phase = b.stride.lands[lands[trail] ? trail : lead], b.hoof[kLeftHind].early = b.hoof[kRightHind].early = true;
      return;
    }
  }
  if (p.part == Air::Land && (lands[kLeftHind] || lands[kRightHind])) p.part = Air::None;
  if (p.part != Air::Push) return;
  Prop feet[kLegs];
  u32 count = 0;
  f32 until = 0;
  for (u32 k = 0; k < kLegs; k++) {
    const bool down = b.hoof[k].bears && p.from[k] <= p.t;
    if (down ? p.to[k] <= p.t : p.gone[k]) continue;
    Prop& f = feet[count++];
    f.from = down ? p.from[k] : max(p.from[k], p.t), f.to = f.from + p.to[k] - p.from[k], f.pair = u8(pairOf(p, k)), f.down = down;
    f.foot = f.down ? dot(sole[k] - w.centre, face.on) : p.stands[k] + .5f * (f.to - f.from) * now.on;
    until = max(until, f.to);
  }
  if (until - p.t < .012f) return;
  const Need need{p.top, 0, p.speed, p.nose, jump.folds * (p.falls - p.nose) / p.whole, true};
  for (u32 n = p.t < .02f ? 4 : 1; n-- > 0;) aim(l, now, p.t, until, feet, count, need, p.up, p.on);
}

static void habitsAt(const Anatomy& a, f32 runs, Habits& out) {
  constexpr u32 n = sizeof(Habits) / sizeof(f32);
  static_assert(sizeof(Galloping) == sizeof(Habits));
  f32 row[n];
  std::memcpy(row, &a.habits, sizeof row);
  for (u32 i = 0; i < n; i++) row[i] = lerp(row[i], a.gallop.row[i], runs);
  std::memcpy(&out, row, sizeof row);
}

EQ_INLINE Vec3 within(Vec3 v, f32 most) { return {clamp(v.x, -most, most), clamp(v.y, -most, most), clamp(v.z, -most, most)}; }
// While no foot is on the ground his stride waits for the ground, or hurries: the next foot comes down when he does. How much faster than usual it goes.
static f32 hurries(const Body& b, const Anatomy& a, const Ground& g, const Pace& pace, const Orbit& orbit, const Habits& habit, f32 v) {
  if (pace.gait < Gait::Trot || pace.gait == Gait::Back || pace.rate <= 0) return 1;
  f32 wait = 1.f;
  u32 next = 0;
  for (u32 k = 0; k < kLegs; k++) {
    if (b.hoof[k].bears) return 1;
    const f32 is = fract(pace.lands[k] - b.phase + 1);
    if (is < wait) wait = is, next = k;
  }
  const State& s = b.state;
  // His stride is made for the height at which he then goes. In the air he is not held by anything but his weight.
  const f32 there = g.at(s.p.x, s.p.z).height + a.height - habit.low - habit.lower * v + orbit.at(pace.lands[next]).up;
  const f32 left = fallsTo({.y = s.p.y, .climbs = s.speed[1]}, there);
  return clamp(wait / (pace.rate * max(left, .01f)), .7f, 2.f);
}

// What he sees of the next stride: `now` for the feet that stand, `next` for the ones that will come down.
struct Way { Vec3 flow; Quat aims; f32 tip, turn, climbs, stands, tall, mass, dt; const Ground& ground; };
static void sees(Body& b, const Anatomy& a, const Pace& pace, const Habits& habit, const Orbit& orbit, const Work& w, const Frame& face, const Way& way, Better* now, Better* next) {
  const State& s = b.state;
  const f32 T = 1 / pace.rate, until = clamp(habit.seesFar, .3f, 1.6f) * T;
  Step step[kMostSteps];
  Better better[kMostSteps];
  u8 leg[kMostSteps];
  u32 count = 0;
  const Spatial all = momentum(a.model, w);
  const Vec3 goes = all.v / way.mass, off = goes - way.flow, own = rotateBack(s.q, all.w);
  const f32 lean = tan(way.tip);
  const auto seen = [&](Vec3 v) { return Vec3{dot(v, face.right), v.y, dot(v, face.on)}; };
  const Vec3 is_ = seen(goes), spin = seen(rotate(s.q, {own.x / a.inertia[0], own.y / a.inertia[1], own.z / a.inertia[2]}));
  // What came of the last tick, against what his feet were to give.
  Memory& saw = b.saw;
  if (saw.has) {
    const f32 u = 1 - settle(1.f, 0.f, habit.minds, way.dt);
    saw.off = lerp(saw.off, within((is_ - saw.goes) / way.dt + Vec3{is_.z * way.turn, 0, -is_.x * way.turn} - saw.gave, 40), u);
    saw.offTurn = lerp(saw.offTurn, within((spin - saw.turns) / way.dt - saw.gaveTurn, 60), u);
  }
  saw.goes = is_, saw.turns = spin, saw.has = false;
  f32 floor_ = 0;
  for (u32 k = 0; k < kLegs; k++) {
    const Hoof& h = b.hoof[k];
    const Vec3 p = pointOn(w, foot(a.leg[k]), soleOf(a.leg[k]));
    floor_ += way.ground.at(p.x, p.z).height / f32(kLegs);
    const f32 lasts = pace.stays[k] * T, stand = standing(pace, k, b.phase);
    Step x{.under = pace.under[k], .bears = pace.bears[k], .drives = pace.drives[k], .more = saw.more[k][0], .moreOn = saw.more[k][1], .moreAside = saw.more[k][2]};
    f32 comes = fract(pace.lands[k] - b.phase + 1) * T;
    if (h.bears) {
      x.grip = min(way.ground.at(p.x, p.z).grip, h.holds) * .8f;
      x.from = -h.since, x.to = h.since < 1.5f * lasts ? lasts - h.since : (1 - max(stand, 0.f)) * lasts, x.down = true;
      x.on = dot(p - w.centre, face.on), x.aside = dot(p - w.centre, face.right);
      if (x.to > .004f && count < kMostSteps) leg[count] = u8(k), step[count++] = x;
      if (comes < x.to + .05f) comes += T;
    } else if (stand >= 0 && !h.early) comes = 0;
    // Where it will land, as the feet are put down further below.
    x.down = false, x.grip = way.ground.at(p.x, p.z).grip * .8f;
    x.on = pace.under[k] + .5f * lasts * dot(way.flow, face.on) + habit.catches * dot(off, face.on) + saw.on[!isFore(k)];
    x.aside = sideOf(k) * pace.track - habit.outside * lean * way.tall + .5f * lasts * dot(way.flow, face.right) + habit.catchesAside * dot(off, face.right) + saw.aside[!isFore(k)];
    saw.at[k] = {x.aside, 0, x.on};
    const f32 left = comes > 0 ? lasts : max((1 - stand) * lasts, .02f);
    for (; comes < until && count < kMostSteps; comes += T) x.from = comes, x.to = comes + left, leg[count] = u8(k + (kLegs << 1)), step[count++] = x;
  }
  const Vec3 wrong = toRotation(way.aims * conjugate(s.q));
  const Swing is = orbit.at(b.phase), then = orbit.at(fract(b.phase + until * pace.rate));
  const Goes here{.up = s.p.y - floor_ - way.stands + is.up, .nose = is.pitch - dot(wrong, face.right), .tips = -dot(wrong, face.on), .yaws = -wrong.y,
                  .climbs = is_.y - way.climbs, .ahead = is_.z, .aside = is_.x, .noses = spin.x, .tipping = spin.z, .yawing = spin.y + way.turn};
  const Goes there{.up = then.up, .nose = then.pitch, .climbs = then.climbs, .ahead = dot(way.flow, face.on), .aside = dot(way.flow, face.right) + lean * then.climbs, .noses = then.turns};
  const Seer he{way.mass, way.tall, {a.inertia[0], a.inertia[1], a.inertia[2]}, habit.inward, lean, way.turn, saw.off, saw.offTurn, orbit.lifts, orbit.drives, orbit.noses};
  look(he, here, there, until, step, count, {habit.high, habit.goes, habit.side, habit.nose, habit.tips, habit.push, habit.along, habit.place}, better);
  for (u32 i = count; i-- > 0;) (leg[i] < kLegs ? now : next)[leg[i] & (kLegs - 1u)] = better[i];
}

// With `drawn` nothing is heavy: he goes exactly as he means to.
static void tick(Mind& mind, Body& b, const Anatomy& a, const Order& given, const Ground& g, f32 dt, Told* told, bool drawn, Up* who = nullptr) {
  const Model& m = a.model;
  const Habits& habit = mind.habit;
  b.runs = drawn ? given.wish.run : settle(b.runs, given.wish.gait == Gait::Gallop && b.leap.part == Air::None && b.fall.part == Feet::On ? given.wish.run : 0.f, .12f, dt);
  habitsAt(a, b.runs, mind.habit);
  if (!drawn && down(mind, b, a, given, g, dt, told, who)) return;
  const Jumping& jump = a.jumping;
  State& s = b.state;
  Work& w = mind.work;
  Pace& pace = mind.pace;
  Leap& leap = b.leap;
  const f32 weight = m.mass * kGravity;

  // 1. The gait, and where in its stride he is.
  Order o = given;
  if (drawn) b.yaw = o.yaw, b.turns = o.turn;
  else {
    // Where he looks he comes to by turning, step by step. Nobody faces about on the spot.
    const Vec3 on = rotate(s.q, {0, 0, -1});
    const auto round = [](f32 by) { return by - 2 * kPi * floor(by / (2 * kPi) + .5f); };
    const f32 is = atan2(on.x, -on.z), most = o.wish.gait == Gait::Halt ? .22f : .7f;
    // Nor does anybody lie in a turn at once. He leans into it over a stride or two, is late in it, and then makes up for that.
    const f32 fast = max(b.pace, 1.7f), tight = max(abs(o.turn), kCatchesUp / fast), wants = clamp(o.turn + 1.5f * round(o.yaw - b.yaw), -tight, tight);
    b.turns += clamp(wants - b.turns, -kLeansIn / fast * dt, kLeansIn / fast * dt), b.yaw += b.turns * dt;
    b.yaw = is + clamp(round(b.yaw - is), -most, most);
    o.yaw = b.yaw, o.turn = b.turns;
    // Whoever only wants to stand feels himself how the hill goes.
    if (o.wish.gait == Gait::Halt && o.slope == 0) {
      const Turf t = g.at(s.p.x, s.p.z);
      o.slope = -.8f * (t.normal.x * on.x + t.normal.z * on.z) / max(t.normal.y, .5f);
    }
  }
  if (!drawn && (o.wish.gait != Gait::Halt || b.gait != Gait::Halt)) {
    // He plans the stride that he can do now, and only a little faster or slower than he goes.
    const Frame ahead = facing(o.yaw);
    b.pace = settle(b.pace, s.speed[0] * ahead.on.x + s.speed[2] * ahead.on.z, .08f, dt);
    o.wish.speed = b.pace + clamp(o.wish.speed - b.pace, -habit.lead, habit.lead);
  } else b.pace = o.wish.speed;
  // Down through the gaits: at five metres a second nobody walks.
  if (!drawn && b.pace > 2.7f && (o.wish.gait == Gait::Walk || o.wish.gait == Gait::Halt)) o.wish.gait = Gait::Trot, o.wish.speed = b.pace - habit.lead;
  if (!drawn && b.pace > 4.2f && o.wish.gait == Gait::Trot && b.gait >= Gait::Canter && b.gait != Gait::Back) o.wish.gait = Gait::Canter;
  // Nobody stops out of a stride: he walks until all four stand where they carry him. And who is pushed away at the halt takes a step.
  if (!drawn && o.wish.gait == Gait::Halt && !b.square)
    o.wish.gait = b.pace < -.3f ? Gait::Back : Gait::Walk, o.wish.speed = b.pace * .5f, b.square = false;
  // Once a forefoot is down again he canters, only that his hind legs are still over the fence.
  const bool leaps = !drawn && (leap.part == Air::Push || leap.part == Air::Fly), clears = !drawn && leap.part == Air::Land;
  if (leaps || clears) {
    o.wish.gait = Gait::Canter, o.wish.lead = leap.lead, o.wish.speed = leap.speed, o.turn *= a.jumping.landTurns;
    leap.t += dt;
  }
  Pace asked = paceOf(o.wish);
  if (!drawn && !leaps && given.wish.gait == Gait::Halt && o.wish.gait != Gait::Halt) {
    // Whoever is pushed about where he would stand has no time for a slow walk: the next foot has to be there before he has fallen past it.
    const Vec3 slips{s.speed[0], 0, s.speed[2]};
    asked.rate = max(asked.rate, lerp(asked.rate, kHurry, clamp((length(slips) - .15f) / .45f, 0.f, 1.f)));
  }
  pace = change(b, asked, o.wish.gait, habit.change, dt, drawn);
  for (u32 k = 0; k < kLegs; k++) pace.lift[k] *= habit.lift;
  const f32 tall = a.height + a.centre.y, v = abs(o.wish.speed);
  mind.orbit.work(pace, m.mass, a.inertia[0], tall, habit.inward);
  if (o.phase >= 0) b.phase = o.phase;
  else b.phase = fract(b.phase + pace.rate * dt * (clears ? a.jumping.landHurries : 1.f) * (drawn || leaps ? 1.f : hurries(b, a, g, pace, mind.orbit, habit, abs(o.wish.speed))));
  const f32 T = pace.rate > 0 ? 1 / pace.rate : 1;
  Swing swing = mind.orbit.at(b.phase);
  const Frame face = facing(o.yaw);
  const Vec3 flow = face.on * o.wish.speed + face.right * o.drift;
  const f32 tip = atan2(o.wish.speed * o.turn, kGravity) + o.lean, falls = pace.gait == Gait::Halt ? 0.f : max(-o.slope, 0.f), stands = a.height - habit.low - habit.lower * v + swing.up - kCrouches * falls;
  if (leaps) swing = {}, swing.pitch = asin(clamp(rotate(s.q, {0, 0, -1}).y, -1.f, 1.f));  // what the feet make of it
  const Quat aims = Quat::around({0, 1, 0}, -o.yaw) * Quat::around({0, 0, -1}, tip) * Quat::around({1, 0, 0}, swing.pitch + atan2(o.slope, 1));
  if (o.led) b.x = o.x, b.z = o.z;
  else b.x += flow.x * dt, b.z += flow.z * dt;
  if (drawn) {
    s.p = {b.x, g.at(b.x, b.z).height + stands, b.z}, s.q = aims;
    const Vec3 on = flow + Vec3{0, swing.climbs + o.slope * o.wish.speed, 0}, turns = Vec3{0, -o.turn, 0} + face.right * swing.turns;
    for (u32 i = 0; i < 3; i++) s.speed[i] = on[int(i)], s.speed[i + 3] = turns[int(i)];
  } else if (!o.led) {
    // He does not run after a place that he has long lost.
    b.x = s.p.x + clamp(b.x - s.p.x, -.2f, .2f), b.z = s.p.z + clamp(b.z - s.p.z, -.2f, .2f);
  }
  const Leaper flat{weight, m.mass, a.inertia[0], tall, habit.inward};
  for (Spatial& p : w.pushed) p = {};
  mind.hand = {};
  place(m, s, w);
  // He knows what he carried a moment ago, and holds against it.
  if (who) w.pushed[kChest] = who->rider.bears, w.pushed[kHead] = who->rider.reins, ready(mind.astride, who->rider, who->anatomy, a, s, w, who->seat, b.leap.part == Air::Push || b.leap.part == Air::Fly, b.leap.part == Air::Land || (b.leap.part == Air::Fly && s.speed[1] < -.3f), dt);
  const Vec3 goes = speedAt(w, kChest, w.p[0]);
  if (!drawn) {
    b.lags = settle(b.lags, clamp(dot(flow - goes, face.on), -1.5f, 1.5f), habit.lagHalf, dt);
    const Vec3 is = toRotation(aims * conjugate(s.q));
    b.dips = settle(b.dips, dot(is, face.right), habit.lagHalf, dt), b.rolls = settle(b.rolls, dot(is, face.on), habit.lagHalf, dt);
  }

  // One stride ahead: how much harder each foot has to push, and where the next ones belong.
  Better better[kLegs], next[kLegs];
  const f32 trust = !drawn && !leaps && pace.gait != Gait::Halt && pace.rate > 0 ? (clears ? a.jumping.landSees : habit.sees) : 0.f;
  const f32 leansOn = trust > 0 ? habit.seesSide : 0.f, feels = trust > 0 ? habit.seesFeet : 0.f;
  if (trust > 0) sees(b, a, pace, habit, mind.orbit, w, face, {flow, aims, tip, o.turn, o.slope * o.wish.speed, stands, tall, m.mass, dt, g}, better, next);
  bool lands[kLegs] = {};
  // 2. The feet: who carries, and where the others go.
  f32 floor_ = 0, floors = 0;
  Turf turf[kLegs];
  Vec3 sole[kLegs];
  Bearer bears[kLegs];
  Spatial sum{};  // of what they give then
  bool bore = false;
  f32 want[kMaxDofs], speeds[kMaxDofs];
  for (u32 d = 0; d < m.dofs; d++) want[d] = speeds[d] = 0;
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const bool fore = isFore(k);
    Hoof& h = b.hoof[k];
    const u32 end = foot(l), up = fore ? u32(kChest) : u32(kPelvis);
    const Vec3 p = sole[k] = pointOn(w, end, soleOf(l));
    turf[k] = g.at(p.x, p.z);
    const f32 above = min(pointOn(w, end, l.toe).y, pointOn(w, end, l.heel).y) - turf[k].height;
    h.since += dt;
    // At the halt one foot after the other may step to where it carries him better.
    const bool halts = pace.gait == Gait::Halt, steps = halts && b.lifts && b.steps == i32(k);
    // Over a fence each foot has its own time: `mine` once it is about the leap, and not yet about the canter before it.
    const f32 wait = leap.from[k] - leap.t;
    const bool mine = leaps && !(leap.part == Air::Push && !isFore(k) && wait > 0 && h.bears);
    const f32 runs = halts ? kStep : mine && !h.bears ? max(h.since + wait, .05f) : T * (1 - pace.stays[k]);
    const auto flies = [&](f32 later) { return steps ? min((h.since + later) / kStep, 1.f) : mine ? (h.bears ? -1.f : clamp((h.since + later) / (leap.part == Air::Push ? runs : max(runs - (leap.part == Air::Fly && fore ? kStretched : .04f), .05f)), 0.f, 1.f)) : swinging(pace, k, b.phase + pace.rate * later); };
    const f32 stand = steps && (h.bears || h.since < kStep) ? -1.f : mine ? (wait > 0 || (h.since < .1f && !h.bears) ? -1.f : min(-wait / (leap.to[k] - leap.from[k]), h.bears ? 1.f : .5f)) : standing(pace, k, b.phase);
    const Vec3 nose = rotate(w.q[end], {0, 0, -1});
    const f32 tilt = asin(clamp(nose.y, -1.f, 1.f));
    const f32 air_ = steps && h.bears ? 0.f : flies(0), lasts = mine ? leap.to[k] - leap.from[k] : pace.stays[k] * T;
    // Whatever carries him in good time carries him, even if its stride has it a little later.
    const bool presses = h.down && h.since > .06f && air_ > .35f && h.load > 1500;
    if (drawn) {
      if (stand >= 0 && !h.bears) h.bears = true, h.at = p, h.since = stand * lasts;
    } else if (!h.bears && !h.early && (stand >= 0 || air_ > .8f || presses) && (h.down || above < .004f) && abs(tilt) < .8f) h.bears = true, h.at = p, h.since = 0, lands[k] = true;
    if (lands[k] && !leaps && pace.gait >= Gait::Trot && pace.gait != Gait::Back) {
      // It came sooner or later than its stride has it: the stride goes by the foot, a little.
      const f32 off = pace.lands[k] - b.phase;
      b.phase = fract(b.phase + kAnswers * (off - floor(off + .5f)) + 1);
    }
    // It carries for as long as this gait has it carry, from when it came down. Whoever stood before goes by the gait.
    f32 far = halts ? .5f : h.since > 1.5f * lasts || drawn ? stand : h.since / lasts;
    const bool over = steps ? h.since > .2f : mine ? far >= 1 : !halts && (drawn ? stand < 0 : stand >= 0 ? far >= 1 && stand > .7f : air_ < .7f && (far < 0 || far >= 1 || air_ > .25f));
    // Or the ground has gone from under him, and he cannot reach it any more.
    const bool gone = !drawn && !h.down && h.since > .05f && above > .03f;
    if (h.bears && (over || gone)) h.bears = false, h.early = stand >= 0, h.at = p, h.off = p - w.centre, h.tilt = tilt, h.since = 0, h.from = max(air_, 0.f);
    if (stand < 0) h.early = false;
    far = clamp(far, 0.f, 1.f);
    floor_ += turf[k].height, floors += 1.f;

    const bool caught = !h.bears && !h.early && h.down && h.since > .04f && (stand < 0 ? flies(0) < .8f : true);
    h.trip = caught ? min(h.trip + 2.4f * dt, .20f) : max(h.trip - .9f * dt, 0.f);
    f32 sinks = 0, left = 0;
    if (h.bears) {
      // The fetlock sinks as far as its sinews need to carry the push. The rest of the leg makes up for it.
      const f32* n = a.fetlock[fore];
      const f32 load = habit.sinew > 0 ? h.pulls : (fore ? .105f : .085f) * max(dot(h.plan, turf[k].normal), 0.f), more = load - n[0];
      sinks = clamp(more > 0 ? (sqrt(n[1] * n[1] + 4 * n[2] * more) - n[1]) / (2 * n[2]) : more / n[1], -.35f, .75f);
    } else {
      // Where it comes down: so that his middle is over it, or as far before it as it should be, halfway through.
      const f32 air = flies(0);
      left = h.early && stand >= 0 ? runs : stand >= 0 || air < 0 ? 0.f : (1 - air) * runs;
      const Frame then = facing(o.yaw + o.turn * left);
      const Vec3 off = goes - flow;
      // A foot that stands for long has to stand where he will be by then, or he falls away from it.
      const f32 stays = mine ? lasts : pace.stays[k] * T, under = mine ? leap.stands[k] : pace.under[k];
      const f32 long_ = halts ? .3f : pace.gait == Gait::Walk || pace.gait == Gait::Back ? .5f * pace.stays[k] * T : 0.f;
      Vec3 at = w.centre + goes * left + then.on * (under - kShortens * falls) + then.right * (sideOf(k) * pace.track - habit.outside * tan(tip) * tall) + flow * (halts ? 0.f : .5f * stays) + face.on * (max(habit.catches, habit.catchesSlow * long_) * dot(off, face.on)) + face.right * (max(habit.catchesAside, 1.1f * long_) * dot(off, face.right)) + face.on * (habit.dipFoot * b.dips - habit.lagFoot * b.lags) - face.right * (habit.rollFoot * b.rolls);
      at += face.on * (feels * next[k].placeOn) + face.right * (feels * next[k].placeAside);
      if (mine) at = w.centre + goes * left + face.on * (under + .5f * stays * dot(goes, face.on)) + face.right * (sideOf(k) * pace.track + (.5f * stays * (leap.part == Air::Fly ? jump.landAside : 1.f) + .05f * jump.aside) * dot(goes, face.right));
      at.y = g.at(at.x, at.z).height;
      if (!mine && !halts) {
        // No farther than the leg goes, or it comes down stretched and drags the hoof over the ground. What the hill takes him
        // up or down goes on, what the stride does is over halfway.
        const Vec3 hip = w.p[l.first] + goes * left - Vec3{0, .5f * (goes.y - o.slope * o.wish.speed) * left, 0};
        const f32 longest = kLongest * l.stands, high = hip.y - at.y, far_ = sqrt(max(longest * longest - high * high, 0.f)), is = dot(at - hip, face.on);
        at += face.on * (clamp(is, -far_, far_) - is);
      }
      h.to = at;
    }
    // The hoof lies as the hill does.
    const f32 lies = -asin(clamp(dot(turf[k].normal, face.on), -.6f, .6f));
    // Where his joints belong now, and where at the end of the tick: that is how fast they should go.
    f32* wish = want + l.dof;
    for (u32 i = 0; i < l.count; i++) wish[i] = b.want[l.dof + i];
    for (u32 n = 0; n < 2; n++) {
      Aim aim;
      f32 tucks = 0;
      Vec3 to = p;
      f32 toTilt = tilt, fold = 0;
      const f32 later = n ? dt : 0.f;
      if (h.bears) {
        // Once it stands it stays where it is, and where it does not touch it reaches for the ground.
        if (drawn || above > .01f) to = {h.at.x, turf[k].height - (drawn ? 0.f : .02f + .5f * later), h.at.z}, toTilt = lies;
      } else {
        const f32 air = flies(later), done = h.early && stand >= 0 ? 0.f : stand >= 0 || air < 0 ? 1.f : air;
        const f32 part = clamp((done - h.from) / max(1 - h.from, .05f), 0.f, 1.f), q = gently(part);
        // It swings under him, seen from himself: at the end it already goes back, though not as fast as the ground.
        const f32 r = part, rr = r * r, on = rr * (3 - 2 * r), early = r * (1 - r) * (1 - r), late = rr * r * (r - 1);
        const Vec3 ends = h.to - w.centre - goes * left;
        const f32 way = length(flow) * runs, leaves = 1.1f / max(way, 1.1f), comes = habit.comes * habit.comesWay / max(way, habit.comesWay);
        to = w.centre + goes * later + h.off + (ends - h.off) * on - goes * (runs * (leaves * early + comes * late));
        to.y = lerp(h.at.y, h.to.y, q) + pace.lift[k] * arch(part);
        // Stretched out in good time, and from then on it comes down with him: a leg that is still on its way folds under him.
        if (leaps && leap.part == Air::Fly && fore) {
          const f32 rest = max(wait - later, 0.f);
          to.y += max((.5f * kGravity * rest - goes.y - kGravity * later) * rest, 0.f) * smoothstep(0.f, 1.f, part);
        }
        fold = arch(clamp(part / .92f, 0.f, 1.f)) * min(pace.lift[k] / .22f, 1.6f);
        toTilt = h.tilt * (1 - gently(min(part / .7f, 1.f))) - habit.toes * fold * (fore ? 1.05f : .85f) + lies * gently(min(part / .7f, 1.f));
        if ((leaps && leap.part == Air::Fly) || (clears && !fore)) tucks = smoothstep(.02f, .16f, h.since) * smoothstep(jump.opened, jump.opens, (!clears ? wait : stand >= 0 && !h.early ? 0.f : fract(pace.lands[k] - b.phase + 1) * T) - later);
        // Late, it feels for the ground. Tipped over, the hoof reaches lower than the middle of its sole.
        if (stand >= 0 && !h.early && h.trip <= 0) to.y -= .03f + .6f * (min(stand * pace.stays[k] * T, .06f) + later);
        else to.y += h.trip + .075f * abs(sin(toTilt));
      }
      // Into the frame of what carries the leg. If the leg carries it, the trunk goes as it should, else as it does.
      const f32 own = h.bears && !leaps ? lerp(habit.own, 1.f, trust) : 1.f;
      const Vec3 spins = lerp(Vec3{0, -o.turn, 0} + face.right * swing.turns, w.moves[up].w, own);
      const Vec3 from = w.p[0], glides = lerp(flow + Vec3{0, swing.climbs + o.slope * o.wish.speed, 0}, goes, own);
      const Quat q = integrate(w.q[up], spins, later);
      const Vec3 root = w.p[up] + (glides + cross(spins, w.p[up] - from)) * later + rotate(q, m.link[l.first].at);
      aim.sole = rotateBack(q, to - root);
      aim.tilt = toTilt - asin(clamp(rotate(q, {0, 0, -1}).y, -1.f, 1.f));
      for (u32 i = 0; i < l.count; i++) aim.pose[i] = 0, aim.loose[i] = 1.f;
      if (fore) {
        aim.pose[kKnee] = -1.35f * fold, aim.pose[kElbow] = .55f * fold, aim.pose[kShoulder] = .12f * fold, aim.pose[kForeFetlock] = -.45f * fold;
        aim.loose[kBlade] = .22f, aim.loose[kShoulder] = .35f, aim.loose[kElbow] = 1, aim.loose[kKnee] = h.bears ? .05f : .6f;
        aim.loose[kForeFetlock] = h.bears ? 0 : .15f;
      } else {
        aim.pose[kStifle] = -.75f * fold, aim.pose[kHock] = .68f * fold, aim.pose[kHindFetlock] = -.45f * fold;
        aim.loose[kHip] = 1, aim.loose[kStifle] = .8f, aim.loose[kHock] = .5f;
        aim.loose[kHindFetlock] = h.bears ? 0 : .15f;
      }
      f32 now[kMostJoints];
      for (u32 i = 0; i < l.count; i++) now[i] = wish[i];
      if (h.bears) now[l.count - 2] = aim.pose[l.count - 2] = sinks;
      reach(a, k, aim, now, n ? 2 : 4);
      for (u32 i = 0; i < l.count; i++) {
        if (tucks > 0) now[i] = lerp(now[i], (fore ? kForeTuck : kHindTuck)[i], min(tucks * (fore ? jump.tuckFore : jump.tuckHind), 1.f));
        if (n) speeds[l.dof + i] = clamp((now[i] - wish[i]) / dt, -28.f, 28.f);
        else wish[i] = now[i];
      }
    }

    // What it should give.
    Bearer& x = bears[k];
    x.arm = p - w.p[0], x.normal = turf[k].normal, x.grip = min(turf[k].grip, h.holds) * .8f, x.most = weight * 3.2f;
    // A leg that is nearly straight has nothing left to push with. The others have to know it.
    const f32 far_ = length(p - w.p[l.first]) / l.stands, has = 1 - smoothstep(kStraight, kSpent, far_);
    x.most *= has;
    if (h.bears && b.tone > .2f && above < .06f) {
      const f32 push = halts ? 1.f : bearing(far), gives = weight * pace.bears[k] * push * has;
      if (mine) {
        const Push2 f = pushOf(flat, leap.up[pairOf(leap, k)], leap.on[pairOf(leap, k)], far, dot(p - w.centre, face.on));
        x.asks = Vec3{0, f.up, 0} + face.on * f.on, x.ready = (habit.ready + push) * jump.ready;
        continue;
      }
      const f32 way = dot(p - w.centre, face.on) - pace.under[k];
      x.asks = gives * (Vec3{0, 1, 0} + face.on * (pace.drives[k] - habit.inward * way / tall) + face.right * tan(tip));
      x.ready = habit.ready + push;
      if (trust > 0) {
        const Vec3 goes_ = gives * (Vec3{0, 1, 0} + face.on * (pace.drives[k] - habit.inward * way / tall) - face.right * (dot(p - w.centre, face.right) / max(w.centre.y - turf[k].height, .7f)));
        f32* more = b.saw.more[k];
        const Vec3 is = goes_ * (1 + more[0] + better[k].up) + (face.on * (more[1] + better[k].on) + face.right * (more[2] + better[k].aside)) * gives;
        // What he needs in every stride becomes a habit.
        more[0] = clamp(settle(more[0], more[0] + better[k].up, habit.learns, dt), -.15f, .3f), more[1] = clamp(settle(more[1], more[1] + better[k].on, habit.learns, dt), -.3f, .3f), more[2] = clamp(settle(more[2], more[2] + better[k].aside, habit.learns, dt), -.2f, .2f);
        sum.v += is, sum.w += cross(x.arm, is), bore = true;
        x.asks = lerp(x.asks, is, trust);
      }
    }
  }
  if (!drawn) leaping(b, a, o, pace, w, lands, sole, face, flat, floor_ / floors, dt);
  // How far each foot is from where it should carry him.
  f32 worst = 0;
  i32 which = -1;
  bool all = true;
  Vec3 middle{};
  f32 stood = 0;
  for (u32 k = 0; k < kLegs; k++) {
    const Vec3 off = sole[k] - w.centre - face.on * pace.under[k] - face.right * (sideOf(k) * pace.track);
    const f32 far = length(Vec3{off.x, 0, off.z});
    if (b.hoof[k].bears && far > worst) worst = far, which = i32(k);
    all &= b.hoof[k].bears;
    if (b.hoof[k].bears && !(b.lifts && b.steps == i32(k))) middle += off, stood += 1.f;
  }
  const f32 aside = dot(goes, face.right);
  b.square = pace.gait == Gait::Halt ? abs(b.pace) < .45f && abs(aside) < .30f && worst < .34f : abs(b.pace) < .30f && abs(aside) < .20f && worst < .24f;
  if (pace.gait != Gait::Halt || (b.steps >= 0 && b.hoof[b.steps].bears && b.hoof[b.steps].since < .2f)) b.steps = -1;
  if (all) b.rests += dt;
  else b.rests = 0;
  if (pace.gait == Gait::Halt && !drawn && all && b.rests > .12f && worst > (b.rests > .8f ? .07f : .13f)) b.steps = which, b.lifts = false, b.rests = 0;
  if (pace.gait == Gait::Halt && !drawn && !o.led && stood > 0) {
    // At the halt his weight belongs over the middle of his feet, and off the one that is about to step.
    Vec3 over = middle / stood;
    if (b.steps >= 0) {
      const u32 k = u32(b.steps);
      over -= face.right * (sideOf(k) * habit.aside) + face.on * ((isFore(k) ? 1.f : -1.f) * habit.ahead);
      if (!b.lifts && b.rests > .22f && (length(Vec3{over.x, 0, over.z}) < .02f || b.rests > .5f)) b.lifts = true;
    }
    b.x = s.p.x + clamp(over.x, -.1f, .1f), b.z = s.p.z + clamp(over.z, -.1f, .1f);
  }
  floor_ /= floors;

  // 3. The neck, the head and the back.
  const f32 low = clamp(v / 14, 0.f, 1.f) * .30f - .16f * o.frame;
  // As he comes down he keeps his head up, and does not let it go down with his forehand.
  const f32 nose_ = asin(clamp(rotate(s.q, {0, 0, -1}).y, -1.f, 1.f)), neck_ = clears ? nose_ : swing.pitch, lifts_ = (leaps || clears) && nose_ < 0 ? kHeadUp : .55f;
  want[9] = -low - lifts_ * neck_, want[10] = -.55f * o.bend, want[11] = 0;
  want[12] = -.10f * clamp(v / 14, 0.f, 1.f) - .25f * o.frame, want[13] = .5f * low - .30f * o.frame - .3f * neck_;
  want[7] = -.10f * o.bend;
  if (pace.gait == Gait::Canter || pace.gait == Gait::Gallop) {
    // Hips forward as the first hind foot comes down, back as the last one leaves: that makes both of them longer.
    const u32 first = o.wish.lead < 0 ? kRightHind : kLeftHind, last = first ^ 2u;
    const f32 leaves = fract(pace.lands[last] - pace.lands[first] + 1) + pace.stays[last], u = fract(b.phase - pace.lands[first] + .02f + 1);
    want[6] = habit.tucks * cos(kPi * (u < leaves ? u / leaves : 1 + (u - leaves) / (1 - leaves)));
  }

  // 4. How his trunk should move.
  const f32 slope = o.slope, height = floor_ + stands;
  const Vec3 wrong = toRotation(aims * conjugate(s.q)), turns = Vec3{0, -o.turn, 0} + face.right * swing.turns;
  const Vec3 spin{s.speed[3], s.speed[4], s.speed[5]};
  f32 accel[kMaxDofs];
  const f32 firm = pace.gait == Gait::Halt ? 9.f : habit.goFirm, stops = pace.gait == Gait::Halt ? 6.f : habit.goStop;
  Vec3 lift = {firm * (b.x - s.p.x) + stops * (flow.x - goes.x), habit.upFirm * (height - s.p.y) + habit.upStop * (swing.climbs + slope * o.wish.speed - goes.y) + swing.rises, firm * (b.z - s.p.z) + stops * (flow.z - goes.z)};
  // In a turn the push leans in with him: sideways he goes in and out as he goes up and down, and in the air nothing holds him.
  const f32 aslant = tan(tip);
  lift += face.right * (aslant * (kGravity + swing.rises + stops * swing.climbs + firm * swing.up)) + face.on * (swing.ahead + habit.lagPush * b.lags);
  // Far off he comes back at a pace that he can stop again: a foot pushes only while it stands, and not to every side.
  const f32 hangs = dot(wrong, face.right), quick = kNods * habit.turnStop / habit.turnFirm;
  Vec3 roll = habit.turnFirm * (wrong + face.right * (clamp(hangs, -quick, quick) - hangs)) + habit.turnStop * (turns - spin) + face.right * swing.spins;
  for (u32 d = 6; d < m.dofs; d++) {
    const f32 fast = d < a.leg[0].dof ? clamp((want[d] - b.want[d]) / dt, -28.f, 28.f) : speeds[d];
    accel[d] = clamp((fast - b.goes[d]) / dt, -420.f, 420.f);
    b.goes[d] = fast, b.want[d] = want[d];
  }
  if (drawn) {
    for (u32 d = 6; d < m.dofs; d++) s.angle[d] = b.want[d] = want[d], s.speed[d] = b.goes[d];
    for (u32 i = 1.f; i < m.links; i++)
      if (m.link[i].joint == Joint::Ball) s.turn[i] = Quat::fromRotation({want[m.link[i].dof], want[m.link[i].dof + 1], want[m.link[i].dof + 2]});
    for (u32 k = 0; k < kLegs; k++) b.hoof[k].plan = bears[k].asks, b.hoof[k].down = b.hoof[k].bears;
    return;
  }
  // A leg that carries follows from the trunk. Only what is in the air is thrown ahead by itself.
  for (u32 k = 0; k < kLegs; k++)
    if (b.hoof[k].bears)
      for (u32 i = 0; i < a.leg[k].count; i++) accel[a.leg[k].dof + i] = 0;
  for (u32 i = 0; i < 3; i++) accel[i] = lift[int(i)], accel[i + 3] = roll[int(i)];

  // 5. The pushes that come to that, and the torques that come to the pushes.
  f32 torque[kMaxDofs];
  wants(m, s, w, {accel, m.dofs}, {torque, m.dofs});
  Spatial all_{{torque[3], torque[4], torque[5]}, {torque[0], torque[1], torque[2]}};
  if (leaps) {
    // Up, ahead and over he goes as his legs throw him. The rest keeps him straight.
    Spatial asks{};
    for (const Bearer& x : bears) if (x.ready > 0) asks.v += x.asks, asks.w += cross(x.arm, x.asks);
    all_.v += face.on * dot(asks.v - all_.v, face.on), all_.v.y = asks.v.y;
    all_.w += face.right * dot(asks.w - all_.w, face.right) + face.on * ((jump.straight - 1) * dot(all_.w, face.on));
  }
  // What his legs swing about in the air is in the first of the two, and what the whole of him needs over the stride in the other.
  if (bore) {
    const Vec3 more = sum.v - all_.v, turn = sum.w - all_.w, nods = face.right * dot(turn, face.right), sways = face.right * dot(more, face.right);
    all_.v += (more - sways) * trust + sways * leansOn, all_.w += nods * trust + (turn - nods) * leansOn;
  }
  // No leg gives more than its muscles hold as it stands and moves now. A joint that is at its stop needs none. Fetlock and
  // hoof hang on their long sinews.
  constexpr u32 kHeld = 5;
  Bearer::Bound bounds[kLegs][kHeld];
  for (u32 k = 0; k < kLegs; k++) {
    Bearer& x = bears[k];
    if (x.ready <= 0) continue;
    x.bounds = bounds[k];
    const Limb& l = a.leg[k];
    for (u32 i = 0; i + 2 < l.count; i++) {
      const u32 d = l.dof + i;
      const Range& r = a.range[d];
      const f32 speed = .5f * (s.speed[d] + b.goes[d]), angle = s.angle[d];
      const f32 most = angle > r.most - .05f ? 1e6f : r.forth * b.tone * hill(speed, r.fast), least = angle < r.least + .05f ? -1e6f : -r.back * b.tone * hill(-speed, r.fast);
      bounds[k][x.count++] = {cross(w.axis[d].w, x.arm) + w.axis[d].v, min(torque[d] - kStrains * most, 0.f), max(torque[d] - kStrains * least, 0.f)};
    }
  }
  Spatial left = spread(bears, kLegs, all_, weight, tall, habit.softPush, habit.softTurn);
  left.v += Vec3{torque[0], torque[1], torque[2]} - all_.v, left.w += Vec3{torque[3], torque[4], torque[5]} - all_.w;
  // What the feet cannot give he does not get: his trunk goes otherwise, and the joints have to know.
  if (b.fall.helps > 0) {
    mind.hand = handOf(left, weight, min(1.f, 2 * b.fall.helps / kHelps)), left.v -= mind.hand.v, left.w -= mind.hand.w;
    b.fall.helps = max(b.fall.helps - dt, 0.f);
  }
  lift -= left.v / m.mass;
  const Quat own = s.q;
  const Vec3 l_ = rotateBack(own, left.w);
  roll -= rotate(own, {l_.x / a.inertia[0], l_.y / a.inertia[1], l_.z / a.inertia[2]});
  for (u32 i = 0; i < 3; i++) accel[i] = lift[int(i)], accel[i + 3] = roll[int(i)];
  wants(m, s, w, {accel, m.dofs}, {torque, m.dofs});
  for (u32 k = 0; k < kLegs; k++) {
    const u32 end = m.last(foot(a.leg[k]));
    b.hoof[k].plan = lerp(b.hoof[k].plan, bears[k].gives, .3f);
    const Spatial f{cross(bears[k].arm, bears[k].gives), bears[k].gives};
    for (u32 t = 0; t <= m.depth[end]; t++) {
      const u32 d = m.path[end][t];
      torque[d] -= dot(w.axis[d].w, f.w) + dot(w.axis[d].v, f.v);
    }
    f32& pulls = b.hoof[k].pulls;
    pulls = b.hoof[k].bears ? lerp(pulls, max(-torque[a.leg[k].dof + a.leg[k].count - 2u], 0.f), habit.sinew) : 0.f;
  }

  if (trust > 0) {
    Spatial f{};
    for (const Bearer& x : bears) f.v += x.gives, f.w += cross(x.arm - (w.centre - w.p[0]), x.gives);
    const Vec3 t = rotateBack(s.q, f.w), turn_ = rotate(s.q, {t.x / a.inertia[0], t.y / a.inertia[1], t.z / a.inertia[2]});
    b.saw.gave = Vec3{dot(f.v, face.right), f.v.y, dot(f.v, face.on)} / m.mass - Vec3{0, kGravity, 0}, b.saw.gaveTurn = {dot(turn_, face.right), turn_.y, dot(turn_, face.on)}, b.saw.has = true;
    for (u32 k = 0; k < kLegs; k++) {
      if (!lands[k]) continue;
      const Vec3 at = sole[k] - w.centre;
      f32 &on = b.saw.on[!isFore(k)], &aside_ = b.saw.aside[!isFore(k)];
      on = clamp(on + .3f * (dot(at, face.on) - b.saw.at[k].z - feels * next[k].placeOn), -.3f, .3f), aside_ = clamp(aside_ + .3f * (dot(at, face.right) - b.saw.at[k].x - feels * next[k].placeAside), -.15f, .15f);
    }
  } else b.saw = {};

  // 6. The muscles.
  muscles(mind, b, a, torque);

  // 7. What becomes of it.
  const f32 strained = moves(mind, b, a, g, turf, torque, o, dt, who);
  if (told) {
    place(m, s, w);
    told->centre = w.centre, told->goes = momentum(m, w).v / m.mass;
    told->off = length(left.v) / weight, told->strain = strained / f32(m.dofs - 6), told->rounds = mind.solver.rows();
  }
}
void step(Room& room, Body& b, const Anatomy& a, const Order& o, const Ground& g, f32 dt, Told* told, Up* up) { tick(mindIn(room), b, a, o, g, dt, told, false, up); }

void enters(Room& room, Body& b, const Anatomy& a, const Order& o, f32 x, f32 z, const Ground& g, u32 from, u32 to) {
  const f32 dt = 1.f / 120, back = f32(kEnters) * dt;
  if (from == 0) {
    // Backwards along the way he has come, and then along it.
    const auto goes = [&](f32 yaw) { const Frame f = facing(yaw); return f.on * o.wish.speed + f.right * o.drift; };
    Vec3 at{x, 0, z};
    for (u32 i = kEnters; i-- > 0;) at -= goes(o.yaw - o.turn * f32(kEnters - i) * dt) * dt;
    place(b, a, at.x, at.z, o.yaw - o.turn * back, g);
    if (o.phase >= 0) b.phase = fract(o.phase - paceOf(o.wish).rate * back + 1000);
  }
  Order was = o;
  was.led = false, was.phase = -1;
  for (u32 i = from; i < min(to, kEnters); i++) {
    was.yaw = o.yaw - o.turn * f32(kEnters - 1 - i) * dt;
    tick(mindIn(room), b, a, was, g, dt, nullptr, true);
  }
}
void enter(Room& room, Body& b, const Anatomy& a, const Order& o, f32 x, f32 z, const Ground& g) { enters(room, b, a, o, x, z, g, 0, kEnters); }

void take(Body& b, const Anatomy& a, const State& now, f32 tips) {
  b = {};
  b.state = now;
  b.gait = Gait::Canter, b.square = false;
  const Vec3 on = rotate(now.q, {0, 0, -1}), goes{now.speed[0], now.speed[1], now.speed[2]};
  b.x = now.p.x, b.z = now.p.z, b.yaw = atan2(on.x, -on.z), b.pace = on.x * goes.x + on.z * goes.z;
  for (u32 d = 6; d < a.model.dofs; d++) b.want[d] = now.angle[d];
  for (u32 i = 1.f; i < a.model.links; i++) {
    if (a.model.link[i].joint != Joint::Ball) continue;
    const Vec3 is = toRotation(now.turn[i]);
    for (u32 j = 0; j < 3; j++) b.want[a.model.link[i].dof + j] = is[int(j)];
  }
  for (Hoof& h : b.hoof) h.since = .2f;
  if (tips == 0) return;
  const Vec3 rolls = on * tips - Vec3{0, 1, 0} * (.4f * tips);
  for (u32 k = 0; k < 3; k++) b.state.speed[3 + k] += rolls[int(k)];
  b.fall.part = Feet::Falls, b.fall.side = tips < 0 ? -1.f : 1.f, b.fall.rests = 1.2f, b.fall.flies = 1.f;
}
}  // namespace eq::horse
