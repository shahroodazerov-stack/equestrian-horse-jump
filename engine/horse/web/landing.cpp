// The door to horse/landing.h for script: web/horse/landed.ts writes what the riding does and reads how he comes down.
#include "core/memory.h"
#include "horse/landing.h"

using namespace eq;
using namespace eq::horse;
namespace {
// along, across: how much the ground under him rises that way.
struct Ask { f32 speed, sinks, along, across, lead, soil, wet, studs, turn, phase, rate, soon, heavy, knock, deep; };
// high: the middle of his trunk over the ground, to that of a horse who stands. fore, hind: how hard each pair of feet pushes, to his weight.
struct Say { f32 part, seen, yaw, x, z, high, fore, hind; };
struct Comes {
  Ask ask;
  Say say;
  State state;
  // From here on script takes it as bytes.
  Landing landing;
  Room room;
};
void says(Comes& h) {
  const Landing& l = h.landing;
  const Body& b = l.body;
  const Anatomy& a = warmblood();
  const f32 light = 1 / (a.model.mass * kGravity);
  h.say = {f32(l.part), l.seen, l.yaw, l.off.x, l.off.z, b.state.p.y / a.height, (b.hoof[kLeftFore].load + b.hoof[kRightFore].load) * light, (b.hoof[kLeftHind].load + b.hoof[kRightHind].load) * light};
  h.state = stands(l, h.ask.along, h.ask.across);
}
}  // namespace

EQ_EXPORT Comes* eq_landing_make() { return memory::heap(MemTag::Horse).make<Comes>(1).data; }
EQ_EXPORT void eq_landing_free(Comes* h) { memory::heap(MemTag::Horse).free(h, sizeof(Comes)); }
EQ_EXPORT u32 eq_landing_at() { return u32(offsetof(Comes, landing)); }
EQ_EXPORT u32 eq_landing_size() { return u32(sizeof(Landing)); }
// He has left the ground.
EQ_EXPORT void eq_landing_jumps(Comes* h) {
  const Ask& a = h->ask;
  const i32 kind = i32(a.soil) - 1;
  jumps(h->room, h->landing, warmblood(), {.speed = a.speed, .sinks = a.sinks, .lead = a.lead < 0 ? -1 : 1,
                                           .on = kind < 0 || kind >= phys::footings ? phys::Footing::Fibre : phys::Footing(kind), .wet = a.wet, .studs = a.studs});
  says(*h);
}
// So many ticks of the jump that nobody sees.
EQ_EXPORT void eq_landing_nears(Comes* h, u32 ticks) {
  while (ticks-- && nears(h->room, h->landing, warmblood(), 1.f / 120));
  says(*h);
}
EQ_EXPORT void eq_landing_lands(Comes* h) {
  const Ask& a = h->ask;
  lands(h->room, h->landing, warmblood(), {.speed = a.speed, .turn = a.turn, .phase = a.phase, .rate = a.rate, .lead = a.lead < 0 ? -1 : 1, .soon = a.soon > 0, .deep = a.deep, .heavy = a.heavy, .knock = a.knock}, 1.f / 120);
  says(*h);
}
// Something else has become of it: he falls, stops or stumbles, and this body goes.
EQ_EXPORT void eq_landing_leaves(Comes* h) { leaves(h->landing), says(*h); }
EQ_EXPORT void eq_landing_clear(Comes* h) { h->landing = {}, says(*h); }
