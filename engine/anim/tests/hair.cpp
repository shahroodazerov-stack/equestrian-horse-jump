#include "core/test.h"
#include "anim/wide.h"
#include "anim/locks.h"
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
}  // namespace eq::anim
