#include "render/simplify.h"
#include "test.h"
#include "shapes.h"
using namespace eq;
using namespace eq::render;
TEST(simplify_flat_ground_to_its_corners) {
  Shape s = sheet(32, [](f32, f32) { return 0.f; }); std::vector<u32> points; weld(s.view(), points);
  std::vector<u8> locked(s.count(), 0); Simplifier q(s.view(), points); auto t = s.indices;
  f32 e = q.run(t, 2, .001f, locked);
  SEE(t.size() / 3 <= 8, "%zu left", t.size() / 3); SEE(e < .001f); SEE(eq::abs(area(s, t) - 4) < 1e-4f, "%f", area(s, t));
}
TEST(simplify_ball_stays_a_ball) {
  Shape s = ball(64); std::vector<u32> points; weld(s.view(), points); std::vector<u8> locked(s.count(), 0); Simplifier q(s.view(), points); q.prune = false;
  for (u32 want : {2000u, 500u, 120u}) {
    auto t = s.indices; f32 e = q.run(t, want, 1, locked); f32 worst = 0;
    for (usize i = 0; i < t.size(); i += 3) { Vec3 m = (s.view().at(t[i]) + s.view().at(t[i + 1]) + s.view().at(t[i + 2])) * (1 / 3.f); worst = max(worst, 1 - length(m)); }
    std::printf("  %zu to %zu triangles, error said %.4f, measured %.4f\n", s.indices.size() / 3, t.size() / 3, e, worst);
    SEE(f32(t.size() / 3) <= f32(want) * 1.05f, "%zu", t.size() / 3); SEE(worst < 3 * e + .002f); SEE(e < 8.f / f32(want) + .03f);
    SEE(closed(points, t));
  }
}
TEST(simplify_keeps_what_is_locked_and_the_rim) {
  Shape s = sheet(24, [](f32 x, f32 z) { return .1f * eq::sin(5 * x) * eq::cos(4 * z); }); std::vector<u32> points; weld(s.view(), points);
  std::vector<u8> locked(s.count(), 0); for (u32 i = 0; i < s.count(); i++) if (eq::abs(s.positions[3 * i]) == 1 || eq::abs(s.positions[3 * i + 2]) == 1) locked[points[i]] = 1;
  Simplifier q(s.view(), points); auto t = s.indices; q.run(t, 100, 1, locked); std::vector<u8> seen(s.count(), 0); for (u32 i : t) seen[points[i]] = 1;
  for (u32 i = 0; i < s.count(); i++) if (locked[points[i]]) SEE(seen[points[i]], "corner %u is gone", i);
}
TEST(simplify_texture_does_not_slide_over_a_seam) {
  // A pipe with a seam along it: the two sides of the seam may never mix.
  Shape s = pipe(48, 40); std::vector<u32> points; weld(s.view(), points); std::vector<u8> locked(s.count(), 0); Simplifier q(s.view(), points); auto t = s.indices; q.run(t, 400, 1, locked);
  SEE(t.size() / 3 < 800, "%zu", t.size() / 3);
  for (usize i = 0; i < t.size(); i += 3) { f32 lo = 2, hi = -1; for (u32 k = 0; k < 3; k++) { f32 u = s.uvs[2 * t[i + k]]; lo = min(lo, u); hi = max(hi, u); } MUST(hi - lo < .5f, "a triangle runs %f of the way round", hi - lo); }
}
TEST(simplify_drops_what_is_smaller_than_the_error) {
  Shape s; for (int i = 0; i < 100; i++) s.add(ball(6), .001f * f32(i + 1), {f32(i % 10), 0, f32(i / 10)});
  std::vector<u32> points; weld(s.view(), points); std::vector<u8> locked(s.count(), 0); Simplifier q(s.view(), points); auto t = s.indices; f32 e = q.run(t, 10, .04f, locked);
  std::vector<u8> seen(100, 0); u32 each = s.count() / 100; for (u32 i : t) seen[i / each] = 1; for (int i = 25; i < 100; i++) SEE(seen[i], "ball %d is gone", i);
  SEE(e <= .0401f);
}
