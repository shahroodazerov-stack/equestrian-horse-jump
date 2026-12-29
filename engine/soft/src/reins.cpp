#include "soft/reins.h"
#include "core/profile.h"

namespace eq::soft {
namespace {
Mat4 worldOf(const Reins& r) {
  const f32* m = r.now.world;
  return {Vec4(m[0], m[1], m[2], m[3]), Vec4(m[4], m[5], m[6], m[7]), Vec4(m[8], m[9], m[10], m[11]), Vec4(m[12], m[13], m[14], m[15])};
}
Vec3 coreOf(const anim::Strap& s, int ring) {
  const f32* p = s.core + 3 * anim::Strap::sides * ring;
  return {p[0], p[1], p[2]};
}
void bars(Reins& r, const Mat4& world) {
  const auto posed = [&](const f32* p, f32 bone) { return mulPoint(world, anim::apply(r.neck->bone[int(bone)], Vec3(p[0], p[1], p[2]))); };
  for (int i = 0; i < r.count; i++) {
    const Reins::Bar& b = r.bar[i];
    r.before[i] = r.rounds[i], r.rounds[i] = {posed(b.a, b.with), posed(b.b, b.along), b.at, b.bt};
  }
}
f32 ramp(f32 x, f32 a, f32 b) { return anim::ease((x - a) / (b - a)); }

// One strap on its part of the leather, forwards or backwards.
void draw(anim::Strap& s, const Cord& c, const Mat4& back, f32 from, f32 to, bool loose) {
  const int last = c.places() - 1;
  const f32 way = to > from ? 1.f : -1.f;
  int k = way > 0 ? 0 : last - 1;
  for (int i = 0; i <= s.rings; i++) {
    const f32 t = f32(i) / f32(s.rings), at = lerp(from, to, t);
    while (way > 0 ? k < last - 1 && c.along(k + 1) < at : k > 0 && c.along(k) > at) k += way > 0 ? 1 : -1;
    const f32 f = saturate((at - c.along(k)) / (c.along(k + 1) - c.along(k))), g = f * f, h = g * f;
    const Vec3 b = c.at(k), d = c.at(k + 1), a = k ? c.at(k - 1) : b * 2 - d, e = k + 2 <= last ? c.at(k + 2) : d * 2 - b;
    const Vec3 p = a * (-.5f * f + g - .5f * h) + b * (1 - 2.5f * g + 1.5f * h) + d * (.5f * f + 2 * g - 1.5f * h) + e * (.5f * h - .5f * g);
    const Vec3 q = a * (-.5f + 2 * f - 1.5f * g) + b * (4.5f * g - 5 * f) + d * (.5f + 4 * f - 4.5f * g) + e * (1.5f * g - f);
    const Vec3 out = lerp(c.out(k), c.out(k + 1), f);
    // Where it is sewn and where the hand has its rubber, as anim/neck.h draws it.
    const f32 hold = loose ? 1 - ramp(t, .10f, .13f) * (1 - ramp(t, .87f, .90f)) : ramp(t, .40f, .43f);
    s.lay(i, mulPoint(back, p), normalize(mulDirection(back, q * way), {1, 0, 0}), mulDirection(back, out), .0084f + .0011f * hold,
          .0019f + .0008f * hold, loose ? (abs(t - .5f) < .04f ? 1.f : 0.f) : (t < .12f ? 1.f : 0.f), hold);
  }
}
void drawAll(Reins& r, const Mat4& world) {
  const Mat4 back = inverseAffine(world);
  draw(*r.strap[0], *r.cord, back, 0, r.part[1], false);
  draw(*r.strap[1], *r.cord, back, r.part[1], r.part[2], true);
  draw(*r.strap[2], *r.cord, back, r.part[3], r.part[2], false);
}
} // namespace

Reins* reinsMake(Allocator& from, const anim::Neck* neck, anim::Strap* left, anim::Strap* loose, anim::Strap* right, int count) {
  Reins& r = *anim::create<Reins>(from, from);
  r.neck = neck, r.strap[0] = left, r.strap[1] = loose, r.strap[2] = right, r.count = count;
  r.bar = r.keep.make<Reins::Bar>(usize(count)).data;
  r.rounds = r.keep.make<Round>(usize(count)).data, r.before = r.keep.make<Round>(usize(count)).data;
  return &r;
}
void reinsFree(Allocator& from, Reins* r) { anim::destroy(from, r); }
void reinsDrop(Reins& r) {
  anim::destroy(r.cords, r.cord), r.cord = nullptr;
  const Mat4 world = worldOf(r);
  // All rings one after the other, from bit to bit, and then in even steps.
  ScratchScope scratch;
  const int most = r.strap[0]->rings + r.strap[1]->rings + r.strap[2]->rings + 3;
  Span<Vec3> all = scratch.make<Vec3>(usize(most));
  Span<f32> run = scratch.make<f32>(usize(most));
  int n = 0;
  for (int s = 0; s < 3; s++) {
    const int rings = r.strap[s]->rings;
    for (int i = 0; i <= rings; i++) {
      const Vec3 p = mulPoint(world, coreOf(*r.strap[s], s == 2 ? rings - i : i));
      run[usize(n)] = n ? run[usize(n - 1)] + distance(p, all[usize(n - 1)]) : 0, all[usize(n)] = p;
      if (i == 0) r.part[s] = run[usize(n)];
      n++;
    }
  }
  const f32 length = r.part[3] = run[usize(n - 1)];
  Vec3 at[Reins::places], go[Reins::places];
  for (int i = 0, k = 0; i < Reins::places; i++) {
    const f32 u = length * f32(i) / f32(Reins::places - 1);
    while (k < n - 2 && run[usize(k + 1)] < u) k++;
    at[i] = lerp(all[usize(k)], all[usize(k + 1)], saturate((u - run[usize(k)]) / max(1e-6f, run[usize(k + 1)] - run[usize(k)])));
    go[i] = {r.now.go[0], r.now.go[1], r.now.go[2]};
  }
  r.cord = Cord::make(r.cords, {at, Reins::places}, {});
  if (!r.cord) return;
  // Between bends the even steps are a little shorter than the leather.
  const f32 as = r.cord->along(Reins::places - 1) / max(1e-6f, length);
  for (f32& p : r.part) p *= as;
  r.cord->go({go, Reins::places});
  bars(r, world);
}
void reinsLay(Reins& r) {
  EQ_PROFILE("soft: reins");
  if (!r.cord) return;
  const Mat4 world = worldOf(r);
  const Reins::Now& n = r.now;
  bars(r, world);
  if (n.dt > 0) {
    Around a;
    a.rounds = {r.rounds, usize(r.count)}, a.before = {r.before, usize(r.count)};
    if (n.floor[1] != 0) {
      a.up = {n.floor[0], n.floor[1], n.floor[2]};
      a.ground = dot(world.c[3].xyz(), a.up) + n.floor[1] * n.floor[3];
    }
    for (int e = 0; e < 2; e++) r.cord->hold(e, mulPoint(world, Vec3(n.bit[e][0], n.bit[e][1], n.bit[e][2])));
    r.cord->step(n.dt, clamp(int(n.dt * 960 + .5f), 4, 96), a);
  }
  drawAll(r, world);
}
} // namespace eq::soft
