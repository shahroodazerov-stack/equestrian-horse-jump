#include "horse/treads.h"
#include "mind.h"

namespace eq::horse {
namespace {
void tread(void* self, u32 leg, u32 end, Vec3 at, f32 load, Turf& t) {
  Treads& s = *static_cast<Treads*>(self);
  phys::Sole& sole = s.sole[leg][end];
  const phys::Tread is = sole.ask(s.soil, s.bed, {at.x, at.y, at.z}, t.height, {t.normal.x, t.normal.y, t.normal.z}, load, s.studs);
  // `grip` of the turf says how this place differs from the rest of it: .9 is as it should be.
  t.height = is.height, t.normal = {is.normal.x, is.normal.y, is.normal.z}, t.grip = is.grip * t.grip * (1 / .9f), t.stiff = is.stiff, t.damp = is.damp;
  if (s.slick[leg] > 0) t.grip *= .12f;
}
}  // namespace

void Treads::lies(phys::Footing footing, f32 wet, f32 firm) {
  soil = phys::soilOf(footing, wet);
  if (firm > 0) soil = phys::trodden(soil, firm);
}
Ground Treads::under(const Ground& g) {
  Ground o = g;
  o.tread = tread, o.soles = this;
  return o;
}
void Treads::leaves(const Body& b, const Anatomy& a, const Work& w, f32 fast) {
  tick++;
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const Vec3 at = pointOn(w, foot(l), (l.toe + l.heel) * .5f);
    if (b.hoof[k].down) {
      if (!in[k]) in[k] = true, from[k] = at;
      continue;
    }
    if (!in[k]) continue;
    in[k] = false;
    if (!bed || sole[k][0].deepest + sole[k][1].deepest <= 0) continue;
    const Vec3 on = normalize(rotate(w.q[foot(l)], {0, 0, -1}) * Vec3{1, 0, 1});
    bed->press(phys::holeOf(sole[k][0], sole[k][1], soil, {from[k].x, from[k].y, from[k].z}, {at.x, at.y, at.z}, on.x, on.z, fast, tick, i32(k)));
  }
}
}  // namespace eq::horse
