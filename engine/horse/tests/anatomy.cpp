#include "core/test.h"
#include "horse/anatomy.h"
namespace eq::horse {
EQ_TEST(he_weighs_what_a_warmblood_weighs) {
  const Anatomy& a = warmblood();
  f32 trunk = a.model.link[kChest].mass + a.model.link[kPelvis].mass;
  EXPECT_NEAR(a.model.mass, 590, 1);
  EXPECT(trunk / a.model.mass > .64f && trunk / a.model.mass < .72f);
  // 55 to 60 of a hundred on the forefeet.
  const f32 front = -.70f - -.1f, back = .71f - -.1f, share = (back - a.centre.z) / (back - front);
  EXPECT_NEAR(share, .575f, .025f);
  EXPECT(share > .55f && share < .60f);
  EXPECT_NEAR(a.centre.x, 0, 1e-5);
}
}  // namespace eq::horse
