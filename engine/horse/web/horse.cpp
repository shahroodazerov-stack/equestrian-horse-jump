// web/engine/horse.ts is the other side of this.
#include "core/memory.h"
#include "horse/rig.h"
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
  f32 floor, grip;                // the ground where nothing else is known
  f32 knock[kLegs][3], shove[3];  // N s in the next tick only
};
// And what it reads after one.
struct Tells {
  f32 centre[3], goes[3], off, strain, fallen, phase;
  f32 hoof[kLegs][5];             // where it is in the picture, N that it carries, m/s that it slides
};
struct Here {
  Asked asked;
  Tells tells;
  Rigged rig;
  // From here on script knows nothing.
  Body body;
  State was, shown;
  Rider rider;
  Seat seat;
  Work work;
  Room room;
};
void turf(const void* self, f32, f32, Turf& t) {
  const Asked& a = static_cast<const Here*>(self)->asked;
  t.height = a.floor, t.grip = a.grip;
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
Ground groundOf(const Here& h) { return {turf, &h}; }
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
EQ_EXPORT void eq_horse_step(Here* h, f32 dt) {
  Told t;
  h->was = h->body.state;
  h->seat.rises = max(h->asked.seat, 0.f), h->seat.lean = h->asked.fold;
  Up up{h->rider, usualRider(), h->seat};
  step(h->room, h->body, warmblood(), orderOf(h->asked), groundOf(*h), dt, &t, h->rider.on ? &up : nullptr);
  for (auto& k : h->asked.knock) k[0] = k[1] = k[2] = 0;
  for (f32& x : h->asked.shove) x = 0;
  Tells& o = h->tells;
  for (u32 k = 0; k < kLegs; k++) o.hoof[k][3] = h->body.hoof[k].load, o.hoof[k][4] = h->body.hoof[k].slides;
  o.off = t.off, o.strain = t.strain, o.fallen = f32(h->body.fall.part), o.phase = h->body.phase;
  for (u32 i = 0; i < 3; i++) o.centre[i] = t.centre[int(i)], o.goes[i] = t.goes[int(i)];
}
// Between the last two ticks: 0 as he was, 1 as he is.
EQ_EXPORT void eq_horse_show(Here* h, f32 share) {
  const Anatomy& a = warmblood();
  between(a.model, h->was, h->body.state, share, h->shown);
  rigged(h->shown, a, h->work, h->asked.floor, h->rig);
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const Vec3 p = pointOn(h->work, l.first + l.count - 1u, (l.toe + l.heel) * .5f);
    f32* o = h->tells.hoof[k];
    o[0] = p.x, o[1] = p.y, o[2] = p.z;
  }
}
