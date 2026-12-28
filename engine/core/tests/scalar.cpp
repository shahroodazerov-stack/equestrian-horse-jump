#include "core/hash.h"
#include "core/random.h"
#include "core/scalar.h"
#include "core/test.h"
#include "core/wide_math.h"
#include <cmath>
namespace eq {

namespace {
// How many steps of f32 lie between two numbers.
f64 steps(f32 got, f64 want) {
  const f32 w = f32(want);
  if (got == w) return std::fabs(f64(got) - want) / std::fmax(1e-45, std::fabs(f64(std::nextafter(w, INFINITY)) - f64(w)));
  if (got != got || w != w) return got != got && w != w ? 0 : 1e9;
  const f64 one = std::fmax(1.4e-45, std::fabs(f64(std::nextafter(std::fabs(w), INFINITY)) - std::fabs(f64(w))));
  return std::fabs(f64(got) - want) / one;
}
// Numbers of every size between lo and hi, evenly over their bits, on both sides of nought.
template <class F, class G> f64 worst(F f, G g, f32 lo, f32 hi, bool both = true) {
  f64 most = 0;
  const u32 a = bitCast<u32>(lo), b = bitCast<u32>(hi);
  for (u32 i = 0; i < 200000; i++) {
    const f32 x = bitCast<f32>(a + u32(u64(b - a) * i / 200000));
    most = std::fmax(most, steps(f(x), g(f64(x))));
    if (both) most = std::fmax(most, steps(f(-x), g(-f64(x))));
  }
  return most;
}
template <class F> u64 bitsOver(F f, f32 lo, f32 hi) {
  u64 h = 0;
  const u32 a = bitCast<u32>(lo), b = bitCast<u32>(hi);
  for (u32 i = 0; i < 100000; i++) {
    const f32 x = bitCast<f32>(a + u32(u64(b - a) * i / 100000));
    h = combine(h, u64(bitCast<u32>(f(x))) << 32 | bitCast<u32>(f(-x)));
  }
  return h;
}
}  // namespace

EQ_TEST(scalar_functions_are_nearly_exact) {
  EXPECT(worst([](f32 x) { return eq::sin(x); }, [](f64 x) { return std::sin(x); }, 1e-20f, 1e5f) < .502);
  EXPECT(worst([](f32 x) { return eq::cos(x); }, [](f64 x) { return std::cos(x); }, 1e-20f, 1e5f) < .502);
  EXPECT(worst([](f32 x) { return eq::tan(x); }, [](f64 x) { return std::tan(x); }, 1e-20f, 1e5f) < .502);
  EXPECT(worst([](f32 x) { return eq::exp(x); }, [](f64 x) { return std::exp(x); }, 1e-20f, 87.f) < .502);
  EXPECT(worst([](f32 x) { return eq::exp2(x); }, [](f64 x) { return std::exp2(x); }, 1e-20f, 126.f) < .502);
  EXPECT(worst([](f32 x) { return eq::log(x); }, [](f64 x) { return std::log(x); }, 1e-44f, 3e38f, false) < .502);
  EXPECT(worst([](f32 x) { return eq::log2(x); }, [](f64 x) { return std::log2(x); }, 1e-44f, 3e38f, false) < .502);
  EXPECT(worst([](f32 x) { return eq::atan(x); }, [](f64 x) { return std::atan(x); }, 1e-20f, 1e20f) < .502);
  EXPECT(worst([](f32 x) { return eq::asin(x); }, [](f64 x) { return std::asin(x); }, 1e-20f, 1.f) < .502);
  EXPECT(worst([](f32 x) { return eq::acos(x); }, [](f64 x) { return std::acos(x); }, 1e-20f, 1.f) < .502);
  EXPECT(worst([](f32 x) { return eq::tanh(x); }, [](f64 x) { return std::tanh(x); }, 1e-20f, 20.f) < .51);
  EXPECT(worst([](f32 x) { return eq::pow(x, 2.2f); }, [](f64 x) { return std::pow(x, f64(2.2f)); }, 1e-16f, 1e16f, false) < .502);
}
EQ_TEST(scalar_functions_have_the_same_bits) {
  SAME_BITS("sin", bitsOver([](f32 x) { return eq::sin(x); }, 1e-30f, 1e14f));
  SAME_BITS("cos", bitsOver([](f32 x) { return eq::cos(x); }, 1e-30f, 1e14f));
  SAME_BITS("exp", bitsOver([](f32 x) { return eq::exp(x); }, 1e-30f, 200.f));
  SAME_BITS("log", bitsOver([](f32 x) { return eq::log(eq::abs(x)); }, 1e-44f, 3e38f));
  SAME_BITS("atan2", bitsOver([](f32 x) { return eq::atan2(x, .3f - x); }, 1e-30f, 1e30f));
  SAME_BITS("pow", bitsOver([](f32 x) { return eq::pow(eq::abs(x), .37f); }, 1e-30f, 1e30f));
  SAME_BITS("tanh", bitsOver([](f32 x) { return eq::tanh(x); }, 1e-30f, 30.f));
}
EQ_TEST(scalar_functions_at_the_edges) {
  const f32 inf = INFINITY, nan = NAN;
  EXPECT(eq::exp(0.f) == 1 && eq::exp2(3.f) == 8 && eq::exp2(-126.f) == 0x1p-126f && eq::exp(-1000.f) == 0 && eq::exp(1000.f) == inf);
  EXPECT(eq::exp2(-149.f) == 0x1p-149f && eq::exp2(127.f) == 0x1p127f && eq::exp2(128.f) == inf);
  EXPECT(eq::log(1.f) == 0 && eq::log(0.f) == -inf && eq::log(inf) == inf && eq::log2(8.f) == 3 && eq::log2(.125f) == -3);
  EXPECT(eq::pow(0.f, 2.f) == 0 && eq::pow(5.f, 0.f) == 1 && eq::pow(2.f, 10.f) == 1024 && eq::pow(2.f, inf) == inf && eq::pow(.5f, inf) == 0);
  EXPECT(eq::sin(0.f) == 0 && eq::cos(0.f) == 1 && std::signbit(eq::sin(-0.f)));
  EXPECT(eq::atan2(0.f, 1.f) == 0 && eq::atan2(0.f, -1.f) == kPi && eq::atan2(-0.f, -1.f) == -kPi && eq::atan2(1.f, 0.f) == kHalfPi && eq::atan2(0.f, 0.f) == 0);
  EXPECT(eq::asin(2.f) == kHalfPi && eq::acos(-2.f) == kPi && eq::acos(1.f) == 0);
  EXPECT(std::isnan(eq::sin(nan)) && std::isnan(eq::sin(inf)) && std::isnan(eq::log(-1.f)) && std::isnan(eq::exp(nan)) && std::isnan(eq::atan2(nan, 1.f)) && std::isnan(eq::tanh(nan)));
  EXPECT(!isFinite(inf) && !isFinite(nan) && isFinite(3e38f));
  EXPECT(eq::sin(1e30f) == eq::sin(1e30f) && eq::abs(eq::cos(3e20f)) <= 1);
}
EQ_TEST(small_helpers) {
  EXPECT(approach(0, 10, 3) == 3 && approach(0, -10, 3) == -3 && approach(9, 10, 3) == 10);
  EXPECT_NEAR(settle(0, 1, .5f, .5f), .5, 1e-7);
  EXPECT_NEAR(settle(settle(0, 1, .5f, .2f), 1, .5f, .3f), .5, 1e-6); // two short steps are one long one
  EXPECT_NEAR(wrapAngle(7), 7 - 2 * f64(kPi), 1e-6);
  EXPECT_NEAR(smoothstep(2, 4, 3), .5, 0);
  EXPECT(smoothstep(2, 4, 1) == 0 && smoothstep(2, 4, 9) == 1 && eq::sign(-3.f) == -1 && eq::round(2.5f) == 2 && eq::round(3.5f) == 4);
  EXPECT(nextPowerOfTwo(1) == 1 && nextPowerOfTwo(5) == 8 && nextPowerOfTwo(64) == 64);
}

EQ_TEST(wide_functions_are_good_enough) {
  f64 s = 0, c = 0, e = 0, l = 0, a = 0;
  u64 h = 0;
  Random r(3);
  for (int i = 0; i < 200000; i++) {
    // In braces, because only there the order of the calls is fixed.
    const F4 x{r.between(-50, 50), r.between(-3, 3), r.between(-8000, 8000), r.between(-1e-3f, 1e-3f)};
    const F4 y{r.between(-80, 80), r.between(-1, 1), r.between(-5, 5), r.between(-1e-3f, 1e-3f)};
    const F4 p{r.between(1e-30f, 1e-20f), r.between(.5f, 2), r.between(1, 1000), r.between(1e10f, 1e30f)};
    const SinCos4 q = sincos(x);
    const F4 ex = eq::exp(y), lo = eq::log(p), at = eq::atan2(x, y);
    for (int k = 0; k < 4; k++) {
      s = std::fmax(s, std::fabs(q.sin[k] - std::sin(f64(x[k])))), c = std::fmax(c, std::fabs(q.cos[k] - std::cos(f64(x[k]))));
      e = std::fmax(e, std::fabs(ex[k] / std::exp(f64(y[k])) - 1)), l = std::fmax(l, std::fabs(lo[k] - std::log(f64(p[k]))) / std::fmax(1, std::fabs(std::log(f64(p[k])))));
      a = std::fmax(a, std::fabs(at[k] - std::atan2(f64(x[k]), f64(y[k]))));
      h = combine(h, u64(bitCast<u32>(q.sin[k])) << 32 | bitCast<u32>(q.cos[k]));
      h = combine(h, combine(u64(bitCast<u32>(ex[k])) << 32 | bitCast<u32>(lo[k]), bitCast<u32>(at[k])));
    }
  }
  EXPECT_NEAR(s, 0, 1e-6), EXPECT_NEAR(c, 0, 1e-6), EXPECT_NEAR(e, 0, 1e-5), EXPECT_NEAR(l, 0, 2e-7), EXPECT_NEAR(a, 0, 5e-7);
  SAME_BITS("wide", h);
}
}  // namespace eq
