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
