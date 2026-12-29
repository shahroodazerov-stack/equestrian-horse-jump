#include "soft/cloth.h"
#include "core/hash.h"
#include "core/profile.h"
#include <cstring>

namespace eq::soft {
using anim::operator*;
using anim::spread;
namespace {
// Four corners from anywhere, their fourth numbers beside them.
struct Four {
  V3x4 p;
  F4 w;
};
EQ_INLINE Four take(const F4* from, const i32* i) {
  F4 a = from[i[0]], b = from[i[1]], c = from[i[2]], d = from[i[3]];
  transpose(a, b, c, d);
  return {{a, b, c}, d};
}
EQ_INLINE void give(F4* to, const i32* i, const Four& f) {
  F4 a = f.p.x, b = f.p.y, c = f.p.z, d = f.w;
  transpose(a, b, c, d);
  to[i[0]] = a, to[i[1]] = b, to[i[2]] = c, to[i[3]] = d;
}
// Fills groups of four so that no corner is twice in one group: each thing goes into the first of the last groups that has room.
// `corners` of a thing: n numbers. Gives, for each lane of each group, which thing it holds, or -1.
Span<i32> grouped(ScratchScope& s, Span<const i32> corners, int n) {
  const int things = int(corners.size()) / n;
  constexpr int open = 48;
  Span<i32> lanes = s.make<i32>(usize(4 * things + 4));
  for (i32& l : lanes) l = -1;
  int groups = 0, first = 0;
  for (int t = 0; t < things; t++) {
    const i32* own = &corners[usize(n * t)];
    int g = first;
    for (; g < groups; g++) {
      bool fits = lanes[usize(4 * g + 3)] < 0;
      for (int l = 0; fits && l < 4 && lanes[usize(4 * g + l)] >= 0; l++)
        for (int i = 0; fits && i < n; i++)
          for (int k = 0; fits && k < n; k++) fits = corners[usize(n * lanes[usize(4 * g + l)] + i)] != own[k];
      if (fits) break;
    }
    if (g == groups) groups++;
    int l = 0;
    while (lanes[usize(4 * g + l)] >= 0) l++;
    lanes[usize(4 * g + l)] = t;
    if (groups - first > open) first = groups - open;
  }
  return lanes.part(0, usize(4 * groups));
}
f32 cotangent(Vec3 a, Vec3 b) { return dot(a, b) / max(eq::length(cross(a, b)), 1e-9f); }
} // namespace
Cloth* Cloth::make(Allocator& from, const Made& m) {
  const int n = int(m.at.size()), faces = int(m.triangles.size() / 3);
  if (n < 3 || !faces || m.triangles.size() % 3 || (!m.held.empty() && m.held.size() != m.at.size())) return nullptr;
  for (u32 i : m.triangles)
    if (i >= u32(n)) return nullptr;
  Cloth& c = *anim::create<Cloth>(from, from);
  c.fabric_ = m.fabric, c.count_ = n;
  // One corner more than there is. The lanes that stay empty point there, and it never moves.
  const usize room = usize((n + 1 + 3) & ~3);
  for (F4** p : {&c.p_, &c.v_, &c.was_, &c.aim_, &c.start_}) {
    *p = c.keep_.make<F4>(room).data;
    for (usize i = 0; i < room; i++) (*p)[i] = F4::zero();
  }
  ScratchScope s;
  // Each corner carries a third of the faces round it.
  Span<f32> mass = s.make<f32>(usize(n));
  for (f32& w : mass) w = 0;
  const auto corner = [&](int f, int k) { return i32(m.triangles[usize(3 * f + k)]); };
  for (int f = 0; f < faces; f++) {
    const Vec3 a = m.at[usize(corner(f, 0))], b = m.at[usize(corner(f, 1))], d = m.at[usize(corner(f, 2))];
    const f32 third = eq::length(cross(b - a, d - a)) * (m.fabric.weight / 6);
    for (int k = 0; k < 3; k++) mass[usize(corner(f, k))] += third;
  }
  for (int i = 0; i < n; i++) {
    const bool held = !m.held.empty() && m.held[usize(i)];
    c.p_[i] = c.aim_[i] = c.was_[i] = wide(m.at[usize(i)], held || !(mass[usize(i)] > 0) ? 0 : 1 / mass[usize(i)]);
  }
  // Every edge once, with the corners that lie opposite of it.
  struct Edge {
    i32 a, b, left, right;
  };
  Array<Edge> edges(from);
  HashMap<u64, i32> known(from);
  for (int f = 0; f < faces; f++)
    for (int k = 0; k < 3; k++) {
      const i32 a = corner(f, k), b = corner(f, (k + 1) % 3), o = corner(f, (k + 2) % 3);
      const u64 key = u64(min(a, b)) << 32 | u32(max(a, b));
      if (i32* e = known.find(key)) edges[usize(*e)].right = o;
      else known.set(key, i32(edges.count())), edges.push({a, b, o, -1});
    }
  // Threads. What runs across the weave gives more: in a mesh of squares that are cut in two it is the longer edge of both its faces.
  Array<i32> pairs(from), quads(from);
  Array<f32> length(from), eases(from), folds(from);
  const auto apart = [&](i32 a, i32 b) { return distance(m.at[usize(a)], m.at[usize(b)]); };
  for (const Edge& e : edges) {
    const f32 l = apart(e.a, e.b);
    const auto longest = [&](i32 o) { return o < 0 || (l > 1.05f * apart(e.a, o) && l > 1.05f * apart(e.b, o)); };
    pairs.push(e.a), pairs.push(e.b), length.push(l),
        eases.push((e.right >= 0 && longest(e.left) && longest(e.right) ? m.fabric.slant : m.fabric.stretch) * l);
    if (e.right < 0) continue;
    // Across the slant the other two corners of the square hold as well, or cloth would be stiff one way and slack the other.
    if (longest(e.left) && longest(e.right))
      pairs.push(e.left), pairs.push(e.right), length.push(apart(e.left, e.right)), eases.push(m.fabric.slant * apart(e.left, e.right));
    if (m.fabric.fold > 0) quads.push(e.a), quads.push(e.b), quads.push(e.left), quads.push(e.right);
  }
  {
    const Span<i32> lanes = grouped(s, pairs.span(), 2);
    c.threads_ = int(lanes.size() / 4), c.thread_ = c.keep_.make<Thread4>(usize(c.threads_)).data;
    for (usize i = 0; i < lanes.size(); i++) {
      Thread4& t = c.thread_[i >> 2];
      const int l = int(i & 3), k = lanes[i];
      t.a[l] = k < 0 ? n : pairs[usize(2 * k)], t.b[l] = k < 0 ? n : pairs[usize(2 * k + 1)];
      t.length.set(l, k < 0 ? 0 : length[usize(k)]), t.give.set(l, k < 0 ? 1 : eases[usize(k)]);
    }
  }
  if (!quads.empty()) {
    const Span<i32> lanes = grouped(s, quads.span(), 4);
    c.folds_ = int(lanes.size() / 4), c.fold_ = c.keep_.make<Fold4>(usize(c.folds_)).data;
    for (usize i = 0; i < lanes.size(); i++) {
      Fold4& t = c.fold_[i >> 2];
      const int l = int(i & 3), k = lanes[i];
      f32 w[4] = {}, ease = 1;
      if (k >= 0) {
        const Vec3 a = m.at[usize(quads[usize(4 * k)])], b = m.at[usize(quads[usize(4 * k + 1)])], u = m.at[usize(quads[usize(4 * k + 2)])],
                   v = m.at[usize(quads[usize(4 * k + 3)])];
        const f32 c1 = cotangent(b - a, u - a), c2 = cotangent(b - a, v - a), c3 = cotangent(a - b, u - b), c4 = cotangent(a - b, v - b);
        w[0] = c3 + c4, w[1] = c1 + c2, w[2] = -c1 - c3, w[3] = -c2 - c4;
        ease = (eq::length(cross(b - a, u - a)) + eq::length(cross(b - a, v - a))) / (6 * m.fabric.fold);
      }
      for (int q = 0; q < 4; q++) t.of[q][l] = k < 0 ? n : quads[usize(4 * k + q)], t.k[q].set(l, w[q]);
      t.give.set(l, ease);
    }
  }
  {
    Array<i32> corners(from);
    for (int i = 0; i < 3 * faces; i++) corners.push(i32(m.triangles[usize(i)]));
    const Span<i32> lanes = grouped(s, corners.span(), 3);
    c.faces_ = int(lanes.size() / 4), c.face_ = c.keep_.make<Face4>(usize(c.faces_)).data;
    for (usize i = 0; i < lanes.size(); i++) {
      const int l = int(i & 3), f = lanes[i];
      for (int k = 0; k < 3; k++) c.face_[i >> 2].of[k][l] = f < 0 ? n : corner(f, k);
      c.face_[i >> 2].there.set(l, f < 0 ? 0 : 1);
    }
  }
  // How far each corner is from the nearest one that is held, along the threads: Dijkstra, without a queue, for there are few.
  bool any = false;
  Span<f32> far = s.make<f32>(usize(n));
  Span<i32> to = s.make<i32>(usize(n));
  for (int i = 0; i < n; i++) {
    const bool held = c.p_[i][3] == 0 && mass[usize(i)] > 0;
    far[usize(i)] = held ? 0 : 1e9f, to[usize(i)] = held ? i : n, any = any || held;
  }
  if (any) {
    for (bool again = true; again;) {
      again = false;
      for (const Edge& e : edges) {
        const f32 l = apart(e.a, e.b);
        for (const auto& [x, y] : {std::pair{e.a, e.b}, std::pair{e.b, e.a}})
          if (far[usize(x)] + l < far[usize(y)] - 1e-6f) far[usize(y)] = far[usize(x)] + l, to[usize(y)] = to[usize(x)], again = true;
      }
    }
    c.tether_ = c.keep_.make<Tether4>(room / 4).data;
    for (usize i = 0; i < room; i++) {
      const bool is = i < usize(n) && far[i] < 1e8f;
      // The way along the edges goes in steps where a thread goes straight, so it is never too short.
      c.tether_[i >> 2].to[i & 3] = is ? to[i] : n, c.tether_[i >> 2].length.set(int(i & 3), is && far[i] > 0 ? far[i] * 1.005f : 1e9f);
    }
  }
  c.ruffle();
  return &c;
}
// No cloth is quite flat, and one that were could not begin to fold: pressed together it would stay a board. A hair's breadth is enough.
void Cloth::ruffle() {
  ScratchScope s;
  Span<Vec3> n = s.make<Vec3>(usize(count_));
  slopes(n);
  for (int i = 0; i < count_; i++) {
    const f32 by = f32(hash64(&i, sizeof i) & 1023) / 1023 - .5f;
    if (p_[i][3] > 0) p_[i] += wide(n[usize(i)] * (.0006f * by));
  }
}
void Cloth::put(Span<const Vec3> at) {
  EQ_ASSERT(int(at.size()) == count_, "as many places as corners");
  for (int i = 0; i < count_; i++) {
    const f32 w = p_[i][3];
    p_[i] = was_[i] = aim_[i] = wide(at[usize(i)], w), v_[i] = F4::zero();
  }
  ruffle();
}
void Cloth::go(Span<const Vec3> speed) {
  EQ_ASSERT(int(speed.size()) == count_, "a speed for every corner");
  for (int i = 0; i < count_; i++) v_[i] = wide(speed[usize(i)]);
}
void Cloth::shift(Vec3 by) {
  const F4 all = wide(by);
  for (int i = 0; i < count_; i++) p_[i] += all, was_[i] += all, aim_[i] += all;
}
// Weight and wind, into the speeds. The air pushes on a face that stands across it and slips along one that does not.
void Cloth::blow(const Air& air, Vec3 gravity, f32 h) {
  const F4 g = wide(gravity * h), nought = F4::zero(), third(1 / 3.f), one(1.f);
  for (int i = 0; i < count_; i++) v_[i] += p_[i][3] > 0 ? g : nought;
  const F4 half(.6f * h / fabric_.weight), drag(max(0.f, fabric_.drag - fabric_.lift)), lift(fabric_.lift);
  for (int i = 0; i < faces_; i++) {
    const Face4& f = face_[i];
    const Four a = take(p_, f.of[0]), b = take(p_, f.of[1]), c = take(p_, f.of[2]);
    Four u = take(v_, f.of[0]), v = take(v_, f.of[1]), w = take(v_, f.of[2]);
    const V3x4 n = anim::normalize(cross(b.p - a.p, c.p - a.p));
    const V3x4 rel = air.at((a.p + b.p + c.p) * third) - (u.p + v.p + w.p) * third;
    const F4 across = dot(rel, n), fast = length(rel);
    // No stronger in one step than what brings the face to the speed of the air.
    const F4 share = half * fast / (one + half * fast * (drag + lift)) * f.there;
    const V3x4 by = (rel * (drag * abs(across) / max(fast, F4(1e-4f))) + n * (lift * across)) * share;
    // Of the weight of a face each corner has a third, and it has other faces as well: together they come to one.
    const auto on = [&](Four& s, const Four& p) {
      s.p += select(p.w > nought, by * (p.w * third * F4(fabric_.weight) * length(cross(b.p - a.p, c.p - a.p)) * F4(.5f)), V3x4::zero());
    };
    on(u, a), on(v, b), on(w, c);
    give(v_, f.of[0], u), give(v_, f.of[1], v), give(v_, f.of[2], w);
  }
}
void Cloth::collide(const Around& around, f32 from, f32 to, f32 h) {
  const F4 thick(fabric_.thick), one(1.f), nought = F4::zero();
  const usize rounds = around.rounds.size();
  const bool moves = around.before.size() == rounds, worn = !around.skin.empty();
  // The ground is told as it is at the end of the step.
  const Vec3 ride = around.goes * h;
  const V3x4 rides = spread(ride);
  const f32 level = around.ground - dot(around.up, ride) * ((1 - to) / (to - from));
  EQ_ASSERT(!worn || (int(around.skin.size()) >= count_ && around.skinBefore.size() == around.skin.size() && around.out.size() == around.skin.size()),
            "skin for every corner");
  for (int i = 0; i < count_; i += 4) {
    F4 a = p_[i], b = p_[i + 1], c = p_[i + 2], w = p_[i + 3];
    transpose(a, b, c, w);
    F4 d = was_[i], e = was_[i + 1], f = was_[i + 2], unused = was_[i + 3];
    transpose(d, e, f, unused);
    V3x4 p{a, b, c};
    const V3x4 was{d, e, f};
    const B4 free = w > nought;
    // Pushed out along the way by `deep`, and held back along the surface by as much of its slide as the push is worth.
    const auto push = [&](F4 deep, V3x4 n, V3x4 own) {
      const B4 hit = (deep > nought) & free;
      if (!any(hit)) return;
      const V3x4 slid = p - was - own, side = slid - n * dot(slid, n);
      const F4 l = length(side), hold = min(one, deep * fabric_.rub / max(l, F4(1e-9f)));
      p = select(hit, p + n * deep - side * hold, p);
    };
    for (usize k = 0; k < rounds; k++) {
      Round r = around.rounds[k];
      Vec3 da, db;
      if (moves) {
        const Round& q = around.before[k];
        da = (r.a - q.a) * (to - from), db = (r.b - q.b) * (to - from);
        r.a = lerp(q.a, r.a, to), r.b = lerp(q.b, r.b, to);
      }
      const V3x4 A = spread(r.a), line = spread(r.b - r.a), off = p - A;
      const F4 t = anim::saturate(dot(off, line) * F4(1 / max(lengthSquared(r.b - r.a), 1e-12f)));
      const V3x4 out = off - line * t;
      const F4 l = length(out), deep = F4(r.at) + F4(r.bt - r.at) * t + thick - l;
      push(deep, out * (one / max(l, F4(1e-9f))), spread(da) + spread(db - da) * t);
    }
    if (worn) {
      const auto four = [&](Span<const Vec3> q) {
        const auto one_ = [&](int k) { return q[usize(min(i + k, count_ - 1))]; };
        return eq::wide(one_(0), one_(1), one_(2), one_(3));
      };
      const V3x4 before = four(around.skinBefore), goes = four(around.skin) - before, n = four(around.out);
      push(dot(before + goes * F4(to) - p, n) + thick, n, goes * F4(to - from));
    }
    push(F4(level) + thick - dot(p, spread(around.up)), spread(around.up), rides);
    a = p.x, b = p.y, c = p.z;
    transpose(a, b, c, w);
    p_[i] = a, p_[i + 1] = b, p_[i + 2] = c, p_[i + 3] = w;
  }
}
void Cloth::step(f32 dt, int steps, const Around& around) {
  EQ_PROFILE("soft: cloth");
  if (!(dt > 0) || steps < 1) return;
  const f32 h = dt / f32(steps), back = 1 / (h * h);
  const F4 one(1.f), nought = F4::zero();
  for (int i = 0; i < count_; i++) start_[i] = p_[i];
  const F4 keeps(exp(-fabric_.inner * h)), goes = wide(around.goes);
  for (int n = 0; n < steps; n++) {
    Wind w = around.wind;
    w.seconds += f64(h) * n;
    blow(Air(w), around.gravity, h);
    const f32 to = f32(n + 1) / f32(steps);
    for (int i = 0; i < count_; i++) {
      was_[i] = p_[i];
      if (p_[i][3] > 0) p_[i] += (v_[i] * h) * F4(1, 1, 1, 0);
      else {
        F4 q = lerp(start_[i], aim_[i], F4(to));
        q.set(3, 0), p_[i] = q;
      }
    }
    for (int i = 0; i < folds_; i++) {
      const Fold4& f = fold_[i];
      Four c[4];
      V3x4 bent = V3x4::zero();
      F4 sum = f.give * back;
      for (int k = 0; k < 4; k++) c[k] = take(p_, f.of[k]), bent += c[k].p * f.k[k], sum += c[k].w * f.k[k] * f.k[k];
      const V3x4 by = bent * (F4(-1.f) / sum);
      for (int k = 0; k < 4; k++) c[k].p += by * (c[k].w * f.k[k]), give(p_, f.of[k], c[k]);
    }
    for (int i = 0; i < threads_; i++) {
      const Thread4& t = thread_[i];
      Four a = take(p_, t.a), b = take(p_, t.b);
      const V3x4 d = b.p - a.p;
      const F4 l = length(d), by = (l - t.length) / ((a.w + b.w + t.give * back) * max(l, F4(1e-9f)));
      a.p += d * (by * a.w), b.p -= d * (by * b.w);
      give(p_, t.a, a), give(p_, t.b, b);
    }
    if (tether_)
      for (int i = 0; i < count_; i += 4) {
        const Tether4& t = tether_[i >> 2];
        const i32 own[4] = {i, i + 1, i + 2, i + 3};
        Four a = take(p_, own);
        const Four b = take(p_, t.to);
        const V3x4 d = b.p - a.p;
        const F4 l = length(d), over = max(nought, l - t.length) / max(l, F4(1e-9f));
        if (!any(over > nought)) continue;
        a.p += d * select(a.w > nought, over, nought);
        give(p_, own, a);
      }
    collide(around, f32(n) / f32(steps), to, h);
    const F4 pace = one * (1 / h);
    if (around.fastest > 0) {
      for (int i = 0; i < count_; i++) {
        const F4 v = ((p_[i] - was_[i]) * pace - goes) * keeps;
        v_[i] = v * F4(min(1.f, around.fastest / max(1e-6f, eq::length(narrow(v))))) + goes;
      }
    } else {
      for (int i = 0; i < count_; i++) v_[i] = ((p_[i] - was_[i]) * pace - goes) * keeps + goes;
    }
  }
}
void Cloth::slopes(Span<Vec3> to) const {
  for (int i = 0; i < count_; i++) to[usize(i)] = {};
  for (int i = 0; i < faces_; i++) {
    const Face4& f = face_[i];
    for (int l = 0; l < 4; l++) {
      if (!(f.there[l] > 0)) continue;
      const Vec3 a = at(f.of[0][l]), n = cross(at(f.of[1][l]) - a, at(f.of[2][l]) - a);
      for (int k = 0; k < 3; k++) to[usize(f.of[k][l])] += n;
    }
  }
  for (int i = 0; i < count_; i++) to[usize(i)] = eq::normalize(to[usize(i)], {0, 1, 0});
}
f32 Cloth::stretched() const {
  f32 most = 0;
  for (int i = 0; i < threads_; i++)
    for (int l = 0; l < 4; l++)
      if (thread_[i].length[l] > 0) most = max(most, distance(at(thread_[i].a[l]), at(thread_[i].b[l])) / thread_[i].length[l] - 1);
  return most;
}
} // namespace eq::soft
