#include "core/hash.h"
#include "core/math.h"
#include "core/random.h"
#include "core/test.h"
#include <cmath>
namespace eq {
static bool same(F4 a, F4 b) { return all(bits(a) == bits(b)); }

EQ_TEST(four_do_what_one_does) {
  Random r(1);
  for (int i = 0; i < 2000; i++) {
    const F4 a(r.between(-9, 9), r.between(-9, 9), r.between(-9, 9), r.between(-9, 9)), b(r.between(-9, 9), r.between(-9, 9), r.between(-9, 9), r.between(-9, 9));
    for (int k = 0; k < 4; k++) {
      EXPECT((a + b)[k] == a[k] + b[k] && (a - b)[k] == a[k] - b[k] && (a * b)[k] == a[k] * b[k] && (a / b)[k] == a[k] / b[k]);
      EXPECT(eq::min(a, b)[k] == eq::min(a[k], b[k]) && eq::max(a, b)[k] == eq::max(a[k], b[k]) && eq::abs(a)[k] == eq::abs(a[k]));
      EXPECT(eq::sqrt(eq::abs(a))[k] == eq::sqrt(eq::abs(a[k])) && eq::floor(a)[k] == eq::floor(a[k]) && eq::round(a)[k] == eq::round(a[k]));
      EXPECT(toInt(a)[k] == i32(a[k]) && toFloat(toInt(a))[k] == f32(i32(a[k])) && (-a)[k] == -a[k]);
      EXPECT(select(a < b, a, b)[k] == (a[k] < b[k] ? a[k] : b[k]) && (mask(a < b) >> k & 1) == u32(a[k] < b[k]));
      EXPECT(madd(a, b, a)[k] == a[k] * b[k] + a[k]); // two roundings
    }
    EXPECT(hmin(a) == eq::min(eq::min(a[0], a[1]), eq::min(a[2], a[3])) && hmax(a) == eq::max(eq::max(a[0], a[1]), eq::max(a[2], a[3])));
    const Vec3 u{a[0], a[1], a[2]}, v{b[0], b[1], b[2]};
    EXPECT(narrow(cross3(a, b)) == cross(u, v) && dot3(a, b) == dot(u, v));
  }
}
EQ_TEST(min_and_max_treat_nan_alike) {
  const F4 n(NAN), one(1);
  EXPECT(same(eq::min(n, one), one) && same(eq::max(n, one), one));
  EXPECT(std::isnan(eq::min(one, n)[0]) && std::isnan(eq::max(one, n)[2]));
  const f32 q = NAN;
  EXPECT(eq::min(q, 1.f) == 1 && std::isnan(eq::min(1.f, q))); // and one number does the same
  EXPECT(std::signbit(eq::min(F4(0.f), F4(-0.f))[1]) == std::signbit(eq::min(0.f, -0.f)));
}
EQ_TEST(lanes_change_places) {
  const F4 a(0, 1, 2, 3), b(4, 5, 6, 7);
  EXPECT(same(shuffle<3, 2, 1, 0>(a), F4(3, 2, 1, 0)) && same(shuffle<0, 1, 2, 3>(a, b), F4(0, 1, 6, 7)) && same(lane<2>(b), F4(6)));
  F4 p(0, 1, 2, 3), q(4, 5, 6, 7), s(8, 9, 10, 11), t(12, 13, 14, 15);
  transpose(p, q, s, t);
  EXPECT(same(p, F4(0, 4, 8, 12)) && same(q, F4(1, 5, 9, 13)) && same(s, F4(2, 6, 10, 14)) && same(t, F4(3, 7, 11, 15)));
  for (u32 m = 0; m < 16; m++) EXPECT(mask(fromMask(m)) == m);
  EXPECT(all(F4(1) > F4(0.f)) && none(F4(1) < F4(0.f)) && any(F4(0, 0, 1, 0) > F4(0.f)));
  const I4 big(0x7fffffff);
  EXPECT((big + I4(1))[0] == i32(0x80000000u) && (I4(-8) >> 1)[0] == -4 && (I4(3) << 2)[1] == 12);
}
}  // namespace eq
