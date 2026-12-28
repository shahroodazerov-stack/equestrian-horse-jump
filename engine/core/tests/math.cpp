#include "core/math.h"
#include "core/random.h"
#include "core/test.h"
namespace eq {
static Quat anyTurn(Random& r) {
  const Vec3 axis = r.direction();
  return Quat::around(axis, r.between(-3.1f, 3.1f));
}
static void near(Vec3 a, Vec3 b, f64 by) { EXPECT_NEAR(length(a - b), 0, by); }
static f64 apart(Quat a, Quat b) { return 1 - f64(abs(dot(a, b))); }

EQ_TEST(turns) {
  Random r(5);
  near(rotate(Quat::around({0, 1, 0}, kHalfPi), {0, 0, -1}), {-1, 0, 0}, 1e-6); // to the left, seen from above
  for (int i = 0; i < 3000; i++) {
    const Quat a = anyTurn(r), b = anyTurn(r);
    const Vec3 v = r.direction() * r.between(0, 5), u = r.direction(), w = r.direction();
    near(rotate(a * b, v), rotate(a, rotate(b, v)), 1e-5);
    near(rotateBack(a, rotate(a, v)), v, 1e-5);
    near(mul(toMat3(a), v), rotate(a, v), 1e-5);
    EXPECT_NEAR(apart(toQuat(toMat3(a)), a), 0, 1e-6);
    near(rotate(Quat::between(u, w), u), w, 2e-3), near(rotate(Quat::between(u, -u), u), -u, 1e-5);
    EXPECT_NEAR(apart(Quat::fromRotation(toRotation(a)), a), 0, 1e-6);
    EXPECT_NEAR(apart(slerp(a, b, 0), a), 0, 1e-6), EXPECT_NEAR(apart(slerp(a, b, 1), b), 0, 1e-6);
    const Quat m = slerp(a, b, .5f);
    EXPECT_NEAR(abs(dot(a, m)), abs(dot(b, m)), 1e-5);
    Quat swing, twist;
    swingTwist(a, u, swing, twist);
    EXPECT_NEAR(apart(swing * twist, a), 0, 1e-6);
    EXPECT_NEAR(dot(Vec3(swing.x, swing.y, swing.z), u), 0, 1e-5);
  }
  // A full turn in a thousand steps comes back.
  Quat q;
  for (int i = 0; i < 1000; i++) q = integrate(q, {0, kTwoPi, 0}, .001f);
  EXPECT_NEAR(apart(q, {}), 0, 1e-6);
}
EQ_TEST(matrices) {
  Random r(6);
  for (int i = 0; i < 2000; i++) {
    const Transform a{r.direction() * 10, anyTurn(r), r.between(.5f, 2)}, b{r.direction() * 10, anyTurn(r), r.between(.5f, 2)};
    const Vec3 v = r.direction() * 3;
    near(apply(mul(a, b), v), apply(a, apply(b, v)), 1e-4);
    near(applyBack(a, apply(a, v)), v, 1e-4), near(apply(inverse(a), apply(a, v)), v, 1e-4);
    near(mulPoint(toMat4(a), v), apply(a, v), 1e-4);
    near(mulPoint(mul(toMat4(a), toMat4(b)), v), apply(a, apply(b, v)), 1e-4);
    near(mulPoint(inverse(toMat4(a)), apply(a, v)), v, 1e-4), near(mulPoint(inverseAffine(toMat4(a)), apply(a, v)), v, 1e-4);
    const Mat3 m = {{r.direction(), r.direction(), r.direction()}};
    if (abs(determinant(m)) > .1f) near(mul(inverse(m), mul(m, v)), v, 1e-4);
    near(mulTransposed(m, v), mul(transpose(m), v), 0);
    // An inertia made of three sizes and a turn falls apart into the same three.
    const Vec3 d{r.between(1, 9), r.between(1, 9), r.between(1, 9)};
    const Mat3 t = toMat3(a.q), inertia = mul(t, mul(Mat3::diagonal(d), transpose(t)));
    Vec3 e;
    Quat q;
    diagonalize(inertia, e, q);
    const Mat3 back = mul(toMat3(q), mul(Mat3::diagonal(e), transpose(toMat3(q))));
    for (int k = 0; k < 3; k++) near(back.c[k], inertia.c[k], 5e-5);
    EXPECT_NEAR(e.x + e.y + e.z, d.x + d.y + d.z, 1e-4);
  }
  EXPECT(inverse(Mat4{{{1, 0, 0, 0}, {1, 0, 0, 0}, {0, 0, 1, 0}, {0, 0, 0, 1}}}).c[0].x == 0); // has none
}
EQ_TEST(cameras) {
  const Transform eye = lookAt({3, 2, 10}, {3, 2, 0});
  near(rotate(eye.q, {0, 0, -1}), {0, 0, -1}, 1e-6);
  near(rotate(lookAt({}, {0, 5, 0}).q, {0, 0, -1}), {0, 1, 0}, 1e-6); // straight up
  for (f32 far : {100.f, __builtin_inff()}) {
    const Mat4 p = perspective(60 * kDegree, 16 / 9.f, .1f, far), pv = mul(p, viewOf(eye));
    const Vec4 n = mul(p, {0, 0, -.1f, 1});
    EXPECT_NEAR(n.z / n.w, 1, 1e-6);
    const Vec4 f = mul(p, {0, 0, -100, 1});
    EXPECT_NEAR(f.z / f.w, isFinite(far) ? 0 : .001, 1e-6);
    const Frustum see = Frustum::of(pv);
    EXPECT(sees(see, {3, 2, 0}, .1f) && !sees(see, {3, 2, 12}, .5f) && sees(see, {3, 2, 10.2f}, .5f) && !sees(see, {30, 2, 5}, 1));
    EXPECT(sees(see, Aabb::around({3, 2, -50}, Vec3(1))) && !sees(see, Aabb::around({-60, 2, -5}, Vec3(1))) && sees(see, Aabb::around({}, Vec3(500))));
    EXPECT(sees(see, {3, 2, -300}, 1) == !isFinite(far));
  }
  const Frustum box = Frustum::of(mul(orthographic(-5, 5, -5, 5, 0, 20), viewOf(eye)));
  EXPECT(sees(box, {7, 2, 0}, .5f) && !sees(box, {9, 2, 0}, .5f) && !sees(box, {3, 2, -11}, .5f));
}
EQ_TEST(boxes_and_rays) {
  const Aabb a{{0, 0, 0}, {1, 2, 3}};
  EXPECT(Aabb{}.empty() && !a.empty() && area(a) == 22 && overlaps(a, {{1, 1, 1}, {4, 4, 4}}) && !overlaps(a, {{1.1f, 0, 0}, {2, 1, 1}}));
  EXPECT(join(Aabb{}, Vec3(1, 2, 3)).lo == Vec3(1, 2, 3));
  f32 in, out;
  EXPECT(intersect({{-1, 1, 1}, {1, 0, 0}}, a, 10, in, out) && in == 1 && out == 2);
  EXPECT(!intersect({{-1, 1, 1}, {1, 0, 0}}, a, .5f, in, out) && !intersect({{-1, 5, 1}, {1, 0, 0}}, a, 10, in, out));
  EXPECT(intersect({{.5f, 1, 1}, {0, 1, 0}}, a, 10, in, out) && in == 0 && out == 1); // from inside
  Random r(8);
  for (int i = 0; i < 500; i++) {
    const Transform t{r.direction() * 5, anyTurn(r), 1};
    const Aabb b = transform(toMat4(t), a);
    for (int k = 0; k < 8; k++) EXPECT(contains(grow(b, 1e-4f), apply(t, {f32(k & 1), f32(k & 2), k & 4 ? 3.f : 0.f})));
  }
}
EQ_TEST(math_has_the_same_bits) {
  Random r(9);
  u64 h = 0;
  Quat q;
  Vec3 p;
  Mat4 m;
  for (int i = 0; i < 20000; i++) {
    const Quat to = anyTurn(r);
    q = slerp(integrate(q, r.direction() * 3, 1 / 120.f), to, .1f);
    p = p * .99f + rotate(q, r.direction());
    m = inverse(mul(toMat4({p, q, 1}), perspective(1, 1.5f, .1f, 50)));
    h = hash64(&m, sizeof m, combine(h, bitCast<u32>(p.x)));
  }
  SAME_BITS("chain", h);
}
}  // namespace eq
