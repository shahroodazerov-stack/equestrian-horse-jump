#include "render/surround.h"
#include "test.h"
using namespace eq;
using namespace eq::render;
static Vec3 falls(const Vec3 (&c)[9], Vec3 n) { // onto a surface that looks along n, as three.js asks it
  return c[0] * .886227f + c[1] * (2 * .511664f * n.y) + c[2] * (2 * .511664f * n.z) + c[3] * (2 * .511664f * n.x) + c[4] * (2 * .429043f * n.x * n.y) + c[5] * (2 * .429043f * n.y * n.z) +
         c[6] * (.743125f * n.z * n.z - .247708f) + c[7] * (2 * .429043f * n.x * n.z) + c[8] * (.429043f * (n.x * n.x - n.y * n.y));
}
TEST(surround_an_even_sky_gives_pi) {
  static Surround s = {};
  for (auto& v : s.sky) v[0] = v[1] = v[2] = 1;
  Vec3 c[9]; lightAt(s, {0, 1.6f, 0}, {50, 40, 64}, {10, 1, 20}, c);
  SEE(eq::abs(falls(c, {0, 1, 0}).x - kPi) < .06f, "%f", falls(c, {0, 1, 0}).x);
}
TEST(surround_a_wall_is_brighter_from_near) {
  static Surround s = {};
  // The half towards +x is white and hides the sky.
  for (u32 j = 0; j < Surround::tall; j++) for (u32 i = Surround::wide / 4; i < Surround::wide * 3 / 4; i++) for (f32& v : s.room[j * Surround::wide + i]) v = 1;
  Vec3 near[9], far[9]; lightAt(s, {0, 1.6f, 0}, {50, 10, 64}, {45, 1, 0}, near); lightAt(s, {0, 1.6f, 0}, {50, 10, 64}, {-45, 1, 0}, far);
  SEE(falls(near, {0, 1, 0}).x > falls(far, {0, 1, 0}).x * 1.3f, "%f and %f", falls(near, {0, 1, 0}).x, falls(far, {0, 1, 0}).x);
  SEE(falls(near, {1, 0, 0}).x > falls(near, {-1, 0, 0}).x * 1.15f, "%f and %f", falls(near, {1, 0, 0}).x, falls(near, {-1, 0, 0}).x);
}
