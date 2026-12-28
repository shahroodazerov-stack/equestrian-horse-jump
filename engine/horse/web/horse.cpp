// web/engine/horse.ts is the other side of this.
#include "core/memory.h"
#include "horse/rig.h"
#include "horse/through.h"
#include "horse/treads.h"
using namespace eq;
using namespace eq::horse;

namespace {
// What script writes before a step, numbers only: Asked in web/engine/horse.ts has the same order.
struct Asked {
  f32 gait, speed, lead, run, spring, yaw, turn, drift, lean, slope, phase, bend, frame;
  f32 led, x, z;
  f32 high, ahead;                // the next fence
  f32 seat;                       // how far the rider stands in the stirrups, below nought: nobody rides
  f32 fold;                       // and how far he leans forward, radians
  f32 floor, east, south, grip;   // the ground: how high it is at nought, and how it rises
  f32 soil, wet;                  // 1 and more: which of phys::Footing, the first is turf, and 0 dry to 1 soaked. Nought: hard rubber
  f32 knock[kLegs][3], shove[3];  // N s in the next tick only
};
// And what it reads after one.
struct Tells {
  f32 centre[3], goes[3], off, strain, fallen, phase;
  f32 hoof[kLegs][5];             // where it is in the picture, N that it carries, m/s that it slides
  f32 hide[4];                    // where the ground presses on the rest of him, the middle of it, and N
};
struct Here {
  Asked asked;
  Tells tells;
  Rigged rig, before;             // `before`: the drawn horse a moment earlier, for eq_horse_take
  State handed;                   // and one from the riding: sim/world/saves.h, for eq_horse_hand
  // From here on script knows nothing.
  Body body;
  State was, shown;
  Rider rider;
  Seat seat;
  Work work;
  Room room;
  Treads treads;
  f32 soil, wet;                  // what the treads know of it
  Through around;
  Block block[8];
  u32 blocks;
};
f32 highOf(const Asked& a, f32 x, f32 z) { return a.floor + a.east * x + a.south * z; }
void turf(const void* self, f32 x, f32 z, Turf& t) {
  const Asked& a = static_cast<const Here*>(self)->asked;
  t.height = highOf(a, x, z), t.grip = a.grip, t.normal = normalize(Vec3{-a.east, 1, -a.south});
}
Order orderOf(const Asked& a) {
  Order o;
  o.wish.gait = Gait(clamp(i32(a.gait), 0, i32(Gait::Back))), o.wish.speed = a.speed, o.wish.lead = a.lead < 0 ? -1 : 1, o.wish.run = a.run, o.wish.spring = a.spring;
  o.yaw = a.yaw, o.turn = a.turn, o.drift = a.drift, o.lean = a.lean, o.slope = a.slope, o.phase = a.phase, o.bend = a.bend, o.frame = a.frame;
  o.led = a.led > 0, o.x = a.x, o.z = a.z, o.fence.high = a.high, o.fence.ahead = a.ahead;
  for (u32 k = 0; k < kLegs; k++) o.knock[k] = {a.knock[k][0], a.knock[k][1], a.knock[k][2]};
  o.shove = {a.shove[0], a.shove[1], a.shove[2]};
  return o;
}
f32 yawOf(const State& s) { const Vec3 on = rotate(s.q, {0, 0, -1}); return eq::atan2(on.x, -on.z); }
Ground groundOf(Here& h) {
  const Ground g = h.around.under({turf, &h, {h.block, h.blocks}});
  const i32 kind = i32(h.asked.soil) - 1;
  if (kind < 0 || kind >= phys::footings) return g;
  if (h.soil != h.asked.soil || h.wet != h.asked.wet) h.treads.lies(phys::Footing(kind), h.asked.wet), h.soil = h.asked.soil, h.wet = h.asked.wet;
  return h.treads.under(g);
}
}  // namespace

