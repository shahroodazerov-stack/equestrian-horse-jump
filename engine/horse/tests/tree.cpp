#include "core/hash.h"
#include "core/random.h"
#include "core/test.h"
#include "horse/tree.h"
namespace eq::horse {
namespace {
// A trunk with a neck on a ball and four legs of three hinges: as many shapes of joint as there are.
Model beast() {
  Model m;
  Link t;
  t.joint = Joint::Free, t.mass = 400, t.inertia = ellipsoid(400, {.3f, .35f, .8f}), t.middle = {0, .02f, .05f};
  m.add(t);
  Link n;
  n.parent = 0, n.joint = Joint::Ball, n.at = {0, .3f, -.7f}, n.mass = 50, n.middle = {0, .2f, -.3f}, n.inertia = ellipsoid(50, {.1f, .3f, .4f});
  n.rest = Quat::around({1, 0, 0}, .3f);
  m.add(n);
  for (int k = 0; k < 4; k++) {
    i8 up = 0;
    for (int j = 0; j < 3; j++) {
      Link l;
      l.parent = up, l.at = j ? Vec3{0, -.4f, 0} : Vec3{k & 1 ? .2f : -.2f, -.2f, k & 2 ? .6f : -.6f};
      l.mass = 12.f / f32(1 + j * 2), l.middle = {0, -.2f, 0}, l.inertia = rod(l.mass, {.05f, .2f, .05f});
      if (j == 2) l.axis = {0, 0, 1};
      up = i8(m.add(l));
    }
  }
  return m;
}
State tumbling(const Model& m, u32 seed) {
  State s;
  Random r(seed);
  s.p = {1, 5, -2};
  s.q = Quat::fromRotation(r.direction() * 1.f);
  for (u32 d = 0; d < m.dofs; d++) s.speed[d] = r.between(-2, 2), s.angle[d] = r.between(-1, 1);
  for (u32 i = 0; i < m.links; i++) s.turn[i] = Quat::fromRotation(r.direction() * .5f);
  return s;
}
void fly(const Model& m, State& s, Work& w, f32 h, u32 steps, Span<Drive> drives = {}, f32 g = kGravity) {
  Solver v;
  for (u32 i = 0; i < steps; i++) v.begin(h, g), v.add(m, s, drives, w), v.solve(1), v.finish();
  place(m, s, w);
}
}  // namespace

EQ_TEST(a_rod_swings_as_long_as_the_book_says) {
  Model m;
  Link l;
  l.mass = 3, l.middle = {0, -.5f, 0}, l.inertia = rod(3, {0, .5f, 0});
  m.add(l);
  State s;
  Work w{};
  s.angle[0] = .05f;
  Solver v;
  const f32 h = 1.f / 960;
  f32 first = 0, last = 0, was = s.angle[0];
  u32 turns = 0;
  for (u32 i = 0; i < 960 * 10; i++) {
    v.begin(h), v.add(m, s, {}, w), v.solve(1), v.finish();
    if (was < 0 && s.angle[0] >= 0) {
      const f32 at = (f32(i) + was / (was - s.angle[0])) * h;
      if (!turns++) first = at;
      last = at;
    }
    was = s.angle[0];
  }
  // T = 2 pi sqrt(I / m g l), and a thousandth of a thousandth more for the size of the swing.
  EXPECT_NEAR((last - first) / f32(turns - 1), kTwoPi * sqrt((1.f / 3) / (kGravity * .5f)), 1e-3);
}

EQ_TEST(nothing_inside_moves_the_middle) {
  // Every joint works hard for half a second in the air. What is lost comes from the length of the step alone:
  // half the step, half the loss.
  const Model m = beast();
  f32 lost[2], turned[2];
  for (u32 half = 0; half < 2; half++) {
    State s = tumbling(m, 3);
    Work w{};
    place(m, s, w);
    const Vec3 from = w.centre;
    const Spatial before = momentum(m, w);
    Drive d[kMaxDofs] = {};
    for (u32 k = 6; k < m.dofs; k++) d[k].stiff = 400, d[k].damp = 10, d[k].off = .3f, d[k].torque = k & 1 ? 60.f : -40.f;
    const u32 rate = half ? 960 : 480;
    fly(m, s, w, 1.f / f32(rate), rate / 2, {d, m.dofs});
    const Spatial after = momentum(m, w);
    lost[half] = length(after.v - before.v - Vec3{0, -kGravity * .5f * m.mass, 0}) / m.mass;
    turned[half] = length(after.w - before.w) / length(before.w);
    EXPECT_NEAR(distance(w.centre, from + before.v / m.mass * .5f + Vec3{0, -.5f * kGravity * .25f, 0}), 0, .015);
  }
  EXPECT(lost[0] < .02f && turned[0] < .02f);
  EXPECT_NEAR(lost[1] / lost[0], .5, .06);
  EXPECT_NEAR(turned[1] / turned[0], .5, .1);
}

EQ_TEST(torques_and_movement_are_two_sides_of_one_thing) {
  // Choose an acceleration, ask for its torques, give them as drives: the step has to bring it about.
  const Model m = beast();
  State s = tumbling(m, 9);
  Work w{};
  place(m, s, w);
  f32 accel[kMaxDofs], torque[kMaxDofs];
  Random r(4);
  for (u32 k = 0; k < m.dofs; k++) accel[k] = r.between(-30, 30);
  wants(m, s, w, {accel, m.dofs}, {torque, m.dofs});
  Drive d[kMaxDofs] = {};
  for (u32 k = 6; k < m.dofs; k++) d[k].torque = torque[k];
  // What the root needs has to come from outside.
  push(w, 0, s.p, {torque[0], torque[1], torque[2]});
  w.pushed[0].w += Vec3{torque[3], torque[4], torque[5]};
  const State was = s;
  Solver v;
  const f32 h = 1e-3f;
  v.begin(h), v.add(m, s, {d, m.dofs}, w), v.solve(1), v.finish();
  for (u32 k = 0; k < m.dofs; k++) EXPECT_NEAR((s.speed[k] - was.speed[k]) / h, accel[k], .05);
}

EQ_TEST(energy_stays) {
  const Model m = beast();
  State s = tumbling(m, 5);
  Work w{};
  place(m, s, w);
  const f32 before = energy(m, w);
  fly(m, s, w, 1.f / 3840, 3840);
  EXPECT_NEAR(energy(m, w), before, .003f * before);
}

EQ_TEST(it_stands_on_the_ground_and_holds_by_friction) {
  // A box on a slope: friction of .5 holds it at 20 degrees, .3 lets it slide by g (sin - mu cos).
  Model m;
  Link b;
  b.joint = Joint::Free, b.mass = 200, b.inertia = rod(200, {.5f, .2f, .5f});
  m.add(b);
  const f32 a = 20 * kDegree;
  const Vec3 n{0, cos(a), sin(a)};
  for (const f32 mu : {.5f, .3f}) {
    State s;
    s.q = Quat::between({0, 1, 0}, n), s.p = n * .2f;
    Work w{};
    Solver v;
    f32 warm[4] = {};
    Vec3 rub[4];
    const f32 h = 1.f / 480;
    f32 weight = 0;
    for (u32 i = 0; i < 480; i++) {
      v.begin(h);
      const u32 t = v.add(m, s, {}, w);
      i32 id[4];
      for (int k = 0; k < 4; k++) {
        const Vec3 p = pointOn(w, 0, {k & 1 ? .5f : -.5f, -.2f, k & 2 ? .5f : -.5f});
        id[k] = v.point(t, 0, p, n, {.gap = dot(p, n), .rub = mu, .warm = warm[k], .warmRub = rub[k]});
      }
      v.solve(12), v.finish();
      weight = 0;
      for (int k = 0; k < 4; k++) warm[k] = v.at(id[k]).push, rub[k] = v.at(id[k]).rubbed, weight += dot(v.at(id[k]).force, n);
    }
    EXPECT_NEAR(weight, 200 * kGravity * cos(a), 8);
    const f32 slid = -dot(s.p, Vec3{0, sin(a), -cos(a)}), should = mu > .4f ? 0.f : .5f * kGravity * (sin(a) - mu * cos(a));
    EXPECT_NEAR(slid, should, .01);
    EXPECT_NEAR(dot(s.p, n), .2f, .002);
  }
}

EQ_TEST(two_bodies_push_each_other_alike) {
  // A light one falls on a heavy one that floats: together they keep their momentum.
  Model big = beast(), small;
  Link b;
  b.joint = Joint::Free, b.mass = 70, b.inertia = ellipsoid(70, {.2f, .4f, .2f});
  small.add(b);
  State s, t;
  Work w{}, x{};
  s.p = {0, 2, 0}, t.p = {.1f, 3, .2f}, t.speed[1] = -4;
  Solver v;
  f32 most = 0;
  for (u32 i = 0; i < 480; i++) {
    v.begin(1.f / 480, 0);
    const u32 p = v.add(big, s, {}, w), q = v.add(small, t, {}, x);
    const f32 gap = t.p.y - .4f - (s.p.y + .35f);
    const i32 id = v.point(q, 0, t.p - Vec3{0, .4f, 0}, {0, 1, 0}, {.gap = gap, .stiff = 40000, .damp = 1500, .rub = .6f}, p, 0);
    v.solve(10), v.finish();
    most = max(most, v.at(id).force.y);
  }
  place(big, s, w), place(small, t, x);
  EXPECT(most > 3000);
  EXPECT_NEAR(momentum(big, w).v.y + momentum(small, x).v.y, -280, .2);
  EXPECT(t.speed[1] > s.speed[1]);
}

EQ_TEST(a_pin_and_a_limit_hold) {
  // Two pendulums, the ends pinned together, one joint that must not bend back.
  Model m;
  Link l;
  l.mass = 5, l.middle = {0, -.25f, 0}, l.inertia = rod(5, {0, .25f, 0});
  m.add(l);
  l.parent = 0, l.at = {0, -.5f, 0};
  m.add(l);
  State s, t;
  Work w{}, x{};
  s.p = {0, 2, 0}, t.p = {0, 2, .4f}; // where they hang
  s.angle[0] = -.4f, t.angle[0] = .4f;
  Solver v;
  f32 most = 0, back = 1;
  Vec3 warm;
  for (u32 i = 0; i < 960; i++) {
    v.begin(1.f / 480);
    const u32 p = v.add(m, s, {}, w), q = v.add(m, t, {}, x);
    const Vec3 a = pointOn(w, 1, {0, -.5f, 0}), b = pointOn(x, 1, {0, -.5f, 0});
    const i32 id = v.pin(p, 1, (a + b) * .5f, a - b, {.warmRub = warm}, q, 1);
    v.limit(p, 1, 1, {.gap = s.angle[1] - .1f});
    v.solve(20), v.finish();
    warm = v.at(id).rubbed;
    if (i > 480) most = max(most, distance(a, b)), back = min(back, s.angle[1]);
  }
  EXPECT(most < .01f);
  EXPECT(back > .09f);
}

EQ_TEST(the_same_bits_on_every_machine) {
  const Model m = beast();
  State s = tumbling(m, 77);
  Work w{};
  Drive d[kMaxDofs] = {};
  for (u32 k = 6; k < m.dofs; k++) d[k].stiff = 300, d[k].damp = 8, d[k].most = 200, d[k].least = -200;
  Solver v;
  for (u32 i = 0; i < 960; i++) {
    v.begin(1.f / 480);
    const u32 t = v.add(m, s, {d, m.dofs}, w);
    for (u32 k = 4; k < m.links; k += 3) {
      const Vec3 p = pointOn(w, k, {0, -.4f, 0});
      if (p.y < .1f) v.point(t, k, p, {0, 1, 0}, {.gap = p.y, .rub = .7f});
    }
    v.solve(8), v.finish();
  }
  SAME_BITS("horse.tree", hash64(&s, sizeof s));
}
}  // namespace eq::horse
