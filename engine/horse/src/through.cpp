#include "horse/through.h"
#include "mind.h"

namespace eq::horse {
namespace {
EQ_INLINE phys::V3 in(Vec3 v) { return {v.x, v.y, v.z}; }
EQ_INLINE Vec3 out(phys::V3 v) { return {v.x, v.y, v.z}; }
// The barrel and the quarters: eggs, taken as bars with round ends, along the spine. Seen from their link.
struct Trunk { u8 link; Vec3 middle; f32 half, round; };
constexpr Trunk kTrunks[] = {{kChest, {0, -.03f, -.16f}, .42f, .31f}, {kPelvis, {0, -.15f, .12f}, .20f, .29f}, {kNeck, {0, .10f, -.16f}, .16f, .11f}, {kHead, {0, -.16f, -.15f}, .20f, .09f}};
// How thick a leg is from each joint to the next, blade to coffin.
constexpr f32 kFore[kForeJoints] = {0, 0, .09f, .06f, .036f, .034f, .055f}, kHind[kHindJoints] = {0, .12f, .08f, .042f, .034f, .055f};

struct Bar { u32 link; Vec3 a, b; f32 round; };
template <class F> void legs(const Anatomy& a, const Work& w, F&& each) {
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const f32* round = isFore(k) ? kFore : kHind;
    for (u32 j = 0; j < l.count; j++) {
      if (round[j] <= 0) continue;
      const u32 link = l.first + j;
      each(Bar{link, w.p[link], j + 1u < l.count ? w.p[link + 1] : pointOn(w, link, (l.toe + l.heel) * .5f), round[j]});
    }
  }
}
// A bar that lies in water: it is carried by what it pushes aside. What holds it back can stop it and not turn it round.
void swims(const Trunk& t, const Anatomy& a, Work& w, const phys::Pool& p, f32 dt, f32& all) {
  const Vec3 at = pointOn(w, t.link, t.middle);
  if (at.y - t.half - t.round > p.box.hi.y || at.x < p.box.lo.x || at.x > p.box.hi.x || at.z < p.box.lo.z || at.z > p.box.hi.z) return;
  // The bar of physics/ lies along x.
  const Quat q = w.q[t.link] * Quat::around({0, 1, 0}, .5f * kPi);
  const phys::Under u = phys::under(phys::capsule(t.half, t.round), {in(at), {q.x, q.y, q.z, q.w}}, p.box.hi.y);
  if (u.litres <= 0) return;
  const Vec3 mid = out(u.middle), v = speedAt(w, t.link, mid), along = rotate(w.q[t.link], {0, 0, -1}), on = along * dot(v, along), across = v - on;
  const f32 m3 = u.litres * .001f, side = m3 / (.5f * kPi * t.round), front = min(m3 / (2 * t.half), kPi * t.round * t.round);
  Vec3 f = across * (-.5f * p.weight * .9f * side * length(across)) - on * (.5f * p.weight * .35f * front * length(on)) - v * (.6f * p.weight * m3);
  const f32 most = .35f * a.model.link[t.link].mass * length(v) / dt, is = length(f);
  if (is > most) f *= most / is;
  f.y += p.weight * kGravity * m3;
  push(w, t.link, mid, f), all += length(f);
}
void holds(void* self, const Anatomy& a, Work& w, f32 dt) {
  Through& t = *static_cast<Through*>(self);
  t.wet = t.bent = 0;
  if (!t.pools && !t.hedges) return;
  for (u32 i = 0; i < t.pools; i++) t.wet += soaks(t.pool[i], a, w, dt);
  if (!t.hedges) return;
  legs(a, w, [&](const Bar& b) {
    const Vec3 va = speedAt(w, b.link, b.a), vb = speedAt(w, b.link, b.b);
    phys::V3 at, f;
    for (u32 i = 0; i < t.hedges; i++)
      if (phys::lean(t.hedge[i], in(b.a), in(b.b), b.round, in(va), in(vb), &f, &at, dt)) push(w, b.link, out(at), out(f)), t.bent += length(out(f));
  });
}
}  // namespace

f32 soaks(const phys::Pool& pool, const Anatomy& a, Work& w, f32 dt) {
  f32 all = 0;
  for (const Trunk& x : kTrunks) swims(x, a, w, pool, dt, all);
  legs(a, w, [&](const Bar& b) {
    phys::V3 at;
    const Vec3 f = out(phys::wade(pool, in(b.a), in(b.b), b.round, in(speedAt(w, b.link, b.a)), in(speedAt(w, b.link, b.b)), &at));
    if (dot(f, f) > 0) push(w, b.link, out(at), f), all += length(f);
  });
  return all;
}

Ground Through::under(const Ground& g) {
  Ground o = g;
  if (pools || hedges) o.holds = holds, o.around = this;
  return o;
}
void Through::after(f32 dt) {
  for (u32 i = 0; i < hedges; i++) phys::settle(hedge[i], dt);
}
}  // namespace eq::horse
