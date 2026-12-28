#include "soft/cloth.h"
#include "core/hash.h"
#include "core/test.h"

namespace eq::soft {
namespace {
// A sheet of `across` by `down` squares that hangs in the plane of x and y, each cut in two, one along one slant and the next along the other.
struct Sheet {
  Heap heap{MemTag::Soft, 1 << 20};
  Array<Vec3> at{heap};
  Array<u32> faces{heap};
  Array<u8> held{heap};
  int n, m;
  Cloth* cloth = nullptr;
  Sheet(int across, int down, f32 broad, f32 high) : n(across), m(down) {
    for (int j = 0; j <= m; j++)
      for (int i = 0; i <= n; i++) at.push({broad * f32(i) / f32(n), -high * f32(j) / f32(m), 0}), held.push(0);
    for (int j = 0; j < m; j++)
      for (int i = 0; i < n; i++) {
        const u32 a = u32(j * (n + 1) + i), b = a + 1, c = a + u32(n) + 1, d = c + 1;
        const u32 one[] = {a, c, b, b, c, d}, other[] = {a, c, d, a, d, b};
        for (int k = 0; k < 6; k++) faces.push((i + j) & 1 ? one[k] : other[k]);
      }
  }
  void make(const Fabric& f = {}) { cloth = Cloth::make(heap, {at.span(), faces.span(), held.span(), f}); }
  ~Sheet() { anim::destroy(heap, cloth); }
  Vec3 corner(int i, int j) const { return cloth->at(j * (n + 1) + i); }
};
} // namespace
EQ_TEST(cloth_hangs_by_its_weight_and_keeps_its_size) {
  Sheet s(12, 8, 1.2f, .8f);
  s.held[0] = s.held[12] = 1;
  s.make();
  // Two corners are held, closer together than the cloth is wide.
  s.cloth->hold(12, {.9f, 0, 0});
  for (int i = 0; i < 480; i++) s.cloth->step(1 / 60.f, 8, {});
  EXPECT(s.cloth->stretched() < .03f);
  const Vec3 low = s.corner(6, 8), mid = s.corner(6, 0);
  EXPECT(mid.y < -.15f && mid.y > -.45f); // the upper edge sags between the hands
  EXPECT(low.y < -.8f && low.y > -1.25f);
  EXPECT(distance(s.corner(12, 0), {.9f, 0, 0}) < 1e-5f);
  f32 fast = 0;
  for (int i = 0; i < s.cloth->corners(); i++) fast = max(fast, eq::length(s.cloth->speed(i)));
  EXPECT(fast < .25f); // it has come to rest
}
EQ_TEST(a_flag_hangs_in_still_air_and_flies_in_wind) {
  Sheet s(18, 12, 1.8f, 1.2f);
  for (int j = 0; j <= 12; j++) s.held[usize(j * 19)] = 1;
  s.make();
  Around a;
  const auto fly = [&](f32 speed, int pictures, f32& out, f32& flutter) {
    a.wind.speed = speed;
    f32 lo = 1e9f, hi = -1e9f, sum = 0;
    for (int i = 0; i < pictures; i++) {
      a.wind.seconds += 1 / 60.;
      s.cloth->step(1 / 60.f, 8, a);
      const Vec3 e = s.corner(18, 6);
      if (i >= pictures / 2) sum += e.x, lo = min(lo, e.z), hi = max(hi, e.z);
    }
    out = sum / f32(pictures / 2), flutter = hi - lo;
  };
  f32 out, flutter;
  fly(0, 900, out, flutter);
  EXPECT(out < 1.0f); // it has fallen to its mast
                      // In dead calm it may turn slowly round its mast: what the threads leave open at the end of a step adds up to a slow drift.
  f32 pace = 0;
  for (int i = 0; i < s.cloth->corners(); i++) pace += eq::length(s.cloth->speed(i)) / f32(s.cloth->corners());
  EXPECT(pace < .3f);
  fly(8, 480, out, flutter);
  EXPECT(out > 1.45f);    // it stands out
  EXPECT(flutter > .08f); // and does not stand still
  EXPECT(s.cloth->stretched() < .16f);
  const f32 strong = out;
  fly(3, 480, out, flutter);
  EXPECT(out < strong);
}
EQ_TEST(cloth_lies_on_what_is_under_it) {
  Sheet s(16, 16, 1.6f, 1.6f);
  for (Vec3& p : s.at) p = {p.x - .8f, 0, p.y + .8f}; // flat over a back
  Fabric rug;
  rug.weight = .35f, rug.fold = 2e-5f;
  s.make(rug);
  const Round back[] = {{{-1, -.4f, 0}, {1, -.4f, 0}, .3f, .3f}};
  Around a;
  a.rounds = back, a.ground = -1.3f;
  for (int i = 0; i < 360; i++) s.cloth->step(1 / 60.f, 8, a);
  f32 deep = 0, low = 0;
  for (int i = 0; i < s.cloth->corners(); i++) {
    const Vec3 p = s.cloth->at(i);
    deep = max(deep, .3f - eq::sqrt((p.y + .4f) * (p.y + .4f) + p.z * p.z)), low = min(low, p.y);
  }
  EXPECT(deep < .001f);
  EXPECT(low < -.6f && low > -1.3f);
  EXPECT(s.cloth->at(8 * 17 + 8).y > -.11f); // it has not slid off
  EXPECT(s.cloth->stretched() < .03f);
  // The back goes ahead, and the rug goes with it.
  Round was[] = {back[0]}, now[] = {back[0]};
  a.rounds = now, a.before = was;
  for (int i = 0; i < 60; i++) {
    was[0] = now[0], now[0].a.x += .01f, now[0].b.x += .01f;
    s.cloth->step(1 / 60.f, 8, a);
  }
  EXPECT(s.cloth->at(8 * 17 + 8).x > .3f);
}
EQ_TEST(the_same_cloth_every_time) {
  u64 h = 0;
  for (int n = 0; n < 2; n++) {
    Sheet s(10, 6, 1, .6f);
    for (int j = 0; j <= 6; j++) s.held[usize(j * 11)] = 1;
    s.make();
    Around a;
    a.wind.speed = 7;
    for (int i = 0; i < 60; i++) a.wind.seconds = 5 + i / 60., s.cloth->step(1 / 60.f, 6, a);
    u64 now = kHashStart;
    for (int i = 0; i < s.cloth->corners(); i++) now = hashOf(s.cloth->at(i), now);
    EXPECT(!n || now == h);
    h = now;
  }
  SAME_BITS("a flag after a second", h);
}
EQ_TEST(a_cloth_that_makes_no_sense_is_refused) {
  Heap heap(MemTag::Soft, 1 << 16);
  const Vec3 at[] = {{}, {1, 0, 0}, {0, 1, 0}};
  const u32 bad[] = {0, 1, 3}, good[] = {0, 1, 2};
  EXPECT(!Cloth::make(heap, {at, bad, {}, {}}));
  Cloth* c = Cloth::make(heap, {at, good, {}, {}});
  EXPECT(c != nullptr);
  anim::destroy(heap, c);
  EXPECT(heap.used() == 0);
}
} // namespace eq::soft
