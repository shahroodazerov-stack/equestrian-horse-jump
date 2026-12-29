#include "soft/flesh.h"
#include "core/test.h"

using namespace eq;
using namespace eq::soft;
namespace {
Flesh belly() {
  Flesh f;
  f.count = 1;
  f.lump[0] = {{0, 1, 0}, 3, .2f, .5f, .5f, .04f, {.02f, .02f, .02f, .02f}, .02f, 0};
  f.foot[0] = 1;
  return f;
}
} // namespace
EQ_TEST(flesh_begins_where_it_is_told_and_comes_to_rest) {
  Flesh f = belly();
  const Mat4 joint[2], world;
  f.out[0] = .02f;
  f.step(5, world, joint);
  EXPECT(f.out[0] == .02f);
  f32 most = 0, least = 0;
  for (int i = 1; i < 240; i++) f.step(5 + i / 60., world, joint), most = max(most, f.out[0]), least = min(least, f.out[0]);
  EXPECT(least < -.005f && most <= .02f); // it swings through
  EXPECT(eq::abs(f.out[0]) < 1e-4f);
}
EQ_TEST(flesh_lags_behind_and_feels_a_hoof_come_down) {
  Flesh f = belly();
  Mat4 joint[2], world;
  f.step(0, world, joint);
  // The horse is lifted at once: what hangs stays behind and so goes down against him.
  f32 y = 0;
  for (int i = 1; i <= 8; i++) y += i > 3 ? .02f : 0, world.c[3].y = y, f.step(i / 60., world, joint);
  EXPECT(f.out[0] < -.002f);
  EXPECT(f.out[1] == 0);
  Flesh g = belly();
  world = {};
  joint[1].c[3].y = .3f;
  g.step(0, world, joint);
  for (int i = 1; i <= 10; i++) joint[1].c[3].y = .3f - .03f * f32(i), g.step(i / 60., world, joint); // falls with 1.8 m/s
  EXPECT(g.out[0] == 0);
  f32 low = 0;
  for (int i = 11; i <= 20; i++) g.step(i / 60., world, joint), low = min(low, g.out[0]);
  EXPECT(low < -.0008f && low > -.01f);
  SAME_BITS("flesh", bitCast<u32>(low));
}
EQ_TEST(flesh_never_leaves_its_skin) {
  Flesh f = belly();
  Mat4 joint[2], world;
  for (int i = 0; i < 300; i++) world.c[3] = Vec4(f32(i % 7) * 3, f32(i % 3), f32(i % 5), 1), f.step(i / 60., world, joint);
  EXPECT(isFinite(f.out[0]) && eq::abs(f.out[0]) <= .04f && eq::abs(f.out[1]) <= .04f);
}
