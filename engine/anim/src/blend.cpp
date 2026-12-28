#include "anim/blend.h"

namespace eq::anim {
namespace {
void fill(Mask m, f32 all) {
  for (int b = 0; b < m.blocks; b++) m.of[b] = F4(all);
}
} // namespace
Mask maskIn(Allocator& from, const Skeleton& s, f32 all) {
  Mask m{from.make<F4>(usize(s.blocks)).data, s.blocks};
  fill(m, all);
  return m;
}
Mask maskIn(ScratchScope& from, const Skeleton& s, f32 all) {
  Mask m{from.make<F4>(usize(s.blocks)).data, s.blocks};
  fill(m, all);
  return m;
}
void maskBelow(Mask m, const Skeleton& s, int joint, f32 weight, int soft) {
  f32 of[Skeleton::kMost];
  s.below(joint, of, 1);
  for (int i = 0; i < s.count; i++)
    if (of[i] != 0) m.of[i >> 2].set(i & 3, weight);
  int up = s.parent[joint];
  for (int k = soft; k > 0 && up >= 0; k--, up = s.parent[up]) m.of[up >> 2].set(up & 3, weight * f32(k) / f32(soft + 1));
}
void blend(Pose to, Pose a, Pose b, f32 t) {
  const F4 w(t);
  for (int i = 0; i < to.blocks; i++) to.joint[i] = mix(a.joint[i], b.joint[i], w);
}
void blend(Pose to, Pose a, Pose b, f32 t, Mask m) {
  for (int i = 0; i < to.blocks; i++) to.joint[i] = mix(a.joint[i], b.joint[i], m.of[i] * t);
}
void Mixer::add(Pose p, f32 weight) {
  for (int i = 0; i < to_.blocks; i++) put(i, p.joint[i], F4(weight));
  any_ = true;
}
void Mixer::add(Pose p, f32 weight, Mask m) {
  for (int i = 0; i < to_.blocks; i++) put(i, p.joint[i], m.of[i] * weight);
  any_ = true;
}
void Mixer::put(int i, const Joint4& j, F4 w) {
  Joint4& o = to_.joint[i];
  if (!any_) {
    o = {j.p * w, j.q * w, j.s * w}, sum_[i] = w;
    return;
  }
  o.p += j.p * w, o.q = o.q + sideOf(j.q, o.q) * w, o.s += j.s * w, sum_[i] += w;
}
void Mixer::done(const Skeleton& s) {
  for (int i = 0; i < to_.blocks; i++) {
    Joint4& o = to_.joint[i];
    const F4 sum = any_ ? sum_[i] : F4::zero();
    const B4 some = sum > F4(1e-5f);
    const F4 one = F4(1.f) / select(some, sum, F4(1.f));
    o = select(some, {o.p * one, normalize(o.q), o.s * one}, s.rest[i]);
  }
}
void difference(Pose to, Pose movement, Pose over) {
  for (int i = 0; i < to.blocks; i++) {
    const Joint4 &a = movement.joint[i], &b = over.joint[i];
    to.joint[i] = {a.p - b.p, conjugate(b.q) * a.q, a.s / b.s};
  }
}
namespace {
EQ_INLINE void on(Joint4& to, const Joint4& by, F4 w) {
  to.p += by.p * w, to.q = normalize(to.q * mix(Q4::none(), by.q, w)), to.s *= F4(1.f) + (by.s - F4(1.f)) * w;
}
} // namespace
void addOn(Pose to, Pose by, f32 weight) {
  for (int i = 0; i < to.blocks; i++) on(to.joint[i], by.joint[i], F4(weight));
}
void addOn(Pose to, Pose by, f32 weight, Mask m) {
  for (int i = 0; i < to.blocks; i++) on(to.joint[i], by.joint[i], m.of[i] * weight);
}

void Inertia::init(Allocator& from, const Skeleton& s) { off_ = from.make<Off>(usize(s.blocks)).data, blocks_ = s.blocks, stop(); }
// It starts x0 away and with speed v0, and is there after `seconds` with no speed and no change of speed. Going the wrong way
// first is no better than going on: a speed away from the aim counts as none. And if it is already quick it takes less time.
void Inertia::Fade::begin(F4 x0, F4 v0, F4 seconds) {
  const F4 nought = F4::zero();
  v0 = min(v0, nought);
  const B4 falls = v0 < nought;
  end = select(falls, min(seconds, F4(-5.f) * x0 / select(falls, v0, F4(-1.f))), seconds);
  end = max(end, F4(1e-4f));
  const F4 t = end, t2 = t * t, t3 = t2 * t;
  const F4 a0 = max(nought, (F4(-8.f) * v0 * t - F4(20.f) * x0) / t2);
  a = -(a0 * t2 + F4(6.f) * v0 * t + F4(12.f) * x0) / (F4(2.f) * t3 * t2);
  b = (F4(3.f) * a0 * t2 + F4(16.f) * v0 * t + F4(30.f) * x0) / (F4(2.f) * t2 * t2);
  c = -(F4(3.f) * a0 * t2 + F4(12.f) * v0 * t + F4(20.f) * x0) / (F4(2.f) * t3);
  half = a0 * .5f, v = v0, x = x0;
}
F4 Inertia::Fade::at(F4 t) const { return select(t < end, ((((a * t + b) * t + c) * t + half) * t + v) * t + x, F4::zero()); }
void Inertia::begin(Pose last, Pose before, f32 dt, Pose now, f32 seconds) {
  const F4 one = F4(dt > 0 ? 1 / dt : 0), s(seconds);
  for (int i = 0; i < blocks_; i++) {
    const Joint4 &l = last.joint[i], &b = before.joint[i], &n = now.joint[i];
    Off& o = off_[i];
    // How far off, and how far off a moment ago, both along the line of today.
    const V3x4 by = l.p - n.p;
    const F4 far = length(by);
    o.way = normalize(by);
    o.far.begin(far, (far - dot(b.p - n.p, o.way)) * one, s);
    const V3x4 turned = turnOf(l.q * conjugate(n.q));
    const F4 angle = length(turned);
    o.axis = normalize(turned);
    o.turned.begin(angle, (angle - dot(turnOf(sideOf(b.q, l.q) * conjugate(n.q)), o.axis)) * one, s);
    // A size that is off may be too small as well: its sign goes with it.
    const F4 size = l.s - n.s, sign = copySign(F4(1.f), size);
    o.size = sign;
    o.sized.begin(abs(size), (l.s - b.s) * sign * one, s);
  }
  t_ = 0, longest_ = seconds;
}
bool Inertia::onto(Pose p, f32 dt) {
  if (!live()) return false;
  t_ += dt;
  const F4 t(t_);
  for (int i = 0; i < blocks_; i++) {
    const Off& o = off_[i];
    Joint4& j = p.joint[i];
    j.p += o.way * o.far.at(t);
    j.q = normalize(fromTurn(o.axis * o.turned.at(t)) * j.q);
    j.s += o.size * o.sized.at(t);
  }
  return live();
}
} // namespace eq::anim
