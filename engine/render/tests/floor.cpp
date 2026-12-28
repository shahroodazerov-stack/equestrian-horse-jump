#include "render/floor.h"
#include "test.h"
#include <map>
#include <cmath>
using namespace eq;
using namespace eq::render;
static constexpr u32 W = 171, D = 129;
static FloorShape shape() { FloorShape s; s.across = W, s.down = D, s.first = {-34, 0, -26}, s.right = {.4f, 0, 0}, s.ahead = {0, 0, .4f}; return s; }
static f32 sand(u32 i, u32 j) { const f32 x = f32(i) * .4f, z = f32(j) * .4f, rim = min(min(x, W * .4f - x), min(z, D * .4f - z)); return .966f + .021f * sinf(x * .49f + .17f * z) * cosf(z * .37f) - .105f * expf(-(rim - .84f) * (rim - .84f) * 2.95f); }
static std::vector<f32> shades() { std::vector<f32> s; for (u32 j = 0; j <= D; j++) for (u32 i = 0; i <= W; i++) s.push_back(sand(i, j)); return s; }
static f32 area(const std::vector<u32>& t) {
  f32 all = 0;
  for (usize k = 0; k < t.size(); k += 3) {
    const auto x = [&](usize n) { return f32(t[k + n] % (W + 1)); }; const auto z = [&](usize n) { return f32(t[k + n] / (W + 1)); };
    const f32 one = ((x(1) - x(0)) * (z(2) - z(0)) - (x(2) - x(0)) * (z(1) - z(0))) * -.5f;
    SEE(one > 0, "triangle %zu lies on its face or on nothing: %f", k / 3, one); all += one;
  }
  return all;
}
// Every edge has a neighbour that runs the other way along the same two corners, but for the rim and the holes.
static u32 loose(const std::vector<u32>& t, const std::vector<u8>& hole) {
  std::map<std::pair<u32, u32>, i32> edges; for (usize k = 0; k < t.size(); k += 3) for (u32 n = 0; n < 3; n++) { const u32 a = t[k + n], b = t[k + (n + 1) % 3]; edges[{min(a, b), max(a, b)}] += a < b ? 1 : -1; }
  u32 bad = 0;
  for (const auto& [e, n] : edges) if (n) {
    const u32 ai = e.first % (W + 1), aj = e.first / (W + 1), bi = e.second % (W + 1), bj = e.second / (W + 1);
    const bool rim = (ai == bi && (ai == 0 || ai == W)) || (aj == bj && (aj == 0 || aj == D));
    bool by = false;  // beside a hole
    if (ai == bi && bj == aj + 1) by = (ai && hole[aj * W + ai - 1]) || (ai < W && hole[aj * W + ai]);
    if (aj == bj && bi == ai + 1) by = (aj && hole[(aj - 1) * W + ai]) || (aj < D && hole[aj * W + ai]);
    bad += !rim && !by;
  }
  return bad;
}
TEST(floor_covers_everything_once_and_without_a_crack) {
  const auto s = shades(); Floor f(shape(), s.data(), .003f); std::vector<u8> hole(W * D, 0);
  auto c = f.choose({}, 0); SEE(c.fresh); SEE(std::abs(area(f.list()) - W * D) < .5f, "%f of %u", area(f.list()), W * D); SEE(loose(f.list(), hole) == 0, "%u loose edges", loose(f.list(), hole));
  SEE(c.triangles < W * D * 3 / 5, "%u triangles of %u", c.triangles, 2 * W * D);
  std::printf("  %u triangles in %u squares, as a net %u\n", c.triangles, c.squares, 2 * W * D);
  SEE(!f.choose({}, 0).fresh);
  // A horse walks across it.
  u32 most = 0, open = 0;
  for (u32 step = 0; step < 60; step++) {
    for (u32 n = 0; n < 9; n++) { const u32 i = 20 + step * 2 + n * 7 % 11, j = 30 + step + n * 5 % 13, q = j * W + i; if (!hole[q]) hole[q] = 1, open++, f.hole(q, true), f.hole(q, true); }
    if (step > 9) for (u32 n = 0; n < 9; n++) { const u32 i = 20 + (step - 10) * 2 + n * 7 % 11, j = 30 + step - 10 + n * 5 % 13, q = j * W + i; if (hole[q]) hole[q] = 0, open--, f.hole(q, false); }
    c = f.choose({}, 0); MUST(c.fresh, "a hole was not seen"); MUST(loose(f.list(), hole) == 0, "%u loose edges at step %u", loose(f.list(), hole), step);
    MUST(std::abs(area(f.list()) + f32(open) - W * D) < .5f, "%f and %u open", area(f.list()), open); most = max(most, c.triangles);
  }
  SEE(most < W * D * 3 / 5, "%u triangles with holes", most);
}
TEST(floor_keeps_the_shade) {
  const auto s = shades(); Floor f(shape(), s.data(), .003f); f.choose({}, 0); const auto& t = f.list(); f32 worst = 0; u32 hit = 0;
  for (usize k = 0; k < t.size(); k += 3) {
    const f32 x0 = f32(t[k] % (W + 1)), z0 = f32(t[k] / (W + 1)), x1 = f32(t[k + 1] % (W + 1)) - x0, z1 = f32(t[k + 1] / (W + 1)) - z0, x2 = f32(t[k + 2] % (W + 1)) - x0, z2 = f32(t[k + 2] / (W + 1)) - z0, all = x1 * z2 - x2 * z1;
    const i32 a = i32(x0 + min(0.f, min(x1, x2))), b = i32(x0 + max(0.f, max(x1, x2))), c = i32(z0 + min(0.f, min(z1, z2))), d = i32(z0 + max(0.f, max(z1, z2)));
    for (i32 j = c; j <= d; j++) for (i32 i = a; i <= b; i++) { const f32 x = f32(i) - x0, z = f32(j) - z0, v = (x * z2 - x2 * z) / all, w = (x1 * z - x * z1) / all; if (v < -1e-4f || w < -1e-4f || v + w > 1.0001f) continue; hit++; worst = max(worst, std::abs(s[t[k]] * (1 - v - w) + s[t[k + 1]] * v + s[t[k + 2]] * w - sand(u32(i), u32(j)))); }
  }
  SEE(hit >= (W + 1) * (D + 1), "%u corners", hit); SEE(worst <= .0031f, "off by %f", worst);
}
TEST(floor_only_what_is_seen) {
  const auto s = shades(); Floor f(shape(), s.data(), .003f), all(shape(), s.data(), .003f); const u32 whole = all.choose({}, 0).triangles;
  // A lens in the middle that turns round. Its sides are two upright planes.
  u32 made = 0, turns = 720;
  for (u32 n = 0; n < turns; n++) {
    const f32 a = f32(n) * 6.2831853f / f32(turns), half = .5f; const auto side = [&](f32 r) { const Vec3 v{cosf(r), 0, sinf(r)}; return Vec4(v.x, v.y, v.z, 0); }; const Vec4 planes[2] = {side(a - half + 1.5707963f), side(a + half - 1.5707963f)};
    const auto c = f.choose({planes, 2}, 3); made += c.fresh; MUST(c.triangles < whole * 3 / 4, "%u of %u", c.triangles, whole);
    // Every square whose middle is before the lens is in it.
    if (n % 90) continue;
    const auto& t = f.list(); std::vector<u8> in(W * D, 0);
    for (usize k = 0; k < t.size(); k += 3) { const f32 x0 = f32(t[k] % (W + 1)), z0 = f32(t[k] / (W + 1)), x1 = f32(t[k + 1] % (W + 1)) - x0, z1 = f32(t[k + 1] / (W + 1)) - z0, x2 = f32(t[k + 2] % (W + 1)) - x0, z2 = f32(t[k + 2] / (W + 1)) - z0, area2 = x1 * z2 - x2 * z1; for (u32 j = 0; j < D; j++) for (u32 i = 0; i < W; i++) { const f32 x = f32(i) + .45f - x0, z = f32(j) + .53f - z0, v = (x * z2 - x2 * z) / area2, w = (x1 * z - x * z1) / area2; if (v >= 0 && w >= 0 && v + w <= 1) in[j * W + i] = 1; } }
    for (u32 j = 0; j < D; j++) for (u32 i = 0; i < W; i++) { const Vec3 m{-34 + (f32(i) + .5f) * .4f, 0, -26 + (f32(j) + .5f) * .4f}; if (dot(planes[0].xyz(), m) > 0 && dot(planes[1].xyz(), m) > 0) MUST(in[j * W + i], "square %u %u is missing at turn %u", i, j, n); }
  }
  SEE(made < turns / 4, "worked out %u times in %u pictures", made, turns); std::printf("  worked out %u times in %u pictures of a full turn\n", made, turns);
}
