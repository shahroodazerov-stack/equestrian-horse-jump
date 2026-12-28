#include "horse/body.h"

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
  b.state.q = Quat::around({0, 1, 0}, -yaw);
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
constexpr f32 kLongest = 1.04f;  // of a leg, in heights at which it stands. Quite straight it has 1.11
constexpr f32 kHurry = 1.1f;     // strides a second when he has to catch himself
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
    const f32 up = sqrt(2 * kGravity * max(p.top - l.tall - .5f * p.nose, .05f)), goesOn = now.on * ((jump.hind + jump.hindStays) * stay + jump.pair + up / kGravity);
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
    if (p.part == Air::Land && p.gone[k]) continue;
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
      p.part = Air::Land;
      const u32 is = lands[trail] ? trail : lead;
      const f32 by = p.t - p.from[is];
      for (u32 k = 0; k < kLegs; k++) p.from[k] += by - p.t, p.to[k] += by - p.t;
      for (u32 k = 0; k < kLegs; k++) p.had[k] = lands[k], p.gone[k] = p.next[k] = false;
      p.t = 0;
      p.up[0] = p.up[1] = 1.6f, p.on[0] = p.on[1] = -.1f;
    }
  }
  if (p.part == Air::Land) {
    // The forelegs catch him, the hind legs come under him and send him on, and with the next step of a foreleg he canters.
    const f32 T = 1 / max(pace.rate, .5f);
    for (u32 k = 0; k < kLegs; k++) {
      if (p.gone[k] && isFore(k) && lands[k]) {
        b.phase = b.stride.lands[k];
        p.part = Air::None;
        return;
      }
      if (!p.gone[k] || p.next[k]) continue;
      p.next[k] = true;
      const f32 stay = p.to[k] - p.from[k], air = T * (1 - pace.stays[k]);
      p.from[k] = p.t + (isFore(k) ? max(air * .8f, p.from[other(out)] + (jump.landNext + (k == lead ? jump.landSecond : 0.f)) * stay - p.t) : air), p.to[k] = p.from[k] + pace.stays[k] * T;
      p.stands[k] = pace.under[k];
    }
  }
  if (p.part != Air::Push && p.part != Air::Land) return;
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
  Need need;
  if (p.part == Air::Push) need = {p.top, 0, p.speed, p.nose, jump.folds * (p.falls - p.nose) / p.whole, true};
  else need = {l.tall + jump.landUp, jump.landClimbs, p.speed, -jump.landNose, jump.landTurns, false};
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

