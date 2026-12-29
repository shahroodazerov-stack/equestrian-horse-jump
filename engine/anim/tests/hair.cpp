#include "core/test.h"
#include "anim/wide.h"
#include "anim/tail.h"
#include "core/hash.h"
#include "core/random.h"
namespace eq::anim {
EQ_TEST(tanh_of_four_is_the_tanh_of_one) {
  for (f32 x = -9; x < 9; x += .013f) {
    const F4 t = tanh(F4(x, -x, .5f * x, 0));
    EXPECT_NEAR(t[0], eq::tanh(x), 3e-7);
    EXPECT_NEAR(t[1], -t[0], 0);
    EXPECT_NEAR(t[2], eq::tanh(.5f * x), 3e-7);
    EXPECT(t[3] == 0);
  }
}
EQ_TEST(a_tail_is_given_back_whole) {
  Heap heap(MemTag::Anim, 1 << 16);
  Locks* l = locksMake(heap, {7, 9, 32, 12}, true);
  EXPECT(l->blocks == 2);
  const usize one = heap.used();
  EXPECT(one > 0);
  destroy(heap, l);
  EXPECT(heap.used() == 0);
  EXPECT(heap.check());
}
namespace {
// A horse that stands or canters along, with a dock that points back and a croup under it.
struct Yard {
  Heap heap{MemTag::Anim, 1 << 20};
  Hanging h;
  f32 speed = 0, low = 0;
  Vec3 ground;
  Yard() {
    h.init(heap);
    for (auto& r : h.flesh) r = {Vec3(-.45f, 1.1f, 0), Vec3(-.45f, 1.1f, 0), .2f};
  }
  ~Yard() {
    heap.free(h.past, sizeof(Hanging::Kept) * Hanging::most), heap.free(h.was, sizeof(F4) * Hanging::lines * Hanging::ropes * Hanging::points);
  }
  // He looks along x, which is a heading of a quarter turn: his own frame is that of the world.
  void at(f64 clock) {
    f64 m[16] = {1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, f64(speed) * clock, 0, 0, 1};
    const f32 feels[3] = {};
    f32 out[3];
    h.begin(clock, m, feels, out);
    Hanging::Asked a = {};
    a.clock = clock, a.at = {-.75f, 1.35f, 0}, a.along = normalize(Vec3(-1, -.6f, 0)), a.up = normalize(Vec3(-.6f, 1, 0));
    a.speed = speed, a.length = 1, a.ground = ground, a.low = low;
    const Frame still[Hanging::rounds] = {};
    h.to(a, m, m, still);
  }
  Vec3 end(int rope) const { return {h.was[0][rope][11][0], h.was[0][rope][11][1], h.was[0][rope][11][2]}; }
};
} // namespace
EQ_TEST(a_tail_hangs_down_when_he_stands) {
  Yard y;
  for (int i = 0; i < 240; i++) y.at(100 + i / 60.);
  const Vec3 e = y.end(0);
  EXPECT(e.y < .5f);
  EXPECT(e.x < -.6f && e.x > -1.1f);
  EXPECT(abs(e.z) < .05f);
  // Hair does not stretch, and stays out of the croup.
  for (int r = 0; r < Hanging::ropes; r++)
    for (int j = 1; j < Hanging::points; j++) {
      const F4 a = y.h.was[0][r][j - 1], b = y.h.was[0][r][j];
      const Vec3 d(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      EXPECT(length(d) < 1.02f / 11 + (j < 2 ? .02f : 0));
      EXPECT(length(Vec3(b[0] + .45f, b[1] - 1.1f, b[2])) > .195f);
    }
}
EQ_TEST(on_the_ground_a_tail_lies_flat) {
  Yard y;
  y.ground = normalize(Vec3(.08f, 1, 0)), y.low = .9f;
  for (int i = 0; i < 240; i++) y.at(100 + i / 60.);
  for (int r = 0; r < Hanging::ropes; r++)
    for (int j = 2; j < Hanging::points; j++) {
      const F4 p = y.h.was[0][r][j];
      EXPECT(p[0] * y.ground.x + p[1] * y.ground.y > .895f);
    }
  // It comes down to it and lies there, and does not stand on its ends.
  EXPECT(y.end(0).y < 1.09f);
}
EQ_TEST(at_the_gallop_it_streams) {
  Yard still, fast;
  fast.speed = 13;
  for (int i = 0; i < 120; i++) still.at(5 + i / 60.), fast.at(5 + i / 60.);
  EXPECT(fast.end(0).x - fast.speed * f32(5 + 119 / 60.) < still.end(0).x - .3f);
}
EQ_TEST(a_tail_can_be_played_backwards) {
  Yard y;
  y.speed = 6;
  Vec3 went[60];
  for (int i = 0; i < 60; i++) y.at(3 + i / 60.), went[i] = y.end(3);
  for (int i = 59; i >= 30; i--) {
    y.at(3 + i / 60.);
    EXPECT(length(y.end(3) - went[i]) < 1e-3f);
  }
}
EQ_TEST(after_a_leap_it_is_the_same_tail_every_time) {
  Yard a, b;
  a.speed = b.speed = 6;
  for (int i = 0; i < 20; i++) a.at(1 + i / 60.);
  a.at(40), b.at(40);
  for (int r = 0; r < Hanging::ropes; r++) EXPECT(length(a.end(r) - b.end(r)) == 0);
  SAME_BITS("tail after a leap", hash64(&a.h.body.hair, sizeof a.h.body.hair));
}
EQ_TEST(over_a_fence_it_goes_up_and_comes_down_again) {
  Flight f;
  f.set(-.4f, .8f, 0, 12, 1, 1, 0, 0);
  EXPECT(f.turns && f.on == 1);
  EXPECT(f.angle(.1f, 0) > -.1f);
  f.set(.6f, .8f, 0, 13, 1, 1, 0, 0);
  EXPECT(f.angle(.5f, 0) < -1);
  f.set(3, .8f, 0, 16, 1, 1, 0, 0);
  EXPECT(!f.is);
}
} // namespace eq::anim
