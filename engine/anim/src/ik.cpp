#include "anim/ik.h"

namespace eq::anim {
namespace {
// How far apart the two ends of a limb may be: as far as asked at first, then slower and slower, and never quite all of it.
EQ_INLINE F4 stretched(F4 asked, F4 whole, F4 soft) {
  const F4 from = whole * soft, room = max(whole - from, F4(1e-5f));
  const F4 over = from + room * (F4(1.f) - exp(-(asked - from) / room));
  return select((asked > from) & (soft < F4(1.f)), over, min(asked, whole * .99999f));
}
Quat towards(Vec3 from, Vec3 to, f32 weight, f32 most) {
  const Quat q = Quat::between(from, to);
  const Vec3 v{q.x, q.y, q.z};
  const f32 s = eq::length(v), angle = 2 * atan2(s, q.w);
  if (s < 1e-7f) return {0, 0, 0, 1};
  return Quat::around(v * (1 / s), clamp(angle * weight, -most, most));
}
Quat turnOfFrame(const Frame& f) { return toQuat({{eq::normalize(f.x), eq::normalize(f.y), eq::normalize(f.z)}}); }
// Turns a joint where it stands, by a turn that is seen in the figure.
void turnJoint(const Skeleton& s, Pose p, Frame* figure, int joint, Quat by) {
  Transform t = p.get(joint);
  const int up = s.parent[joint];
  const Quat above = up < 0 ? Quat{0, 0, 0, 1} : turnOfFrame(figure[up]);
  t.q = eq::normalize(conjugate(above) * by * above * t.q);
  p.set(joint, t);
}
} // namespace
Bent4 bend(V3x4 root, V3x4 aim, V3x4 way, F4 upper, F4 lower, F4 soft) {
  const V3x4 line = aim - root;
  const F4 asked = length(line), whole = upper + lower, one(1.f);
  const B4 some = asked > F4(1e-6f);
  const V3x4 along = select(some, line * (one / select(some, asked, one)), V3x4(F4::zero(), F4(-1.f), F4::zero()));
  const F4 far = max(stretched(asked, whole, soft), abs(upper - lower) * 1.00001f + F4(1e-6f));
  // The middle lies on a circle about the line: so far along, and so far out.
  const F4 a = (far * far + upper * upper - lower * lower) / (far * 2.f), out = sqrt(max(F4::zero(), upper * upper - a * a));
  V3x4 side = way - along * dot(way, along);
  const F4 l = length(side);
  const B4 told = l > F4(1e-5f);
  // Told to bend along its own line it takes any side, the same one every time.
  const B4 flat = abs(along.y) < F4(.9f);
  const V3x4 any = cross(along, select(flat, V3x4(F4::zero(), one, F4::zero()), V3x4(one, F4::zero(), F4::zero())));
  side = select(told, side * (one / select(told, l, one)), normalize(any));
  const V3x4 end = root + along * far;
  return {root + along * a + side * out, end, length(aim - end)};
}
Bent bend(Vec3 root, Vec3 aim, Vec3 way, f32 upper, f32 lower, f32 soft) {
  const Bent4 b = bend(spread(root), spread(aim), spread(way), F4(upper), F4(lower), F4(soft));
  return {lane(b.middle, 0), lane(b.end, 0), b.short_[0]};
}
f32 reach(const Skeleton& s, Pose p, Frame* figure, const Limb& l, const Reach& to) {
  const Vec3 a = figure[l.upper].at, b = figure[l.lower].at, c = figure[l.end].at;
  const Quat lay = turnOfFrame(figure[l.end]);
  const f32 upper = distance(a, b), lower = distance(b, c);
  const Vec3 aim = lerp(c, to.at, to.weight);
  // It bends to the side to which it is bent already. A limb that is straight has none, and there its hinge says which.
  const Vec3 line = c - a, off = b - a, now = off - line * (dot(off, line) / max(lengthSquared(line), 1e-12f));
  const Vec3 hinge = turn(figure[l.lower], l.hinge), way = eq::length(now) > .01f * (upper + lower) ? now : cross(hinge, line);
  const Bent n = bend(a, aim, way, upper, lower, to.soft);
  turnJoint(s, p, figure, l.upper, Quat::between(eq::normalize(b - a), eq::normalize(n.middle - a)));
  toFigureBelow(s, p, l.upper, figure);
  turnJoint(s, p, figure, l.lower, Quat::between(eq::normalize(figure[l.end].at - figure[l.lower].at), eq::normalize(n.end - figure[l.lower].at)));
  toFigureBelow(s, p, l.lower, figure);
  // The end lies as it lay, or as it is told to.
  const Quat want = to.turns > 0 ? nlerp(lay, to.turned, to.turns) : lay;
  turnJoint(s, p, figure, l.end, want * conjugate(turnOfFrame(figure[l.end])));
  toFigureBelow(s, p, l.end, figure);
  return distance(figure[l.end].at, to.at);
}
namespace {
// A row in the middle of its work: how each joint lay, and which ones have come to the end of what they may do.
struct Working {
  const Skeleton& s;
  Pose p;
  Frame* figure;
  const Row& r;
  Quat lay[Row::kMost];
  f32 share[Row::kMost];
  Working(const Skeleton& s_, Pose p_, Frame* f_, const Row& r_) : s(s_), p(p_), figure(f_), r(r_) {
    EQ_ASSERT(r.count > 0 && r.count <= Row::kMost, "a row of joints");
    for (int i = 0; i < r.count; i++) lay[i] = p.get(r.joints[i]).q, share[i] = r.share[i];
  }
  const Frame& last() const { return figure[r.joints[r.count - 1]]; }
  // by: a turn for each, as an axis times its angle, seen in the figure as it stood before the first of them.
  void turnAll(const Vec3* by) {
    for (int i = 0; i < r.count; i++) {
      const f32 angle = eq::length(by[i]);
      if (!(angle > 0)) continue;
      const int j = r.joints[i];
      turnJoint(s, p, figure, j, Quat::around(by[i] * (1 / angle), min(angle, .6f)));
      Transform t = p.get(j);
      Quat off = conjugate(lay[i]) * t.q;
      if (off.w < 0) off = -off;
      const Vec3 v{off.x, off.y, off.z};
      const f32 h = eq::length(v);
      if (2 * atan2(h, off.w) >= r.most[i]) t.q = eq::normalize(lay[i] * Quat::around(v * (1 / h), r.most[i])), p.set(j, t), share[i] = 0;
    }
    toFigureBelow(s, p, r.joints[0], figure);
  }
};
} // namespace
// Every joint of the row turns at once, each as much as its share and its lever make it useful: the smallest turns that bring
// the tip there (damped least squares, S. Buss, "Introduction to inverse kinematics", 2004).
f32 bring(const Skeleton& s, Pose p, Frame* figure, const Row& row, Vec3 tip, Vec3 at, int turns, f32 near) {
  Working w(s, p, figure, row);
  f32 left = distance(apply(w.last(), tip), at);
  for (int n = 0; n < turns && left > near; n++) {
    const Vec3 end = apply(w.last(), tip), miss = at - end;
    Mat3 a = Mat3::zero();
    f32 size = 0;
    for (int i = 0; i < row.count; i++) {
      const Vec3 r = end - figure[row.joints[i]].at;
      const f32 l = lengthSquared(r), k = w.share[i];
      a = a + Mat3{{(Vec3(l, 0, 0) - r * r.x) * k, (Vec3(0, l, 0) - r * r.y) * k, (Vec3(0, 0, l) - r * r.z) * k}};
      size += l * k;
    }
    if (!(size > 0)) break;
    a = a + Mat3::diagonal(Vec3(size * .003f));
    const Vec3 u = cross(a.c[1], a.c[2]), v = cross(a.c[2], a.c[0]), k = cross(a.c[0], a.c[1]);
    const Vec3 y = Vec3(dot(u, miss), dot(v, miss), dot(k, miss)) * (1 / dot(a.c[0], u));
    Vec3 by[Row::kMost];
    for (int i = 0; i < row.count; i++) by[i] = cross(end - figure[row.joints[i]].at, y) * w.share[i];
    w.turnAll(by);
    left = distance(apply(w.last(), tip), at);
  }
  return left;
}
f32 face(const Skeleton& s, Pose p, Frame* figure, const Row& row, Vec3 eye, Vec3 ahead, Vec3 at, f32 weight, int turns) {
  Working w(s, p, figure, row);
  // Of the whole way only so much. Half a look is a look half as far.
  const Vec3 from = apply(w.last(), eye), was = eq::normalize(turn(w.last(), ahead)), wish = eq::normalize(at - from, was);
  const Vec3 aim = from + rotate(towards(was, wish, weight, kPi), was) * max(distance(at, from), .01f);
  f32 left = 0;
  for (int n = 0;; n++) {
    const Vec3 a = eq::normalize(turn(w.last(), ahead)), b = eq::normalize(aim - apply(w.last(), eye), a);
    const Vec3 axis = cross(a, b);
    const f32 l = eq::length(axis);
    left = atan2(l, dot(a, b));
    f32 all = 0;
    for (int i = 0; i < row.count; i++) all += w.share[i];
    if (n >= turns || left < .002f || !(all > 0)) return left;
    // Straight behind him there is no shorter side. He turns to his right.
    const Vec3 whole = (l > 1e-5f ? axis * (1 / l) : Vec3(0, 1, 0)) * left;
    Vec3 by[Row::kMost];
    for (int i = 0; i < row.count; i++) by[i] = whole * (w.share[i] / all);
    w.turnAll(by);
  }
}
V3x4 Planted::to(const Asked& a, f32 dt, FunctionRef<Ground(f32 x, f32 z)> ground) {
  const F4 half(.5f);
  V3x4 at = a.at;
  for (int i = 0; i < 4; i++) {
    const bool down = a.down[i] > .5f, was = held_[i] > 0;
    const Vec3 wants = lane(a.at, i);
    if (down && (!was || new_)) {
      // It comes down where the movement and what is left of its last step have it, on the ground that is there.
      Vec3 p = wants + (new_ ? Vec3() : lane(off_, i));
      const Ground g = ground(p.x, p.z);
      p.y = g.height + a.sole, normal[i] = g.up;
      setLane(stands_, i, p), held_.set(i, 1);
    } else if (!down && was) held_.set(i, 0);
    if (held_[i] > 0) {
      const Vec3 off = lane(stands_, i) - wants;
      if (eq::length(off) > most) held_.set(i, 0);
      setLane(off_, i, off);
    }
  }
  // Those in the air lose what they are off, the first half of it in the first quarter of the time.
  const F4 keep = select(held_ > half, F4(1.f), F4(lets > 0 ? eq::exp(-4 * dt / lets) : 0));
  off_ = off_ * keep, new_ = false;
  return at + off_;
}
} // namespace eq::anim
