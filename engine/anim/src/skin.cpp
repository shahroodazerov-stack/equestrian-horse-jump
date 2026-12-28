#include "anim/skin.h"
#include "core/memory.h"
#include "core/profile.h"

namespace eq::anim {
namespace {
struct Rows {
  F4 x, y, z, at;
};
EQ_INLINE void slopeOut(i8* to, F4 n) {
  const f32 l = dot3(n, n);
  const F4 u = round(n * (l > 0 ? 127 / eq::sqrt(l) : 0));
  to[0] = i8(int(u[0])), to[1] = i8(int(u[1])), to[2] = i8(int(u[2]));
}
} // namespace
void skinned(const Skin& s, Span<const Frame> bones, int from, int to, f32* place, i8* slope) {
  EQ_PROFILE("anim: skin");
  ScratchScope scratch;
  Rows* b = scratch.make<Rows>(bones.size()).data;
  for (usize i = 0; i < bones.size(); i++) b[i] = {wide(bones[i].x), wide(bones[i].y), wide(bones[i].z), wide(bones[i].at)};
  constexpr f32 one = 1 / 255.f;
  for (int i = from; i < to; i++) {
    const u8 *j = s.bones + 4 * i, *w = s.weights + 4 * i;
    const F4 all = F4(f32(w[0]), f32(w[1]), f32(w[2]), f32(w[3])) * one;
    const F4 e = lane<0>(all), f = lane<1>(all), g = lane<2>(all), h = lane<3>(all);
    const Rows &c = b[j[0]], &d = b[j[1]], &k = b[j[2]], &l = b[j[3]];
    const F4 x = c.x * e + d.x * f + k.x * g + l.x * h, y = c.y * e + d.y * f + k.y * g + l.y * h, z = c.z * e + d.z * f + k.z * g + l.z * h;
    const f32* p = s.place + 3 * i;
    (x * p[0] + y * p[1] + z * p[2] + (c.at * e + d.at * f + k.at * g + l.at * h)).store3(place + 3 * i);
    if (slope && s.slope) {
      const i8* n = s.slope + 4 * i;
      slopeOut(slope + 4 * i, x * f32(n[0]) + y * f32(n[1]) + z * f32(n[2]));
    }
  }
}
void skinnedRound(const Skin& s, Span<const Frame> bones, int from, int to, f32* place, i8* slope) {
  EQ_PROFILE("anim: skin");
  ScratchScope scratch;
  // Turn and half of the way times the turn.
  struct Dual {
    F4 q, d;
  };
  Dual* b = scratch.make<Dual>(bones.size()).data;
  for (usize i = 0; i < bones.size(); i++) {
    const Quat q = toQuat({{bones[i].x, bones[i].y, bones[i].z}}), t = Quat{bones[i].at.x, bones[i].at.y, bones[i].at.z, 0} * q;
    b[i] = {F4(q.x, q.y, q.z, q.w), F4(t.x, t.y, t.z, t.w) * .5f};
  }
  constexpr f32 one = 1 / 255.f;
  for (int i = from; i < to; i++) {
    const u8 *j = s.bones + 4 * i, *w = s.weights + 4 * i;
    const Dual& first = b[j[0]];
    F4 q = first.q * (f32(w[0]) * one), d = first.d * (f32(w[0]) * one);
    for (int k = 1; k < 4; k++) {
      if (!w[k]) continue;
      const Dual& r = b[j[k]];
      const f32 f = f32(w[k]) * one * (dot4(r.q, first.q) < 0 ? -1.f : 1.f);
      q += r.q * f, d += r.d * f;
    }
    const f32 l = 1 / eq::sqrt(dot4(q, q));
    q = q * l, d = d * l;
    const F4 u = q, p = F4::load3(s.place + 3 * i);
    const F4 t = cross3(u, p) * 2.f;
    const F4 way = (d * q[3] - q * d[3] + cross3(q, d)) * 2.f;
    (p + t * q[3] + cross3(u, t) + way).store3(place + 3 * i);
    if (slope && s.slope) {
      const i8* n = s.slope + 4 * i;
      const F4 v(f32(n[0]), f32(n[1]), f32(n[2]), 0), e = cross3(u, v) * 2.f;
      slopeOut(slope + 4 * i, v + e * q[3] + cross3(u, e));
    }
  }
}
} // namespace eq::anim
