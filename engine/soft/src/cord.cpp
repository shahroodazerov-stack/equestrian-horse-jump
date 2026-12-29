#include "soft/cord.h"
#include "core/profile.h"

namespace eq::soft {
using anim::operator*;
using anim::spread;

Cord* Cord::make(Allocator& from, Span<const Vec3> at, const Leather& made) {
  const int n = int(at.size());
  if (n < 3) return nullptr;
  Cord& c = *anim::create<Cord>(from, from);
  c.made_ = made, c.count_ = n;
  // Lanes of four read past the last one.
  const usize room = usize(n + 4);
  for (Vec3** p : {&c.p_, &c.v_, &c.was_, &c.out_, &c.lies_}) {
    *p = c.keep_.make<Vec3>(room).data;
    for (usize i = 0; i < room; i++) (*p)[i] = {};
  }
  for (f32** p : {&c.run_, &c.mass_, &c.easy_}) *p = c.keep_.make<f32>(room).data;
  c.run_[0] = 0;
  for (int i = 0; i < n; i++) {
    c.p_[i] = at[usize(i)];
    if (i) c.run_[i] = c.run_[i - 1] + max(1e-4f, distance(at[usize(i)], at[usize(i - 1)]));
  }
  for (int i = 0; i < n; i++) c.mass_[i] = .5f * made.weight * (c.run_[min(i + 1, n - 1)] - c.run_[max(i - 1, 0)]);
  // Some way that is square to it, carried on along it.
  Vec3 out(0, 1, 0);
  for (int i = 0; i < n; i++) {
    const Vec3 way = normalize(c.p_[min(i + 1, n - 1)] - c.p_[max(i - 1, 0)], {1, 0, 0});
    out = normalize(out - way * dot(out, way), abs(way.x) < .7f ? Vec3(1, 0, 0) : Vec3(0, 0, 1));
    c.out_[i] = out;
  }
  return &c;
}
void Cord::go(Span<const Vec3> speed) {
  EQ_CHECK(int(speed.size()) == count_, "a speed for every place");
  for (int i = 0; i < count_; i++) v_[i] = speed[usize(i)];
}
void Cord::lengthen(f32 all) {
  const f32 by = max(1e-3f, all) / run_[count_ - 1];
  for (int i = 0; i < count_; i++) run_[i] *= by, mass_[i] *= by;
}
void Cord::shift(Vec3 by) {
  for (int i = 0; i < count_; i++) p_[i] += by, was_[i] += by;
  for (Vec3& a : aim_) a += by;
}
void Cord::collide(const Around& around, f32 h, f32 from, f32 to) {
  // What already lay in something when it was let go, a hand's rein in the pommel, comes out at a walk and has no speed from that: pushed
  // out at once it flew over the rider's head.
  const F4 thick(made_.thick), one(1.f), nought = F4::zero(), comes(.8f * h);
  const usize rounds = around.rounds.size();
  const bool moves = around.before.size() == rounds;
  // The ground is told as it is at the end of the step.
  const Vec3 ride = around.goes * h;
  const V3x4 rides = spread(ride);
  const f32 level = around.ground - dot(around.up, ride) * ((1 - to) / (to - from));
  for (int i = 0; i < count_; i += 4) {
    const auto four = [&](const Vec3* q) {
      return V3x4{F4(q[i].x, q[i + 1].x, q[i + 2].x, q[i + 3].x), F4(q[i].y, q[i + 1].y, q[i + 2].y, q[i + 3].y),
                  F4(q[i].z, q[i + 1].z, q[i + 2].z, q[i + 3].z)};
    };
    V3x4 p = four(p_), lies = V3x4::zero();
    V3x4 was = four(was_);
    const B4 free =
        F4(easy_[i], i + 1 < count_ ? easy_[i + 1] : 0.f, i + 2 < count_ ? easy_[i + 2] : 0.f, i + 3 < count_ ? easy_[i + 3] : 0.f) > nought;
    const auto push = [&](F4 deep, V3x4 n, V3x4 own, f32 rub) {
      const B4 hit = (deep > nought) & free;
      if (!any(hit)) return;
      const V3x4 slid = p - was - own;
      const F4 goes = dot(slid, n);
      const V3x4 side = slid - n * goes;
      const F4 stops = min(deep, max(nought, -goes)), out = min(deep - stops, comes);
      const F4 l = length(side), hold = min(one, deep * rub / max(l, F4(1e-9f)));
      p = select(hit, p + n * (stops + out) - side * hold, p), was = select(hit, was + n * out, was), lies = select(hit, lies + n, lies);
    };
    for (usize k = 0; k < rounds; k++) {
      Round r = around.rounds[k];
      Vec3 da, db;
      if (moves) {
        const Round& q = around.before[k];
        da = (r.a - q.a) * (to - from), db = (r.b - q.b) * (to - from);
        r.a = lerp(q.a, r.a, to), r.b = lerp(q.b, r.b, to);
      }
      const V3x4 line = spread(r.b - r.a), off = p - spread(r.a);
      const F4 t = anim::saturate(dot(off, line) * F4(1 / max(lengthSquared(r.b - r.a), 1e-12f)));
      const V3x4 away = off - line * t;
      const F4 l = length(away), deep = F4(r.at) + F4(r.bt - r.at) * t + thick - l;
      push(deep, away * (one / max(l, F4(1e-9f))), spread(da) + spread(db - da) * t, made_.rub);
    }
    const V3x4 up = spread(around.up);
    push(F4(level) + thick - dot(p, up), up, rides, made_.clings);
    for (int k = 0; k < 4 && i + k < count_; k++)
      p_[i + k] = {p.x[k], p.y[k], p.z[k]}, was_[i + k] = {was.x[k], was.y[k], was.z[k]}, lies_[i + k] = {lies.x[k], lies.y[k], lies.z[k]};
  }
}
void Cord::turn() {
  for (int i = 0; i < count_; i++) {
    const Vec3 way = normalize(p_[min(i + 1, count_ - 1)] - p_[max(i - 1, 0)], {1, 0, 0});
    // It has two broad sides, and the nearer one comes to lie on what is under it.
    Vec3 lies = lies_[i];
    if (dot(lies, out_[i]) < 0) lies = -lies;
    Vec3 to = out_[i] + lies * .12f;
    if (i) to += out_[i - 1] * .35f;
    if (i < count_ - 1) to += out_[i + 1] * .35f;
    out_[i] = normalize(to - way * dot(to, way), out_[i]);
  }
}
void Cord::step(f32 dt, int steps, const Around& around) {
  EQ_PROFILE("soft: cord");
  if (!(dt > 0) || steps < 1) return;
  const int last = count_ - 1;
  const f32 h = dt / f32(steps), back = 1 / (h * h), keeps = exp(-made_.inner * h);
  start_[0] = p_[0], start_[1] = p_[last];
  for (int i = 0; i < count_; i++) easy_[i] = 1 / mass_[i];
  if (held_[0]) easy_[0] = 0;
  if (held_[1]) easy_[last] = 0;
  const auto tie = [&](int i) {
    const Vec3 d = p_[i + 1] - p_[i];
    const f32 l = length(d), sum = easy_[i] + easy_[i + 1];
    if (sum == 0 || l < 1e-7f) return;
    const Vec3 by = d * ((l - (run_[i + 1] - run_[i])) / (sum * l));
    p_[i] += by * easy_[i], p_[i + 1] -= by * easy_[i + 1];
  };
  const Vec3 air = around.wind.way * around.wind.speed;
  const bool whirls = around.wind.seconds > 0;
  for (int n = 0; n < steps; n++) {
    const f32 to = f32(n + 1) / f32(steps);
    Wind w = around.wind;
    w.seconds += f64(h) * n;
    const Air torn(w);
    for (int i = 0; i < count_; i++) {
      was_[i] = p_[i];
      if (easy_[i] == 0) continue;
      Vec3 u = (whirls ? torn.at(p_[i]) : air) - v_[i];
      if (made_.slips < 1) {
        const Vec3 way = normalize(p_[min(i + 1, last)] - p_[max(i - 1, 0)], {1, 0, 0});
        u -= way * (dot(u, way) * (1 - made_.slips));
      }
      v_[i] += around.gravity * h + u * min(1.f, .6f * made_.broad * length(u) / made_.weight * h);
      p_[i] += v_[i] * h;
    }
    if (held_[0]) p_[0] = lerp(start_[0], aim_[0], to);
    if (held_[1]) p_[last] = lerp(start_[1], aim_[1], to);
    // Leather that is bent wants to be straight.
    for (int i = 1; i < last; i++) {
      const f32 a = run_[i] - run_[i - 1], b = run_[i + 1] - run_[i], f = a / (a + b), half = .5f * (a + b);
      const Vec3 bent = p_[i] - lerp(p_[i - 1], p_[i + 1], f);
      const f32 l = length(bent);
      if (l < 1e-6f) continue;
      const f32 wa = easy_[i - 1] * (1 - f) * (1 - f), wb = easy_[i + 1] * f * f, give = half * half * half / (4 * made_.stiff) * back;
      const Vec3 by = bent * (1 / (wa + wb + easy_[i] + give));
      p_[i] -= by * easy_[i], p_[i - 1] += by * ((1 - f) * easy_[i - 1]), p_[i + 1] += by * (f * easy_[i + 1]);
    }
    for (int i = 0; i < last; i++) tie(i);
    for (int i = last - 1; i >= 0; i--) tie(i);
    for (int e = 0; e < 2; e++) {
      if (!held_[e]) continue;
      const Vec3 from = p_[e ? last : 0];
      for (int i = 0; i < count_; i++) {
        if (easy_[i] == 0) continue;
        const Vec3 d = p_[i] - from;
        const f32 most = e ? run_[last] - run_[i] : run_[i], l = length(d);
        if (l > most) p_[i] = from + d * (most / l);
      }
    }
    collide(around, h, f32(n) / f32(steps), to);
    for (int i = 0; i < count_; i++) {
      v_[i] = ((p_[i] - was_[i]) / h - around.goes) * keeps + around.goes;
      // Nothing about a horse is faster than that, and a loop that has caught on something has to come free without a shot.
      const f32 fast = lengthSquared(v_[i]);
      if (fast > 900) v_[i] *= 30 / sqrt(fast);
    }
  }
  turn();
}
} // namespace eq::soft
