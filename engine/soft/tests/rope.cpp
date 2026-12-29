#include "soft/rope.h"
#include "core/test.h"
#include <cstring>

namespace eq::soft {
namespace {
struct Led {
  Heap heap{MemTag::Soft, 1 << 20};
  Rope* r = ropeMake(heap, 200, 12);
  Led() {
    r->look = {.0078f, .043f, .62f, {.4f, .34f, .25f}, {.05f, .08f, .1f}};
    r->now = {{0, 1.5f, 0}, {.9f, 1.2f, 0}, {.9f, 1.11f, 0}, 1.02f, {}, {}, 0, -1};
  }
  ~Led() { anim::destroy(heap, r); }
  void lay(f32 dt) { r->now.dt = dt, ropeLay(*r); }
  Vec3 middle(int row) const {
    Vec3 all;
    for (int j = 0; j < r->ring; j++) all += r->place[row * (r->ring + 1) + j];
    return all / f32(r->ring);
  }
  f32 lowest() const {
    f32 low = 9;
    for (int i = 0; i < 100; i++) low = min(low, middle(i).y);
    return low;
  }
  Vec3 end() const { return middle(r->rows); }
};
} // namespace
EQ_TEST(rope_is_laid_of_three_strands_and_as_thick_as_it_is_cut) {
  Led l;
  l.lay(-1);
  for (int i = 0; i <= 200; i += 7)
    for (int j = 0; j <= 12; j++) {
      const f32 thick = distance(l.r->place[i * 13 + j], l.middle(i));
      EXPECT(thick > .003f && thick < .012f);
      EXPECT_NEAR(length(l.r->normal[i * 13 + j]), 1, 1e-4f);
    }
  EXPECT_NEAR(distance(l.middle(0), Vec3(0, 1.5f, 0)), 0, .003f);
  // It hangs from the fist.
  EXPECT_NEAR(l.end().y, 1.11f - .72f, .02);
}
EQ_TEST(rope_goes_on_where_the_formula_left_it) {
  Led l;
  l.lay(-1);
  const Vec3 mid = l.middle(60), end = l.end();
  l.lay(1 / 60.f);
  EXPECT(distance(l.middle(60), mid) < .01f);
  EXPECT(distance(l.end(), end) < .01f);
  // And with the clock stopped it is the same to the last bit.
  Vec3 was[13 * 201];
  std::memcpy(was, l.r->place, sizeof was);
  l.lay(0);
  EXPECT(std::memcmp(was, l.r->place, sizeof was) == 0);
}
EQ_TEST(rope_swings_after_a_hand_that_stops_and_comes_to_rest) {
  Led l;
  l.lay(-1);
  auto by = [&](f32 x) { l.r->now.from[0] = x, l.r->now.into[0] = l.r->now.out[0] = x + .9f; };
  for (int i = 1; i <= 30; i++) by(f32(i) * .02f), l.lay(1 / 60.f);
  EXPECT(l.end().x < .6f + .9f - .04f); // it trails while he walks
  f32 past = 0;
  for (int i = 0; i < 60; i++) l.lay(1 / 60.f), past = max(past, l.end().x - 1.5f);
  EXPECT(past > .03f); // and goes on when he stops
  for (int i = 0; i < 900; i++) l.lay(1 / 60.f);
  const Vec3 rest = l.end();
  l.lay(1 / 60.f);
  EXPECT(distance(rest, l.end()) < 2e-4f);
}
EQ_TEST(rope_goes_tight_when_its_slack_is_taken) {
  Led l;
  l.lay(-1);
  for (int i = 0; i < 200; i++) l.lay(1 / 60.f);
  const f32 slack = l.lowest();
  l.r->now.length = distance(Vec3(0, 1.5f, 0), Vec3(.9f, 1.2f, 0));
  for (int i = 0; i < 200; i++) l.lay(1 / 60.f);
  EXPECT(l.lowest() > slack);
  // One line from the ring to the fist.
  f32 off = 0;
  for (int i = 0; i < 100; i++) {
    const Vec3 p = l.middle(i);
    if (p.x < .85f) off = max(off, abs(p.y - (1.5f - p.x / 3)));
  }
  EXPECT_NEAR(off, 0, .025);
}
EQ_TEST(rope_lies_in_a_bight_between_two_hands) {
  Led l;
  const f32 other[2][3] = {{.5f, 1.05f, .1f}, {.5f, .97f, .1f}};
  std::memcpy(l.r->now.other, other, sizeof other), l.r->now.spare = 1;
  l.lay(-1);
  for (int i = 0; i < 300; i++) l.lay(1 / 60.f);
  f32 near = 9, low = 9;
  for (int i = 0; i <= 200; i++) near = min(near, distance(l.middle(i), Vec3(.5f, 1.05f, .1f))), low = min(low, l.middle(i).y);
  EXPECT(near < .012f);
  EXPECT_NEAR(l.end().y, .97f - .33f, .03);
  // The hands go apart farther than the bight is long: he lets more through.
  l.r->now.other[0][0] = l.r->now.other[1][0] = -.6f;
  for (int i = 0; i < 60; i++) l.lay(1 / 60.f);
  for (int i = 1; i <= 200; i++) EXPECT(distance(l.middle(i), l.middle(i - 1)) < .03f);
  // One hand lets go: it hangs from the other again.
  l.r->now.spare = 0, l.lay(1 / 60.f);
  EXPECT_NEAR(l.end().y, 1.11f - .72f, .03f);
}
} // namespace eq::soft
