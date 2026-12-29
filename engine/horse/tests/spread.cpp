// Who carries what: engine/horse/src/spread.h.
#include "horse/src/spread.h"

#include "core/random.h"
#include "core/test.h"

namespace eq::horse {
namespace {
constexpr f32 kWeight = 5800;
struct Stance { Bearer foot[4]; Spatial all; };
// Two to four hooves of a horse in a hurry, somewhere under him, on ground that is not always good.
Stance some(Random& dice) {
  Stance s;
  for (u32 i = 0; i < 4; i++) {
    Bearer& b = s.foot[i];
    b.arm = {(i & 1 ? .15f : -.15f) + .15f * dice.between(-1, 1), -1.2f, (i < 2 ? -.6f : .6f) + .4f * dice.between(-1, 1)};
    b.normal = normalize(Vec3{.1f * dice.between(-1, 1), 1, .1f * dice.between(-1, 1)});
    b.asks = {0, .25f * kWeight, 0}, b.ready = i < 2 || dice.unit() < .5f ? 1.f : 0.f, b.grip = .3f + .6f * dice.unit(), b.most = 2.5f * kWeight;
  }
  s.all = {{1500 * dice.between(-1, 1), 1500 * dice.between(-1, 1), 1500 * dice.between(-1, 1)}, {2500 * dice.between(-1, 1), kWeight * (1 + dice.between(-1, 1)), 3000 * dice.between(-1, 1)}};
  return s;
}
// What the whole of it costs: that which nobody gives, and how far each is from what he was asked.
f32 costs(const Stance& s, const Spatial& left) {
  const Vec3 v = left.v / kWeight, w = left.w / (kWeight * .8f);
  f32 c = dot(v, v) / .004f + dot(w, w) / .008f;
  for (const Bearer& b : s.foot)
    if (b.ready > 0) { const Vec3 d = (b.gives - b.asks) / kWeight; c += dot(d, d) / b.ready; }
  return c;
}
}  // namespace

EQ_TEST(no_hoof_pulls_or_pushes_too_far_aside) {
  Random dice(7);
  for (u32 n = 0; n < 500; n++) {
    Stance s = some(dice);
    const Spatial left = spread(s.foot, 4, s.all, kWeight, 1.6f);
    Spatial sum = left;
    for (const Bearer& b : s.foot) {
      const f32 up = dot(b.gives, b.normal);
      EXPECT(up >= -.1f && up <= b.most + .1f);
      EXPECT(length(b.gives - up * b.normal) <= b.grip * up + 1);
      EXPECT(b.ready > 0 || length(b.gives) == 0);
      sum.v += b.gives, sum.w += cross(b.arm, b.gives);
    }
    EXPECT(length(sum.v - s.all.v) < 1 && length(sum.w - s.all.w) < 1);
  }
}
EQ_TEST(they_come_to_terms_soon) {
  Random dice(8);
  f32 soon = 0, best = 0;
  for (u32 n = 0; n < 300; n++) {
    Stance s = some(dice);
    soon += costs(s, spread(s.foot, 4, s.all, kWeight, 1.6f));
    best += costs(s, spread(s.foot, 4, s.all, kWeight, 1.6f, 1, 1, 2000));
  }
  EXPECT(soon < 1.1f * best);
}
}  // namespace eq::horse