// With `drawn` nothing is heavy: he goes exactly as he means to.
static void tick(Mind& mind, Body& b, const Anatomy& a, const Order& given, const Ground& g, f32 dt, Told* told, bool drawn, Up* who = nullptr) {
  if (!drawn && down(mind, b, a, given, g, dt, told, who)) return;
  const Model& m = a.model;
  const Habits& habit = mind.habit;
  b.runs = drawn ? given.wish.run : settle(b.runs, given.wish.gait == Gait::Gallop && b.leap.part == Air::None ? given.wish.run : 0.f, .12f, dt);
  habitsAt(a, b.runs, mind.habit);
  const Jumping& jump = a.jumping;
  State& s = b.state;
  Work& w = mind.work;
  Pace& pace = mind.pace;
  Leap& leap = b.leap;
  const f32 weight = m.mass * kGravity;

  // 1. The gait, and where in its stride he is.
  Order o = given;
  if (!drawn) {
    // Where he looks he comes to by turning, step by step. Nobody faces about on the spot.
    const Vec3 on = rotate(s.q, {0, 0, -1});
    const f32 is = atan2(on.x, -on.z), most = o.wish.gait == Gait::Halt ? .22f : .7f, by = o.yaw - is, round = by - 2 * kPi * floor(by / (2 * kPi) + .5f);
    if (abs(round) > most) o.yaw = is + clamp(round, -most, most);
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
  if (!drawn && b.pace > 5.4f && o.wish.gait == Gait::Trot && b.gait >= Gait::Canter && b.gait != Gait::Back) o.wish.gait = Gait::Canter;
  // Nobody stops out of a stride: he walks until all four stand where they carry him. And who is pushed away at the halt takes a step.
  if (!drawn && o.wish.gait == Gait::Halt && !b.square)
    o.wish.gait = b.pace < -.3f ? Gait::Back : Gait::Walk, o.wish.speed = b.pace * .5f, b.square = false;
  const bool leaps = !drawn && leap.part != Air::None;
  if (leaps) {
    o.wish.gait = Gait::Canter, o.wish.lead = leap.lead, o.wish.speed = leap.speed, o.turn *= .3f;
    leap.t += dt;
  }
  Pace to = paceOf(o.wish);
  if (!drawn && !leaps && given.wish.gait == Gait::Halt && o.wish.gait != Gait::Halt) {
    // Whoever is pushed about where he would stand has no time for a slow walk: the next foot has to be there before he has fallen past it.
    const Vec3 slips{s.speed[0], 0, s.speed[2]};
    to.rate = max(to.rate, lerp(to.rate, kHurry, clamp((length(slips) - .15f) / .45f, 0.f, 1.f)));
  }
  pace = change(b, to, o.wish.gait, habit.change, dt, drawn);
  for (u32 k = 0; k < kLegs; k++) pace.lift[k] *= habit.lift;
  if (o.phase >= 0) b.phase = o.phase;
  else b.phase = fract(b.phase + pace.rate * dt);
  const f32 T = pace.rate > 0 ? 1 / pace.rate : 1;
  const f32 tall = a.height + a.centre.y, v = abs(o.wish.speed);
  mind.orbit.work(pace, m.mass, a.inertia[0], tall, habit.inward);
  Swing swing = mind.orbit.at(b.phase);
  const Frame face = facing(o.yaw);
  const Vec3 flow = face.on * o.wish.speed + face.right * o.drift;
  const f32 tip = atan2(o.wish.speed * o.turn, kGravity) + o.lean, stands = a.height - habit.low - habit.lower * v + swing.up;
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
  if (who) w.pushed[kChest] = who->rider.bears, w.pushed[kHead] = who->rider.reins, ready(mind.astride, who->rider, who->anatomy, a, s, w, who->seat, dt);
  const Vec3 goes = speedAt(w, kChest, w.p[0]);
  if (!drawn) {
    b.lags = settle(b.lags, clamp(dot(flow - goes, face.on), -1.5f, 1.5f), habit.lagHalf, dt);
    const Vec3 is = toRotation(aims * conjugate(s.q));
    b.dips = settle(b.dips, dot(is, face.right), habit.lagHalf, dt), b.rolls = settle(b.rolls, dot(is, face.on), habit.lagHalf, dt);
  }

  bool lands[kLegs] = {};
  // 2. The feet: who carries, and where the others go.
  f32 floor_ = 0, floors = 0;
  Turf turf[kLegs];
  Vec3 sole[kLegs];
  Bearer bears[kLegs];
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
    if (drawn) {
      if (stand >= 0 && !h.bears) h.bears = true, h.at = p, h.since = stand * lasts;
    } else if (!h.bears && !h.early && (stand >= 0 || air_ > .8f) && (h.down || above < .004f) && abs(tilt) < .8f) h.bears = true, h.at = p, h.since = 0, lands[k] = true;
    // It carries for as long as this gait has it carry, from when it came down. Whoever stood before goes by the gait.
    f32 far = halts ? .5f : h.since > 1.5f * lasts || drawn ? stand : h.since / lasts;
    const bool over = steps ? h.since > .2f : mine ? far >= 1 : !halts && (drawn ? stand < 0 : stand >= 0 ? far >= 1 && stand > .7f : air_ < .7f && (far < 0 || far >= 1 || air_ > .25f));
    // Or the ground has gone from under him, and he cannot reach it any more.
    const bool gone = !drawn && !h.down && h.since > .05f && above > .03f;
    if (h.bears && (over || gone)) h.bears = false, h.early = stand >= 0, h.at = p, h.off = p - w.centre, h.tilt = tilt, h.since = 0, h.from = max(air_, 0.f);
    if (stand < 0) h.early = false;
    far = clamp(far, 0.f, 1.f);
    floor_ += turf[k].height, floors += 1;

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
      Vec3 at = w.centre + goes * left + then.on * under + then.right * (sideOf(k) * pace.track - habit.outside * tan(tip) * tall) + flow * (halts ? 0.f : .5f * stays) + face.on * (max(habit.catches, habit.catchesSlow * long_) * dot(off, face.on)) + face.right * (max(habit.catchesAside, 1.1f * long_) * dot(off, face.right)) + face.on * (habit.dipFoot * b.dips - habit.lagFoot * b.lags) - face.right * (habit.rollFoot * b.rolls);
      if (mine) at = w.centre + goes * left + face.on * (under + .5f * stays * dot(goes, face.on)) + face.right * (sideOf(k) * pace.track + (.5f * stays + .05f * jump.aside) * dot(goes, face.right));
      at.y = g.at(at.x, at.z).height;
      if (!mine && !halts) {
        // No farther than the leg goes, or it comes down stretched and drags the hoof over the ground.
        const Vec3 hip = w.p[l.first] + goes * left - Vec3{0, .5f * goes.y * left, 0};
        const f32 longest = kLongest * l.stands, high = hip.y - at.y, far_ = sqrt(max(longest * longest - high * high, 0.f)), is = dot(at - hip, face.on);
        at += face.on * (clamp(is, -far_, far_) - is);
      }
      h.to = at;
    }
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
        if (drawn || above > .01f) to = {h.at.x, turf[k].height - (drawn ? 0.f : .02f + .5f * later), h.at.z}, toTilt = 0;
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
        toTilt = h.tilt * (1 - gently(min(part / .7f, 1.f))) - habit.toes * fold * (fore ? 1.05f : .85f);
        if (leaps && (leap.part == Air::Fly || (!fore && leap.part == Air::Land))) tucks = (fore ? smoothstep(.02f, .16f, h.since) : smoothstep(.04f, .22f, h.since)) * smoothstep(jump.opened, jump.opens, wait - later);
        // Late, it feels for the ground. Tipped over, the hoof reaches lower than the middle of its sole.
        if (stand >= 0 && !h.early && h.trip <= 0) to.y -= .03f + .6f * (min(stand * pace.stays[k] * T, .06f) + later);
        else to.y += h.trip + .075f * abs(sin(toTilt));
      }
      // Into the frame of what carries the leg. If the leg carries it, the trunk goes as it should, else as it does.
      const f32 own = h.bears && !leaps ? habit.own : 1.f;
      const Vec3 spins = lerp(Vec3{0, -o.turn, 0} + face.right * swing.turns, w.moves[up].w, own);
      const Vec3 from = w.p[0], glides = lerp(flow + Vec3{0, swing.climbs + o.slope * o.wish.speed, 0}, goes, own);
      const Quat q = integrate(w.q[up], spins, later);
      const Vec3 root = w.p[up] + (glides + cross(spins, w.p[up] - from)) * later + rotate(q, m.link[l.first].at);
      aim.sole = rotateBack(q, to - root);
      aim.tilt = toTilt - asin(clamp(rotate(q, {0, 0, -1}).y, -1.f, 1.f));
      for (u32 i = 0; i < l.count; i++) aim.pose[i] = 0, aim.loose[i] = 1;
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
    x.arm = p - w.p[0], x.normal = turf[k].normal, x.grip = turf[k].grip * .8f, x.most = weight * 3.2f;
    if (h.bears && b.tone > .2f && above < .06f) {
      const f32 push = halts ? 1.f : bearing(far), gives = weight * pace.bears[k] * push;
      if (mine) {
        const Push2 f = pushOf(flat, leap.up[pairOf(leap, k)], leap.on[pairOf(leap, k)], far, dot(p - w.centre, face.on));
        x.asks = Vec3{0, f.up, 0} + face.on * f.on, x.ready = (habit.ready + push) * jump.ready;
        continue;
      }
      const f32 way = dot(p - w.centre, face.on) - pace.under[k];
      x.asks = gives * (Vec3{0, 1, 0} + face.on * (pace.drives[k] - habit.inward * way / tall) + face.right * tan(tip));
      x.ready = habit.ready + push;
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
    if (b.hoof[k].bears && !(b.lifts && b.steps == i32(k))) middle += off, stood += 1;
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
  want[9] = -low - .55f * swing.pitch, want[10] = -.55f * o.bend, want[11] = 0;
  want[12] = -.10f * clamp(v / 14, 0.f, 1.f) - .25f * o.frame, want[13] = .5f * low - .30f * o.frame - .3f * swing.pitch;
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
  Vec3 roll = habit.turnFirm * wrong + habit.turnStop * (turns - spin) + face.right * swing.spins;
  for (u32 d = 6; d < m.dofs; d++) {
    const f32 fast = d < a.leg[0].dof ? clamp((want[d] - b.want[d]) / dt, -28.f, 28.f) : speeds[d];
    accel[d] = clamp((fast - b.goes[d]) / dt, -420.f, 420.f);
    b.goes[d] = fast, b.want[d] = want[d];
  }
  if (drawn) {
    for (u32 d = 6; d < m.dofs; d++) s.angle[d] = b.want[d] = want[d], s.speed[d] = b.goes[d];
    for (u32 i = 1; i < m.links; i++)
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

void enter(Room& room, Body& b, const Anatomy& a, const Order& o, f32 x, f32 z, const Ground& g) {
  constexpr u32 ticks = 240;
  const f32 dt = 1.f / 120, back = f32(ticks) * dt;
  Order was = o;
  was.led = false, was.phase = -1;
  // Backwards along the way he has come, and then along it.
  const auto goes = [&](f32 yaw) { const Frame f = facing(yaw); return f.on * o.wish.speed + f.right * o.drift; };
  Vec3 from{x, 0, z};
  for (u32 i = ticks; i-- > 0;) from -= goes(o.yaw - o.turn * f32(ticks - i) * dt) * dt;
  place(b, a, from.x, from.z, o.yaw - o.turn * back, g);
  if (o.phase >= 0) b.phase = fract(o.phase - paceOf(o.wish).rate * back + 1000);
  for (u32 i = 0; i < ticks; i++) {
    was.yaw = o.yaw - o.turn * f32(ticks - 1 - i) * dt;
    tick(mindIn(room), b, a, was, g, dt, nullptr, true);
  }
}

void take(Body& b, const Anatomy& a, const State& now, f32 tips) {
  b = {};
  b.state = now;
  b.gait = Gait::Canter, b.square = false;
  const Vec3 on = rotate(now.q, {0, 0, -1}), goes{now.speed[0], now.speed[1], now.speed[2]};
  b.x = now.p.x, b.z = now.p.z, b.pace = on.x * goes.x + on.z * goes.z;
  for (u32 d = 6; d < a.model.dofs; d++) b.want[d] = now.angle[d];
  for (u32 i = 1; i < a.model.links; i++) {
    if (a.model.link[i].joint != Joint::Ball) continue;
    const Vec3 is = toRotation(now.turn[i]);
    for (u32 j = 0; j < 3; j++) b.want[a.model.link[i].dof + j] = is[int(j)];
  }
  for (Hoof& h : b.hoof) h.since = .2f;
  if (tips == 0) return;
  const Vec3 rolls = on * tips - Vec3{0, 1, 0} * (.4f * tips);
  for (u32 k = 0; k < 3; k++) b.state.speed[3 + k] += rolls[int(k)];
  b.fall.part = Feet::Falls, b.fall.side = tips < 0 ? -1.f : 1.f, b.fall.rests = 1.2f, b.fall.flies = 1;
}
}  // namespace eq::horse
