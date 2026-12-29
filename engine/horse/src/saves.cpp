#include "horse/saves.h"
#include "mind.h"

namespace eq::horse {
namespace {
constexpr f32 kLeans = .25f;    // of his weight to a side at the most: nobody can keep his feet in a tighter turn, so he goes wide
constexpr f32 kLeast = .7f, kLongest = 3, kCalm = .35f;   // s: before that nobody can tell, after that he has it, and so long he has to go well
// A muscle at the end of its strength gives about three quarters of what it gave fresh.
constexpr f32 kTires = .25f;
void plane(const void* self, f32, f32 z, Turf& t) {
  const Save& s = *static_cast<const Save*>(self);
  t.height = -s.slope * z, t.normal = normalize(Vec3{0, 1, s.slope});
}
Order orderOf(Gait gait, f32 speed, f32 turn, f32 slope, f32 phase, i32 lead) {
  Order o;
  const f32 most = kLeans * kGravity / max(speed, 1.f);
  turn = clamp(turn, -most, most);
  o.wish.gait = gait, o.wish.speed = speed, o.wish.lead = lead, o.turn = turn, o.slope = slope, o.phase = phase;
  o.wish.run = gait == Gait::Gallop ? clamp((speed - 7) / 6, 0.f, 1.f) : 0.f;
  return o;
}
// He comes into his stride, and in the last of these ticks the blow comes.
void comes(Room& room, Save& s, const Anatomy& a) {
  const Blow& blow = s.blow;
  const u32 to = min(s.comes + kEnters / kBehind, kEnters);
  enters(room, s.body, a, orderOf(blow.gait, blow.speed, blow.turn, blow.slope, blow.phase, blow.lead), 0, 0, s.treads.under({plane, &s, {}}), s.comes, to);
  s.comes = to, s.late++;
  if (!ready(s)) return;
  s.treads.slick[blow.leg] = blow.slides, s.back = blow.back;
  State& is = s.body.state;
  const State before = is;
  const Vec3 spin = rotate(is.q, Vec3{1, 0, 0} * -blow.dives + Vec3{0, 0, -1} * blow.tips);
  for (int k = 0; k < 3; k++) is.speed[3 + k] += spin[k];
  // He sat there before the blow came: with the speed that the horse then had.
  if (s.rides) {
    mount(s.rider, usualRider(), a, before, s.seat);
    s.rider.tone = .35f + .65f * clamp(s.sits.well, 0.f, 1.f);
    for (u32 k = 0; k < 2; k++) s.rider.foot[k] = s.sits.foot[k];
  }
}
Ends goesOn(Room& room, Save& s, const Anatomy& a, const Goes& goes, f32 dt);
}  // namespace

void trips(Save& s, const Blow& blow, const Sits& sits) {
  s = {};
  s.blow = blow, s.sits = sits, s.comes = 0;
  s.treads.lies(blow.on, blow.wet), s.treads.studs = blow.studs, s.slope = blow.slope, s.leg = blow.leg, s.lead = blow.lead, s.ends = Ends::Open;
  s.pace = blow.speed, s.strong = 1 - kTires * clamp(blow.tired, 0.f, 1.f);
  s.rides = sits.there, s.seat = sits.seat;
}
Ends saves(Room& room, Save& s, const Anatomy& a, const Goes& goes, f32 dt) {
  if (s.ends != Ends::Open) return s.ends;
  if (!ready(s)) {
    comes(room, s, a);
    return s.ends;
  }
  goesOn(room, s, a, goes, dt);
  if (s.late > 0) s.late--, goesOn(room, s, a, goes, dt);
  return s.ends;
}
namespace {
Ends goesOn(Room& room, Save& s, const Anatomy& a, const Goes& goes, f32 dt) {
  if (s.ends != Ends::Open) return s.ends;
  Body& b = s.body;
  s.t += dt;
  Order o = orderOf(b.gait, goes.speed, goes.turn, s.slope * cos(s.yaw), -1, s.lead);
  o.yaw = s.yaw += o.turn * dt;
  const Hoof& h = b.hoof[s.leg];
  if (s.back > 0 && !h.down && h.since > .04f) o.knock[s.leg] = facing(s.yaw).on * -s.back, s.back = 0;
  if (goes.seat) s.seat = *goes.seat;
  Up who{s.rider, usualRider(), s.seat};
  const bool sat = s.rides && s.rider.on;
  if (b.fall.part == Feet::On) b.tone = s.strong;
  step(room, b, a, o, s.treads.under({plane, &s, {}}), dt, nullptr, sat ? &who : nullptr);
  if (sat && !s.rider.on) s.off = dot(s.rider.state.p - b.state.p, rotate(b.state.q, {1, 0, 0})) < 0 ? -1.f : 1.f;
  if (h.down) s.treads.slick[s.leg] = max(s.treads.slick[s.leg] - dt, 0.f);
  const State& is = b.state;
  const Vec3 up = rotate(is.q, {0, 1, 0}), on = rotate(is.q, {0, 0, -1});
  s.pace = lerp(s.pace, length(Vec3{is.speed[0], 0, is.speed[2]}), min(1.f, 6 * dt));
  // Once the picture is on its way back to the riding he has his feet: to throw him down from there would throw him about as well.
  if (b.fall.part != Feet::On && s.ebbs <= 0) return s.ends = Ends::Fell;
  const bool well = up.y > .95f && abs(on.y - s.slope) < .24f && is.p.y + s.slope * is.p.z > .84f * a.height && s.back <= 0;
  s.calm = well ? s.calm + dt : 0;
  if (s.ebbs > 0 || (s.t > kLeast && s.calm > kCalm) || s.t > kLongest) s.ebbs += dt;
  if (s.ebbs > kEbbs) s.ends = Ends::Saved;
  return s.ends;
}
}  // namespace
f32 seen(const Save& s) {
  if (s.ends != Ends::Open) return s.ends == Ends::Fell ? 1.f : 0.f;
  // Over a quarter of a second, and with no jerk at either end: what lies between the two is thrown across in that time.
  const f32 u = clamp(s.t / .36f, 0.f, 1.f);
  return u * u * u * (10 - u * (15 - 6 * u)) * (1 - smoothstep(0.f, kEbbs, s.ebbs));
}
}  // namespace eq::horse
