#include "horse/tree.h"

namespace eq::horse {
Sym3 turned(Quat q, const Sym3& m) {
  const Mat3 r = toMat3(q);
  const Vec3 a = mul(m, Vec3{r.c[0].x, r.c[1].x, r.c[2].x}), b = mul(m, Vec3{r.c[0].y, r.c[1].y, r.c[2].y}), c = mul(m, Vec3{r.c[0].z, r.c[1].z, r.c[2].z});
  const Vec3 x{r.c[0].x, r.c[1].x, r.c[2].x}, y{r.c[0].y, r.c[1].y, r.c[2].y}, z{r.c[0].z, r.c[1].z, r.c[2].z};
  return {dot(x, a), dot(y, b), dot(z, c), dot(x, b), dot(x, c), dot(y, c)};
}
Sym3 pointMass(f32 m, Vec3 c) {
  return {m * (c.y * c.y + c.z * c.z), m * (c.x * c.x + c.z * c.z), m * (c.x * c.x + c.y * c.y), -m * c.x * c.y, -m * c.x * c.z, -m * c.y * c.z};
}
Sym3 ellipsoid(f32 m, Vec3 h) { return {m * .2f * (h.y * h.y + h.z * h.z), m * .2f * (h.x * h.x + h.z * h.z), m * .2f * (h.x * h.x + h.y * h.y), 0, 0, 0}; }
Sym3 rod(f32 m, Vec3 h) {
  const f32 k = m / 3;
  return {k * (h.y * h.y + h.z * h.z), k * (h.x * h.x + h.z * h.z), k * (h.x * h.x + h.y * h.y), 0, 0, 0};
}

u32 Model::add(const Link& given) {
  EQ_CHECK(links < kMaxLinks && given.parent < i32(links), "a parent comes before its child");
  EQ_CHECK((given.joint != Joint::Free) || links == 0, "only the root is free");
  const u32 n = given.joint == Joint::Hinge ? 1 : given.joint == Joint::Ball ? 3 : 6;
  EQ_CHECK(dofs + n <= kMaxDofs, "too many joints");
  Link& l = link[links] = given;
  l.dof = u8(dofs), l.dofs = u8(n);
  for (u32 i = 0; i < n; i++) {
    const u32 d = dofs + i;
    owner[d] = u8(links);
    u32 before = 0;
    if (i > 0) {
      before = depth[d - 1] + 1u;
      for (u32 k = 0; k < before; k++) path[d][k] = path[d - 1][k];
    } else if (given.parent >= 0) {
      const u32 up = last(u32(given.parent));
      before = depth[up] + 1u;
      for (u32 k = 0; k < before; k++) path[d][k] = path[up][k];
    }
    EQ_CHECK(before < kMaxDepth, "too long a chain");
    depth[d] = u8(before);
    path[d][before] = u8(d);
  }
  dofs += n;
  mass += given.mass;
  return links++;
}

namespace {
EQ_INLINE Spatial operator+(Spatial a, Spatial b) { return {a.w + b.w, a.v + b.v}; }
EQ_INLINE Spatial operator*(Spatial a, f32 s) { return {a.w * s, a.v * s}; }
EQ_INLINE f32 dot(const Spatial& a, const Spatial& b) { return dot(a.w, b.w) + dot(a.v, b.v); }
EQ_INLINE Spatial crossMove(const Spatial& a, const Spatial& b) { return {cross(a.w, b.w), cross(a.w, b.v) + cross(a.v, b.w)}; }
EQ_INLINE Spatial crossForce(const Spatial& a, const Spatial& f) { return {cross(a.w, f.w) + cross(a.v, f.v), cross(a.w, f.v)}; }
// What a body needs to go like this. c is its middle seen from the point about which all is written.
EQ_INLINE Spatial massTimes(f32 m, const Sym3& about, Vec3 c, const Spatial& a) {
  const Vec3 f = m * (a.v + cross(a.w, c));
  return {mul(about, a.w) + cross(c, f), f};
}
// a -= k * b, and the sum of the products, over the first n. Four at once: the lists have room behind them.
EQ_INLINE void less(f32* a, const f32* b, f32 k, u32 n) {
  const F4 s(k);
  u32 i = 0;
  for (; i + 4 <= n; i += 4) (F4::load(a + i) - s * F4::load(b + i)).store(a + i);
  for (; i < n; i++) a[i] -= k * b[i];
}
EQ_INLINE f32 product(const f32* a, const f32* b, u32 n) {
  f32 s = 0;
  for (u32 i = 0; i < n; i++) s += a[i] * b[i];
  return s;
}
constexpr f32 kFastest = 90;  // rad/s: beyond it nothing alive turns, and numbers stay finite
}  // namespace

void between(const Model& m, const State& a, const State& b, f32 share, State& out) {
  out.p = lerp(a.p, b.p, share), out.q = nlerp(a.q, b.q, share);
  for (u32 d = 0; d < m.dofs; d++) out.angle[d] = lerp(a.angle[d], b.angle[d], share), out.speed[d] = lerp(a.speed[d], b.speed[d], share);
  for (u32 i = 1; i < m.links; i++)
    if (m.link[i].joint == Joint::Ball) out.turn[i] = nlerp(a.turn[i], b.turn[i], share);
}
void place(const Model& m, const State& s, Work& w) {
  Vec3 sum;
  for (u32 i = 0; i < m.links; i++) {
    const Link& l = m.link[i];
    const bool root = l.parent < 0;
    const Quat up = root ? s.q : w.q[l.parent];
    const Vec3 at = root ? s.p : w.p[l.parent];
    Spatial own;
    if (l.joint == Joint::Free) {
      w.p[i] = s.p, w.q[i] = s.q;
      for (u32 k = 0; k < 3; k++) {
        Vec3 e;
        e[int(k)] = 1;
        w.axis[k] = {{}, e}, w.axis[k + 3] = {e, {}};
      }
      own = {{s.speed[3], s.speed[4], s.speed[5]}, {s.speed[0], s.speed[1], s.speed[2]}};
    } else {
      w.p[i] = at + rotate(up, l.at);
      if (l.joint == Joint::Hinge) {
        const Quat q = normalize(up * l.rest);
        w.q[i] = normalize(q * Quat::around(l.axis, s.angle[l.dof]));
        const Vec3 a = rotate(q, l.axis);
        w.axis[l.dof] = {a, cross(w.p[i] - w.p[0], a)};
        own = w.axis[l.dof] * s.speed[l.dof];
      } else {
        w.q[i] = normalize(up * s.turn[i] * l.rest);
        const Mat3 r = toMat3(up);
        for (u32 k = 0; k < 3; k++) {
          w.axis[l.dof + k] = {r.c[k], cross(w.p[i] - w.p[0], r.c[k])};
          own = own + w.axis[l.dof + k] * s.speed[l.dof + k];
        }
      }
    }
    w.moves[i] = root ? own : w.moves[l.parent] + own;
    w.middle[i] = w.p[i] + rotate(w.q[i], l.middle);
    sum += l.mass * (w.middle[i] - w.p[0]);
  }
  w.centre = w.p[0] + sum / max(m.mass, 1e-6f);
}

void wants(const Model& m, const State& s, const Work& w, Span<const f32> accel, Span<f32> torque, f32 gravity) {
  Spatial a[kMaxLinks], f[kMaxLinks];
  for (u32 i = 0; i < m.links; i++) {
    const Link& l = m.link[i];
    const bool root = l.parent < 0;
    Spatial own, more;
    for (u32 k = 0; k < l.dofs; k++) {
      own = own + w.axis[l.dof + k] * s.speed[l.dof + k];
      if (accel.count) more = more + w.axis[l.dof + k] * accel[l.dof + k];
    }
    // The point about which all is written goes along with a free root.
    if (l.joint == Joint::Free) more.v -= cross(own.w, own.v);
    a[i] = root ? Spatial{{}, {0, gravity, 0}} : a[l.parent] + crossMove(w.moves[l.parent], own);
    a[i] = a[i] + more;
    const Sym3 about = turned(w.q[i], l.inertia);
    const Vec3 c = w.middle[i] - w.p[0];
    f[i] = massTimes(l.mass, about, c, a[i]) + crossForce(w.moves[i], massTimes(l.mass, about, c, w.moves[i])) + w.pushed[i] * -1.f;
  }
  for (u32 i = m.links; i-- > 0;) {
    const Link& l = m.link[i];
    for (u32 k = 0; k < l.dofs; k++) torque[l.dof + k] = dot(w.axis[l.dof + k], f[i]);
    if (l.parent >= 0) f[l.parent] = f[l.parent] + f[i];
  }
}

Spatial momentum(const Model& m, const Work& w) {
  Spatial sum;
  for (u32 i = 0; i < m.links; i++) sum = sum + massTimes(m.link[i].mass, turned(w.q[i], m.link[i].inertia), w.middle[i] - w.p[0], w.moves[i]);
  sum.w -= cross(w.centre - w.p[0], sum.v);
  return sum;
}
f32 energy(const Model& m, const Work& w, f32 gravity) {
  f32 e = 0;
  for (u32 i = 0; i < m.links; i++) {
    const f32 k = m.link[i].mass;
    e += .5f * dot(w.moves[i], massTimes(k, turned(w.q[i], m.link[i].inertia), w.middle[i] - w.p[0], w.moves[i])) + k * gravity * w.middle[i].y;
  }
  return e;
}

namespace {
// The mass matrix, from what hangs on each joint.
void weigh(const Model& m, Work& w) {
  f32 mass[kMaxLinks];
  Vec3 first[kMaxLinks];
  Sym3 second[kMaxLinks];
  for (u32 i = 0; i < m.links; i++) {
    const Vec3 c = w.middle[i] - w.p[0];
    mass[i] = m.link[i].mass, first[i] = mass[i] * c;
    second[i] = turned(w.q[i], m.link[i].inertia) + pointMass(mass[i], c);
  }
  for (u32 i = m.links; i-- > 0;) {
    const Link& l = m.link[i];
    for (u32 k = 0; k < l.dofs; k++) {
      const u32 d = l.dof + k;
      const Spatial& a = w.axis[d];
      const Spatial f{mul(second[i], a.w) + cross(first[i], a.v), mass[i] * a.v + cross(a.w, first[i])};
      const u8* path = m.path[d];
      for (u32 t = 0; t <= m.depth[d]; t++) w.mass[d][t] = dot(w.axis[path[t]], f);
      w.mass[d][m.depth[d]] += m.armature[d];
    }
    if (l.parent >= 0) mass[l.parent] += mass[i], first[l.parent] += first[i], second[l.parent] = second[l.parent] + second[i];
  }
}
// M = transpose(L) D L. The noughts between two legs stay noughts.
void split(const Model& m, Work& w) {
  for (u32 d = m.dofs; d-- > 0;) {
    f32* row = w.mass[d];
    const u32 n = m.depth[d];
    const f32 one = 1 / max(row[n], 1e-9f);
    w.along[d] = one, w.root[d] = sqrt(one);
    const u8* path = m.path[d];
    for (u32 t = n; t-- > 0;) {
      const f32 k = row[t] * one;
      less(w.mass[path[t]], row, k, t + 1);
      row[t] = k;
    }
  }
}
void divide(const Model& m, const Work& w, f32* x) {
  for (u32 d = m.dofs; d-- > 0;)
    for (u32 t = m.depth[d]; t-- > 0;) x[m.path[d][t]] -= w.mass[d][t] * x[d];
  for (u32 d = 0; d < m.dofs; d++) {
    x[d] *= w.along[d];
    for (u32 t = 0; t < m.depth[d]; t++) x[d] -= w.mass[d][t] * x[m.path[d][t]];
  }
}
}  // namespace

void Solver::begin(f32 h, f32 gravity) { h_ = h, g_ = gravity, trees_ = rows_ = count_ = 0, full_ = false; }

u32 Solver::add(const Model& m, State& s, Span<Drive> drives, Work& w) {
  EQ_CHECK(trees_ < kMaxTrees, "too many bodies in one step");
  place(m, s, w);
  weigh(m, w);
  f32 against[kMaxDofs], go[kMaxDofs];
  wants(m, s, w, {}, {against, m.dofs}, g_);
  const u32 skip = m.link[0].joint == Joint::Free ? 6 : 0;
  for (u32 d = 0; d < m.dofs; d++) {
    go[d] = -h_ * against[d];
    if (d < skip || !drives.count) continue;
    Drive& r = drives[d];
    const f32 v = s.speed[d];
    f32 torque = r.torque, firm = r.drag;
    // How much it gives now. If that is more than it can, it gives what it can and no longer feels the way.
    const f32 would = r.torque + r.stiff * r.off - r.damp * v;
    if (would > r.most || would < r.least) torque = clamp(would, r.least, r.most), r.gave = torque;
    else torque += r.stiff * r.off, firm += r.damp + h_ * r.stiff, r.gave = 1e30f;
    go[d] += h_ * (torque - firm * v);
    w.mass[d][m.depth[d]] += h_ * firm;
  }
  split(m, w);
  divide(m, w, go);
  for (u32 d = 0; d < m.dofs; d++) {
    // Into the coordinates in which a push of one always gives a speed of one.
    f32 v = s.speed[d] + go[d];
    for (u32 t = 0; t < m.depth[d]; t++) v += w.mass[d][t] * (s.speed[m.path[d][t]] + go[m.path[d][t]]);
    w.free[d] = v / w.root[d];
  }
  tree_[trees_] = {&m, &s, &w, drives};
  return trees_++;
}

Row* Solver::row() {
  if (rows_ == kMaxRows) return full_ = true, nullptr;
  Row& r = row_[rows_++];
  r.normal = -1, r.pair = 0, r.rub = 0, r.treeA = r.treeB = Row::kNone, r.dofA = r.dofB = 0;
  return &r;
}

void Solver::ask(Row& r, u32 tree, u32 link, Vec3 p, Vec3 n, u32 otherTree, u32 otherLink) {
  const auto side = [&](u32 t, u32 l, Vec3 dir, f32* out) {
    const Model& m = *tree_[t].m;
    const Work& w = *tree_[t].w;
    const u32 last = m.last(l), depth = m.depth[last];
    const u8* path = m.path[last];
    const Spatial f{cross(p - w.p[0], dir), dir};
    for (u32 k = 0; k <= depth; k++) out[k] = dot(w.axis[path[k]], f);
    for (u32 k = depth + 1; k-- > 0;) {
      less(out, w.mass[path[k]], out[k], k);
      out[k] *= w.root[path[k]];
    }
    return u8(last);
  };
  r.treeA = u8(tree), r.dofA = side(tree, link, n, r.a);
  if (otherTree != Row::kNone) r.treeB = u8(otherTree), r.dofB = side(otherTree, otherLink, -n, r.b);
}

void Solver::ready(Row& r, const Hold& c, f32 gap, f32 speed, f32 least, f32 most) {
  const Model& ma = *tree_[r.treeA].m;
  const u32 na = ma.depth[r.dofA] + 1u;
  f32 k = product(r.a, r.a, na);
  if (r.treeB != Row::kNone) {
    const Model& mb = *tree_[r.treeB].m;
    const u32 nb = mb.depth[r.dofB] + 1u;
    k += product(r.b, r.b, nb);
    // Two places of one body share the way to the root.
    if (r.treeA == r.treeB)
      for (u32 t = 0; t < min(na, nb) && ma.path[r.dofA][t] == mb.path[r.dofB][t]; t++) k += 2 * r.a[t] * r.b[t];
  }
  if (c.stiff > 0 || c.damp > 0) {
    // A spring with a damper, worked out for the end of the step.
    const f32 give = 1 / (c.damp + h_ * c.stiff);
    r.soft = give / h_, r.want = speed - gap * c.stiff * give;
  } else {
    r.soft = 0, r.want = speed + (gap > 0 ? -gap / h_ : min(-.2f * gap / h_, 1.f));
  }
  // Something light goes with him, and what it takes on is as good as a give.
  r.soft += c.light;
  r.one = 1 / max(k + r.soft, 1e-12f);
  r.least = least * h_, r.most = most * h_, r.took = 0;
}

EQ_INLINE void Solver::take(Row& r, f32 impulse) {
  const auto side = [impulse](const Tree& t, u32 last, const f32* z) {
    const Model& m = *t.m;
    const u8* path = m.path[last];
    f32* y = t.w->free;
    for (u32 k = 0; k <= m.depth[last]; k++) y[path[k]] += z[k] * impulse;
  };
  side(tree_[r.treeA], r.dofA, r.a);
  if (r.treeB != Row::kNone) side(tree_[r.treeB], r.dofB, r.b);
}

i32 Solver::point(u32 tree, u32 link, Vec3 p, Vec3 n, const Hold& c, u32 otherTree, u32 otherLink) {
  if (count_ == kMaxPoints || rows_ + (c.rub > 0 ? 3 : 1) > kMaxRows) return full_ = true, -1;
  Row& r = *row();
  const i16 first = i16(rows_ - 1);
  ask(r, tree, link, p, n, otherTree, otherLink);
  ready(r, c, c.gap, c.speed + dot(c.carried, n), c.least, c.most);
  r.took = clamp(c.warm, r.least, r.most);
  Told& t = told_[count_];
  t = {first, 1, n, {}, {}};
  if (c.rub > 0) {
    basis(n, t.t, t.u);
    t.count = 3;
    for (int k = 0; k < 2; k++) {
      Row& s = *row();
      const Vec3 d = k ? t.u : t.t;
      ask(s, tree, link, p, d, otherTree, otherLink);
      ready(s, {.light = c.light}, 0, dot(c.carried, d), -1e9f, 1e9f);
      s.took = dot(c.warmRub, d), s.normal = first, s.rub = c.rub, s.pair = k ? 0 : 1;
    }
  }
  return i32(count_++);
}

i32 Solver::pin(u32 tree, u32 link, Vec3 p, Vec3 off, const Hold& c, u32 otherTree, u32 otherLink) {
  if (count_ == kMaxPoints || rows_ + 3 > kMaxRows) return full_ = true, -1;
  Told& t = told_[count_];
  t = {i16(rows_), 4, {1, 0, 0}, {0, 1, 0}, {0, 0, 1}};
  for (int k = 0; k < 3; k++) {
    Row& r = *row();
    Vec3 d;
    d[k] = 1;
    ask(r, tree, link, p, d, otherTree, otherLink);
    ready(r, c, 0, c.carried[k], -c.most, c.most);
    // It pulls back from either side alike.
    r.want -= off[k] * (r.soft > 0 ? c.stiff / (c.damp + h_ * c.stiff) : .2f / h_);
    r.took = clamp(c.warmRub[k], r.least, r.most);
  }
  return i32(count_++);
}

void Solver::limit(u32 tree, u32 dof, f32 sign, const Hold& c) {
  Row* r = row();
  if (!r) return;
  const Model& m = *tree_[tree].m;
  const Work& w = *tree_[tree].w;
  const u32 depth = m.depth[dof];
  const u8* path = m.path[dof];
  for (u32 k = 0; k < depth; k++) r->a[k] = 0;
  r->a[depth] = sign;
  for (u32 k = depth + 1; k-- > 0;) {
    less(r->a, w.mass[path[k]], r->a[k], k);
    r->a[k] *= w.root[path[k]];
  }
  r->treeA = u8(tree), r->dofA = u8(dof);
  ready(*r, c, c.gap, c.speed, c.least, c.most);
  r->took = clamp(c.warm, r->least, r->most);
}

void Solver::solve(u32 rounds) {
  for (u32 i = 0; i < rows_; i++)
    if (row_[i].took != 0) take(row_[i], row_[i].took);
  const auto speed = [&](const Row& r) {
    const auto side = [](const Tree& t, u32 last, const f32* z) {
      const Model& m = *t.m;
      const u8* path = m.path[last];
      const f32* y = t.w->free;
      f32 s = 0;
      for (u32 k = 0; k <= m.depth[last]; k++) s += z[k] * y[path[k]];
      return s;
    };
    f32 v = side(tree_[r.treeA], r.dofA, r.a);
    if (r.treeB != Row::kNone) v += side(tree_[r.treeB], r.dofB, r.b);
    return v;
  };
  for (u32 round = 0; round < rounds; round++) {
    for (u32 i = 0; i < rows_; i++) {
      Row& r = row_[i];
      const f32 to = r.took + (r.want - speed(r) - r.soft * r.took) * r.one;
      if (r.pair) {
        // Sideways it holds as much in every direction, so both are cut together.
        Row& s = row_[i + 1];
        const f32 other = s.took + (s.want - speed(s) - s.soft * s.took) * s.one, most = r.rub * max(0.f, row_[r.normal].took), n = to * to + other * other;
        const f32 k = n > most * most ? most / sqrt(n) : 1.f, a = to * k, b = other * k;
        take(r, a - r.took), take(s, b - s.took);
        r.took = a, s.took = b, i++;
        continue;
      }
      const f32 now = clamp(to, r.least, r.most);
      if (now != r.took) take(r, now - r.took), r.took = now;
    }
  }
}

void Solver::finish() {
  for (u32 i = 0; i < count_; i++) {
    const Told& t = told_[i];
    Contact& c = points_[i];
    const Row* r = row_ + t.row;
    if (t.count == 4) c.rubbed = {r[0].took, r[1].took, r[2].took}, c.push = 0, c.force = c.rubbed / h_;
    else {
      c.push = r[0].took;
      c.rubbed = t.count == 3 ? t.t * r[1].took + t.u * r[2].took : Vec3{};
      c.force = (t.n * c.push + c.rubbed) / h_;
    }
  }
  for (u32 n = 0; n < trees_; n++) {
    const Model& m = *tree_[n].m;
    State& s = *tree_[n].s;
    Work& w = *tree_[n].w;
    const Span<Drive> drives = tree_[n].drives;
    for (u32 d = 0; d < m.dofs; d++) {
      f32 v = w.free[d] * w.root[d];
      for (u32 t = 0; t < m.depth[d]; t++) v -= w.mass[d][t] * s.speed[m.path[d][t]];
      s.speed[d] = clamp(v, -kFastest, kFastest);
      if (drives.count && drives[d].gave == 1e30f) drives[d].gave = drives[d].torque + drives[d].stiff * (drives[d].off - h_ * v) - drives[d].damp * v;
    }
    for (u32 i = 0; i < m.links; i++) {
      const Link& l = m.link[i];
      const f32* v = s.speed + l.dof;
      if (l.joint == Joint::Hinge) s.angle[l.dof] += h_ * v[0];
      else if (l.joint == Joint::Ball) s.turn[i] = integrate(s.turn[i], {v[0], v[1], v[2]}, h_);
      else s.p += h_ * Vec3{v[0], v[1], v[2]}, s.q = integrate(s.q, {v[3], v[4], v[5]}, h_);
      w.pushed[i] = {};
    }
  }
}
}  // namespace eq::horse
