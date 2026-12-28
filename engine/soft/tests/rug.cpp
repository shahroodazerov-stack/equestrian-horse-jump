#include "soft/rug.h"
#include "core/test.h"

namespace eq::soft {
namespace {
constexpr f32 dt = 1 / 120.f, kWide = .29f, kBack = 1.55f, kLoose = .024f;
// A back like half a barrel, with sides that fall straight down. x is ahead.
Rug* cut(Allocator& from) {
  constexpr int strips = 19, rows = 14;
  Rug& r = *rugMake(from, strips, rows, 1);
  for (int i = 0; i < 16; i++) r.joint[i] = i % 5 == 0 ? 1.f : 0.f;
  const f32 round = kPi / 2 * kWide, step = .72f / rows;
  for (int k = 0; k < strips; k++) {
    r.strip[k] = {{0, 0, 0, 0}, {1, 0, 0, 0}};
    for (int j = 0; j < r.each(); j++) {
      const int i = k * r.each() + j;
      const f32 side = j < rows ? -1.f : 1.f, d = f32(abs(j - rows)) * step, a = min(d, round) / kWide;
      const Vec3 out(0, cos(a), side * sin(a));
      Vec3 at(-.35f - .03f * f32(k), kBack - kWide + cos(a) * kWide - max(0.f, d - round), side * sin(a) * kWide);
      r.spot[i] = {{at.x, at.y, at.z}, {0, 0, 0, 0}, {1, 0, 0, 0}};
      r.face[i] = out, r.cut[i] = at + out * kLoose;
    }
  }
  rugReady(r);
  r.now.from[6] = r.now.to[6] = 1, r.now.dt = -1;
  rugLay(r);
  r.now.dt = dt;
  return &r;
}
void go(Rug& r, Vec3 v, Quat q = {}) {
  for (int i = 0; i < 4; i++) r.now.from[3 + i] = r.now.to[3 + i];
  r.now.to[0] = v.x * dt, r.now.to[1] = v.y * dt, r.now.to[2] = v.z * dt;
  r.now.to[3] = q.x, r.now.to[4] = q.y, r.now.to[5] = q.z, r.now.to[6] = q.w;
  r.now.seconds += dt;
  rugLay(r);
}
struct Found {
  f32 in = 0, off = 0, lifts = 0;
};
// How deep the wool is in the horse at the worst place, how far off its cut, and how high its lowest edge has come.
Found look(const Rug& r) {
  Found f;
  for (int i = 0; i < 2 * r.strips * (r.rows + 1); i++) {
    const Vec3 p = r.place[i];
    const f32 y = p.y - (kBack - kWide), away = y > 0 ? sqrt(y * y + p.z * p.z) : abs(p.z);
    if (p.x < -.36f && p.x > -.88f) f.in = max(f.in, kWide - away);
    const int half = r.strips * (r.rows + 1), side = i < half ? -1 : 1, k = i % half / (r.rows + 1), d = i % (r.rows + 1);
    const Vec3 c = r.cut[k * r.each() + r.rows + side * d];
    f.off = max(f.off, distance(p, c)), f.lifts = max(f.lifts, d == r.rows ? p.y - c.y : 0.f);
  }
  return f;
}
} // namespace
EQ_TEST(a_rug_lies_still_on_a_horse_who_stands) {
  Rug* r = cut(memory::heap(MemTag::Soft));
  for (int i = 0; i < 480; i++) go(*r, {});
  const Found f = look(*r);
  EXPECT(f.in < .004f);
  EXPECT(f.off < .07f);
  Vec3 was = r->place[40];
  go(*r, {});
  EXPECT(distance(was, r->place[40]) < .002f);
  anim::destroy(memory::heap(MemTag::Soft), r);
}
EQ_TEST(a_rug_lifts_in_the_canter_and_stays_on_him) {
  Rug* r = cut(memory::heap(MemTag::Soft));
  f32 lifts = 0, in = 0;
  for (int i = 0; i < 1200; i++) {
    const f32 t = f32(i) * dt, w = kTwoPi * 1.75f;
    go(*r, {6.5f * min(1.f, t), .05f * w * cos(w * t), 0}, Quat::around({0, 0, 1}, .07f * sin(w * t + 1)));
    const Found f = look(*r);
    lifts = max(lifts, f.lifts), in = max(in, f.in);
    EXPECT(f.off < .85f);
  }
  EXPECT(lifts > .06f);
  EXPECT(in < .012f);
  anim::destroy(memory::heap(MemTag::Soft), r);
}
EQ_TEST(a_rug_does_not_mind_how_far_from_home_he_is) {
  // It is counted from where the horse is, so a long ride does not make it tremble. And a picture out of the blue has it as it was cut.
  Rug* r = cut(memory::heap(MemTag::Soft));
  for (int i = 0; i < 600; i++) go(*r, {8, 0, 3});
  EXPECT(look(*r).off < .75f);
  r->now.dt = -1;
  go(*r, {});
  EXPECT(look(*r).off < .002f);
  anim::destroy(memory::heap(MemTag::Soft), r);
}
} // namespace eq::soft