EQ_EXPORT Here* eq_horse_make() {
  Here* h = memory::heap(MemTag::Horse).make<Here>(1).data;
  h->asked.phase = -1, h->asked.seat = -1, h->asked.spring = .4f, h->asked.lead = 1, h->asked.grip = .9f;
  return h;
}
EQ_EXPORT void eq_horse_free(Here* h) { memory::heap(MemTag::Horse).free(h, sizeof(Here)); }
// In the middle of what he is asked to do, or at the halt.
EQ_EXPORT void eq_horse_enter(Here* h, f32 x, f32 z) {
  const Anatomy& a = warmblood();
  const Order o = orderOf(h->asked);
  if (o.wish.gait == Gait::Halt) place(h->body, a, x, z, o.yaw, groundOf(*h));
  else enter(h->room, h->body, a, o, x, z, groundOf(*h));
  h->rider.on = false;
  if (h->asked.seat >= 0) h->seat.rises = h->asked.seat, h->seat.lean = h->asked.fold, mount(h->rider, usualRider(), a, h->body.state, h->seat);
  h->was = h->body.state;
}
// He takes over from the drawn horse: rig as it is, before as it was `seconds` ago. v: where all of him goes. tips: rad/s to the right with which he falls, or nought.
EQ_EXPORT void eq_horse_take(Here* h, f32 seconds, f32 vx, f32 vy, f32 vz, f32 tips) {
  const Anatomy& a = warmblood();
  State now;
  posed(h->rig, a, now);
  if (seconds > 0) posed(h->before, a, h->was), hurries(a.model, h->was, now, seconds);
  now.speed[0] = vx, now.speed[1] = vy, now.speed[2] = vz;
  take(h->body, a, now, tips);
  h->rider.on = false, h->was = now;
}
// `handed` is how the riding has him now, there beginning at nought. Here he is at x, y, z and turned by yaw more.
EQ_EXPORT void eq_horse_hand(Here* h, f32 x, f32 y, f32 z, f32 yaw) {
  State& to = h->body.state;
  h->was = to, to = h->handed;
  const Quat turn = Quat::around({0, 1, 0}, -yaw);
  to.p = {x, y + h->handed.p.y, z}, to.q = turn * h->handed.q;
  const Vec3 goes = rotate(turn, Vec3{to.speed[0], to.speed[1], to.speed[2]}), spins = rotate(turn, Vec3{to.speed[3], to.speed[4], to.speed[5]});
  for (u32 i = 0; i < 3; i++) to.speed[i] = goes[int(i)], to.speed[i + 3] = spins[int(i)];
}
// Between the last two that were handed over, and then `body` of that and the rest of the drawn horse in rig: 0 only the drawn one.
EQ_EXPORT void eq_horse_mix(Here* h, f32 share, f32 body) {
  const Anatomy& a = warmblood();
  State drawn, his;
  posed(h->rig, a, drawn);
  between(a.model, h->was, h->body.state, share, his);
  between(a.model, drawn, his, body, h->shown);
  rigged(h->shown, a, h->work, h->rig.y, h->rig);
}
// He has lost, and falls from where he was handed over.
EQ_EXPORT void eq_horse_fall(Here* h) {
  const State now = h->body.state, was = h->was;
  take(h->body, warmblood(), now, 0);
  h->body.fall.part = Feet::Falls, h->body.fall.side = rotate(now.q, {1, 0, 0}).y < 0 ? 1.f : -1.f, h->body.fall.rests = 1.2f;
  h->rider.on = false, h->was = was;
}
// Another place, or once more from the beginning: nobody has trodden the ground there yet.
EQ_EXPORT void eq_horse_clear(Here* h) { h->blocks = 0, h->around.clear(), h->treads = {}, h->soil = 0; }
EQ_EXPORT void eq_horse_block(Here* h, f32 x, f32 y, f32 z, f32 yaw, f32 across, f32 up, f32 along) {
  if (h->blocks < 8) h->block[h->blocks++] = {{x, y, z}, yaw, {across, up, along}};
}
// The twigs of a brush fence whose middle stands on x, y, z: they give way from `firm` up to `high`, metres.
EQ_EXPORT void eq_horse_brush(Here* h, f32 x, f32 y, f32 z, f32 yaw, f32 wide, f32 deep, f32 high, f32 firm) {
  const Quat q = Quat::around({0, 1, 0}, -yaw);
  h->around.brush({.at = {{x, y, z}, {q.x, q.y, q.z, q.w}}, .wide = wide, .deep = deep, .high = high, .firm = firm});
}
// Still water between two corners, its surface at y. The ground goes on under it.
EQ_EXPORT void eq_horse_water(Here* h, f32 x0, f32 z0, f32 x1, f32 z1, f32 y) { h->around.water({{{min(x0, x1), y - 9, min(z0, z1)}, {max(x0, x1), y, max(z0, z1)}}}); }
EQ_EXPORT void eq_horse_step(Here* h, f32 dt) {
  Told t;
  h->was = h->body.state;
  h->seat.rises = max(h->asked.seat, 0.f), h->seat.lean = h->asked.fold;
  Up up{h->rider, usualRider(), h->seat};
  step(h->room, h->body, warmblood(), orderOf(h->asked), groundOf(*h), dt, &t, h->rider.on ? &up : nullptr);
  h->around.after(dt);
  for (auto& k : h->asked.knock) k[0] = k[1] = k[2] = 0;
  for (f32& x : h->asked.shove) x = 0;
  // Who gets up stands as he stands, and does not turn at once to where he once was going.
  if (h->body.fall.part != Feet::On) h->asked.yaw = h->body.fall.part == Feet::Rises ? h->body.fall.yaw : yawOf(h->body.state);
  Tells& o = h->tells;
  for (u32 k = 0; k < kLegs; k++) o.hoof[k][3] = h->body.hoof[k].load, o.hoof[k][4] = h->body.hoof[k].slides;
  Vec3 at;
  f32 all = 0;
  const Anatomy& a = warmblood();
  for (u32 i = 0; i < a.spots; i++) all += h->body.pressed[i];
  if (all > 0) {
    place(a.model, h->body.state, h->work);
    for (u32 i = 0; i < a.spots; i++) at += pointOn(h->work, a.spot[i].link, a.spot[i].at) * (h->body.pressed[i] / all);
  }
  o.hide[0] = at.x, o.hide[1] = at.y, o.hide[2] = at.z, o.hide[3] = all;
  o.off = t.off, o.strain = t.strain, o.fallen = f32(h->body.fall.part), o.phase = h->body.phase;
  for (u32 i = 0; i < 3; i++) o.centre[i] = t.centre[int(i)], o.goes[i] = t.goes[int(i)];
}
// Between the last two ticks: 0 as he was, 1 as he is.
EQ_EXPORT void eq_horse_show(Here* h, f32 share) {
  const Anatomy& a = warmblood();
  between(a.model, h->was, h->body.state, share, h->shown);
  rigged(h->shown, a, h->work, highOf(h->asked, h->shown.p.x, h->shown.p.z), h->rig);
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const Vec3 p = pointOn(h->work, l.first + l.count - 1u, (l.toe + l.heel) * .5f);
    f32* o = h->tells.hoof[k];
    o[0] = p.x, o[1] = p.y, o[2] = p.z;
  }
}
