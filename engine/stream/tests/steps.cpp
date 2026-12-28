#include "core/random.h"
#include "core/test.h"
#include "stream/steps.h"
#include <cmath>
#include <vector>
namespace eq {
using namespace stream;
namespace {
struct Rest {
  std::vector<i16> steps;
  f32 scale;
};
Rest rest(const std::vector<f32>& p) {
  f32 low = 0, high = 0;
  reach(p.data(), u32(p.size()), low, high);
  Rest r{std::vector<i16>(p.size()), scaleFor(low, high)};
  toSteps(p.data(), u32(p.size()), r.scale, r.steps.data());
  return r;
}
std::vector<f32> back(const std::vector<f32>& p) {
  const Rest r = rest(p);
  std::vector<f32> o(p.size());
  fromSteps(r.steps.data(), u32(p.size()), r.scale, o.data());
  return o;
}
}  // namespace
EQ_TEST(steps_of_sixteen_bits_come_back_bit_for_bit) {
  Random r(3);
  for (const i32 top : {32767, 20000, 900, 3, 1}) {
    for (const u32 n : {0u, 1u, 3u, 4u, 7u, 5003u}) {
      std::vector<f32> p(n);
      for (f32& v : p) v = f32(i32(r.below(u32(2 * top + 1))) - top) / 32768;
      EQ_CHECK(back(p) == p);
    }
  }
  const std::vector<f32> low = {-1, 0, .5f};
  EQ_CHECK(back(low) == low);
}
EQ_TEST(steps_are_the_same_in_fours_and_one_by_one) {
  Random r(9);
  std::vector<f32> p(4099);
  for (f32& v : p) v = (f32(r.below(1u << 24)) / f32(1 << 23) - 1) * .7f;
  // On a half and just below one.
  p[5] = 2.5f / 32768, p[6] = -2.5f / 32768, p[7] = .49999997f / 32768;
  const Rest all = rest(p);
  for (u32 i = 0; i < p.size(); i++) EQ_CHECK(all.steps[i] == i16(std::floor(f64(p[i]) * (32768 / f64(all.scale)) + .5)));
  const std::vector<f32> q = back(p);
  for (u32 i = 0; i < p.size(); i++) EQ_CHECK(std::fabs(p[i] - q[i]) <= all.scale / 65536);
}
EQ_TEST(steps_of_a_broken_take_end) {
  const std::vector<f32> p = {INFINITY, 0, -1, 2};
  EQ_CHECK(rest(p).steps[1] == 0);
}
}  // namespace eq
