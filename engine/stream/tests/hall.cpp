#include "core/random.h"
#include "core/test.h"
#include "stream/hall.h"
#include <cmath>
#include <vector>
namespace eq {
using namespace stream;
EQ_TEST(a_hall_is_as_loud_as_another_and_ends_in_silence) {
  const Hall how = {1. / 8000, .2, .8, .07, {.9996, .9995, .998}, {328, 416}, 1600};
  std::vector<f32> l(16000), r(16000);
  hall(how, 16000, l.data(), r.data());
  f64 sum = 0;
  for (u32 i = 0; i < 16000; i++) sum += f64(l[i]) * l[i] + f64(r[i]) * r[i];
  EQ_CHECK(std::fabs(sum - 2) < 1e-3);
  EQ_CHECK(l[327] == 0 && r[415] == 0 && l[15999] == 0 && r[15999] == 0);
  EQ_CHECK(l != r);
}
}  // namespace eq
