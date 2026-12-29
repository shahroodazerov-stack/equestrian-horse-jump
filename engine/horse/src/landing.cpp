#include "horse/landing.h"
#include "horse/through.h"
#include "mind.h"

namespace eq::horse {
namespace {
constexpr f32 kStays = .5f, kLongest = 1.4f;   // s on the ground before the riding has him again, at the least and at the most
constexpr f32 kFlies = .13f;                   // s before he touches from when on he moves by his own strength
constexpr f32 kInStep = .06f;                  // of a stride: so near to the stride of the riding he may go over into it
constexpr f32 kGoesOver = .3f, kLets = .16f;   // s that this takes, and that it takes when he goes down
constexpr f32 kFar = .5f, kFarLost = .3f;       // s longer for each metre that he is away from where the riding has him
constexpr f32 kHastens = 20;                   // 1/s
constexpr f32 kHurries = .3f;                  // of his stride that he is faster or slower to come into step
constexpr f32 kCatches = 1.2f;                 // 1/s: how he makes up for the way that he has lost
constexpr f32 kBrings = .3f;                    // m/s that he is faster than the riding just before he touches
constexpr f32 kPulls = 4.f, kOn = 2.5f, kBack = 4.f, kAside = 1.f;  // 1/s, m/s2 at the most along his way, against it and across it: what helps him with that
constexpr f32 kSteep = .37f, kFlat = .17f, kLevels = .7f;    // sine of his nose below the level as he comes down, and how much of what he hangs over is taken away
constexpr f32 kTurnsMost = 2.1f, kTurnsLeast = 1.5f;        // rad/s, nose down
constexpr f32 kHangs = .42f;                                // rad that his nose hangs after a drop
constexpr f32 kReaches = .75f;                              // m from his middle to where his forefeet will touch
constexpr f32 kDips = .12f, kTips = .7f;                    // sine and rad/s: how much steeper, and faster nose down, the heaviest comes than the lightest
constexpr f32 kUnder = .8f, kTipsMost = 2.4f;               // m from his middle down to where a pole has him, and rad/s
constexpr u32 kAtOnce = 12;                                 // ticks of his canter in one of `nears`: together they cost about as much as one of the jump
void plane(const void*, f32, f32, Turf& t) { t.height = 0, t.normal = {0, 1, 0}; }
void wades(void* self, const Anatomy& a, Work& w, f32 dt) {
  Landing& l = *static_cast<Landing*>(self);
  l.wet = soaks({{{-99, -9, -99}, {99, l.deep, 99}}}, a, w, dt);
}
Order orderOf(const Landing& l, f32 speed) {
  Order o;
  // Fast he gallops, with what he has learned for that.
  o.wish.gait = l.flight.speed > 7.8f ? Gait::Gallop : Gait::Canter, o.wish.speed = speed, o.wish.lead = l.flight.lead;
  if (o.wish.gait == Gait::Gallop) o.wish.run = clamp((l.flight.speed - 7) / 6, 0.f, 1.f);
  return o;
}
// He has gone further wrong than a horse who will find his feet. In a turn he leans.
bool lost(const Body& b, const Anatomy& a, f32 leans) {
  const Vec3 right = rotate(b.state.q, {1, 0, 0}), on = rotate(b.state.q, {0, 0, -1});
  return b.fall.part != Feet::On || abs(right.y - leans) > .46f || abs(on.y) > .68f || b.state.p.y < .6f * a.height;
}
// Now and then he jumps askew, and then he would come down badly. As long as nobody sees him he is put as he comes down well: the nose down but not
// too much, level across, turning no faster than legs can stop. His forefeet stay as high as they were.
void poses(State& s) {
  const Vec3 on = rotate(s.q, {0, 0, -1}), right = rotate(s.q, {1, 0, 0});
  const f32 nose = clamp(on.y, -kSteep, -kFlat) - on.y, rolls = -kLevels * right.y;
  s.q = normalize(Quat::around(right, nose) * Quat::around(on, -rolls) * s.q);
  s.p.y -= kReaches * nose;
  s.speed[3] = clamp(s.speed[3], -kTurnsMost, -kTurnsLeast), s.speed[5] *= 1 - kLevels;
}
// Heavy on his forehand, or with a pole between his legs, he comes down steeper than he would have.
void tips(State& s, const Anatomy& a, const Rides& r) {
  const f32 more = clamp(r.heavy, 0.f, 1.f) - kEven, on = rotate(s.q, {0, 0, -1}).y, nose = clamp(on - kDips * more, -kSteep, -.8f * kFlat) - on;
  s.q = normalize(Quat::around(rotate(s.q, {1, 0, 0}), nose) * s.q), s.p.y -= kReaches * nose;
  s.speed[3] = max(s.speed[3] - kTips * more, -kTipsMost);
}
void holds(State& s, const Anatomy& a, f32 knock) {
  s.speed[3] = max(s.speed[3] - kUnder * knock / a.inertia[0], -kTipsMost), s.speed[2] += knock / a.model.mass;
}
// How he was `t` seconds before `then`: nothing holds him in the air, and his legs begin to move from rest.
void before(const Model& m, const State& then, f32 t, f32 leads, State& s) {
  s = then;
  if (t <= 0) return;
  const Vec3 goes{then.speed[0], then.speed[1], then.speed[2]}, spins{then.speed[3], then.speed[4], then.speed[5]};
  s.p = then.p - goes * t - Vec3{0, .5f * kGravity * t * t, 0}, s.speed[1] += kGravity * t;
  s.q = integrate(then.q, spins, -t);
  const f32 far = t - .5f * t * t / leads, still = 1 - t / leads;
  for (u32 i = 1; i < m.links; i++) {
    const Link& l = m.link[i];
    const f32* v = then.speed + l.dof;
    if (l.joint == Joint::Ball) s.turn[i] = integrate(then.turn[i], {v[0], v[1], v[2]}, -far);
    else if (l.joint == Joint::Hinge) s.angle[l.dof] = then.angle[l.dof] - v[0] * far;
  }
  for (u32 i = 6; i < kMaxDofs; i++) s.speed[i] *= still;
}
// The farther he is behind the riding the longer it takes, or the picture would throw him there. If it has begun and shall be over sooner, it goes on
// from where it is, and faster.
void ebbs(Landing& l, bool lost) {
  const f32 fades = (lost ? kLets : kGoesOver) + (lost ? kFarLost : kFar) * min(sqrt(square(l.off.x) + square(l.off.z)), 1.f);
  if (l.part != Lands::Ebbs) l.part = Lands::Ebbs, l.from = l.seen, l.t = 0, l.fades = fades, l.haste = l.hastens = 1;
  else l.hastens = max(l.hastens, l.fades / fades);
  l.lost |= lost;
}
}  // namespace

State stands(const Landing& l, f32 along, f32 across) {
  State s = l.body.state;
  const Frame f = facing(l.yaw);
  const Vec3 rises = f.on * along + f.right * across, at{l.ride.x, 0, l.ride.z};
  const Quat tips = Quat::between({0, 1, 0}, normalize(Vec3{-rises.x, 1, -rises.z}));
  s.p = at + rotate(tips, s.p - at), s.q = normalize(tips * s.q);
  const Vec3 goes = rotate(tips, Vec3{s.speed[0], s.speed[1], s.speed[2]}), spins = rotate(tips, Vec3{s.speed[3], s.speed[4], s.speed[5]});
  for (int i = 0; i < 3; i++) s.speed[i] = goes[i], s.speed[i + 3] = spins[i];
  return s;
}

void leaves(Landing& l) {
  if (l.part > Lands::Waits) ebbs(l, true);
  else l.part = Lands::No, l.seen = 0;
}

void jumps(Room&, Landing& l, const Anatomy&, const Flight& flight) {
  l = {};
  l.flight = flight, l.part = Lands::Jumps;
  l.treads.lies(flight.on, flight.wet), l.treads.studs = flight.studs;
}

bool nears(Room& room, Landing& l, const Anatomy& a, f32 dt) {
  if (l.part != Lands::Jumps) return false;
  Body& b = l.body;
  Order o = orderOf(l, l.flight.speed);
  if (l.comes < kEnters) {
    // Until just before the first forefoot of the last stride comes down.
    const Pace pace = paceOf(o.wish);
    o.phase = fract(min(pace.lands[kLeftFore], pace.lands[kRightFore]) + .97f);
    enters(room, b, a, o, 0, 0, l.treads.under({plane, &l, {}}), l.comes, l.comes + kAtOnce), l.comes += kAtOnce;
    return true;
  }
  l.t += dt;
  // How high he would have to go to come down like that, as if the fence were made for it.
  if (b.leap.part == Air::None) o.fence = {.high = clamp(.5f * square(l.flight.sinks) / kGravity + .25f, .5f, 1.5f), .ahead = .01f};
  Told told;
  step(room, b, a, o, l.treads.under({plane, &l, {}}), dt, &told);
  if (b.fall.part != Feet::On || l.t > 2 || (b.leap.part != Air::Fly && told.goes.y > 0 && b.leap.part == Air::Land)) return l.part = Lands::No, false;
  if (b.leap.part != Air::Fly || told.goes.y > 0) return true;
  // At the top of it he gets the height and the speed of the riding. Nobody sees it.
  if (l.ride.y == 0) {
    const f32 falls = l.flight.sinks / kGravity, is = max(b.leap.whole - b.leap.t, .01f);
    b.state.p.y += .5f * kGravity * (falls * falls - is * is), l.ride.y = 1;
    b.state.speed[0] -= told.goes.x, b.state.speed[2] -= told.goes.z + l.flight.speed;
    // Down a drop he falls longer than he has jumped for, and turns his nose down more slowly.
    if (falls > is + .1f) b.state.speed[3] = clamp((-kHangs - asin(rotate(b.state.q, {0, 0, -1}).y)) / falls, -3.f, 1.f);
    return true;
  }
  f32 left = 9;
  for (u32 k : {u32(kLeftFore), u32(kRightFore)}) left = min(left, b.leap.from[k] - b.leap.t);
  if (left > kFlies) return true;
  poses(b.state);
  l.part = Lands::Waits, l.t = 0, l.ride = b.state.p;
  return false;
}

void lands(Room& room, Landing& l, const Anatomy& a, const Rides& ride, f32 dt) {
  if (l.part < Lands::Waits) return;
  Body& b = l.body;
  if (l.part == Lands::Waits) {
    // The riding slows him down as he leaves the ground, and not at all as he lands. He is not to be seen yet: he comes with some of what the ground
    // will take from him.
    const f32 comes = ride.speed + kBrings;
    b.state.speed[2] -= comes - l.flight.speed, l.flight.speed = comes;
    tips(b.state, a, ride);
    l.part = Lands::Falls, l.t = 0, l.then = b.state;
    l.leads = eq::floor(clamp(ride.left - kFlies, 0.f, kMeets - kFlies) / dt) * dt, l.whole = l.leads + kFlies, l.ride -= facing(l.yaw).on * (ride.speed * l.leads);
  }
  l.clock += dt;
  if (l.part == Lands::Falls && l.leads > 0) {
    l.t += dt;
    const f32 t = l.leads - l.t;
    before(a.model, l.then, t, l.leads, b.state);
    l.ride += facing(l.yaw).on * (ride.speed * dt), l.seen = smoothstep(0.f, l.whole, l.clock);
    const Vec3 off = b.state.p - l.ride;
    l.off = {dot(off, facing(l.yaw).right), 0, -dot(off, facing(l.yaw).on)};
    if (t < .5f * dt) holds(b.state, a, ride.knock), l.leads = l.t = 0;
    return;
  }
  const bool falls = l.part == Lands::Falls;
  if (l.part == Lands::Ebbs) l.haste += (l.hastens - l.haste) * kHastens * dt;
  l.t += l.part == Lands::Ebbs ? dt * l.haste : dt;
  if (ride.lead && !falls) l.flight.lead = ride.lead;
  const f32 speed = ride.speed, turn = falls ? 0 : ride.turn;
  Order o = orderOf(l, falls ? speed : speed + clamp(kCatches * l.off.z, -.8f, 1.2f));
  o.turn = turn, o.yaw = l.yaw += turn * dt;
  l.ride += facing(l.yaw).on * (speed * dt);
  f32 away = 0;
  if (l.part >= Lands::Stands && b.leap.part == Air::None && ride.rate > 0) {
    away = fract(ride.phase - b.phase + 1.5f) - .5f;
    const f32 most = kHurries * ride.rate * dt;
    b.phase = fract(b.phase + clamp(away, -most, most) + 1);
  }
  Ground ground = l.treads.under({plane, &l, {}});
  l.deep = ride.deep, l.wet = 0;
  if (l.deep > 0) ground.holds = wades, ground.around = &l;
  step(room, b, a, o, ground, dt);
  const Frame f = facing(l.yaw);
  const Vec3 off = b.state.p - l.ride;
  if (falls && (b.leap.part != Air::Fly)) l.part = Lands::Stands, l.t = 0;
  // Also while he falls: he comes a little faster than the riding, and is 3 cm ahead of it when he touches.
  l.off = {dot(off, f.right), 0, -dot(off, f.on)};
  // What he can't make up for with his legs in so short a time. It pulls at all of him alike, as if the ground fell away a little ahead:
  // his feet stay where they stand.
  if (l.part >= Lands::Stands && b.leap.part == Air::None) {
    const Vec3 is{b.state.speed[0], 0, b.state.speed[2]};
    const Vec3 by = f.on * clamp(kPulls * (speed - dot(is, f.on) + l.off.z), -kBack, kOn) - f.right * clamp(kPulls * (dot(is, f.right) + l.off.x), -kAside, kAside);
    b.state.speed[0] += by.x * dt, b.state.speed[2] += by.z * dt;
  }
  if (lost(b, a, -sin(atan2(b.pace * turn, kGravity)))) ebbs(l, true);
  else if (l.part == Lands::Stands && b.leap.part == Air::None && (ride.soon || l.t > kLongest || (l.t > kStays && abs(away) < kInStep))) ebbs(l, false);
  if (l.part < Lands::Ebbs) l.seen = smoothstep(0.f, l.whole, l.clock);
  else l.seen = l.from * (1 - smoothstep(0.f, l.fades, l.t));
  if (l.part == Lands::Ebbs && l.t >= l.fades) l.part = Lands::No, l.seen = 0;
}
}  // namespace eq::horse
