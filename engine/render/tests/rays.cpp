#include "render/rays.h"
#include "shapes.h"
#include "test.h"
#include <chrono>
using namespace eq; using namespace eq::render;
namespace {
std::vector<f32> soup(const Shape& s) { std::vector<f32> o; for (u32 i : s.indices) for (u32 k = 0; k < 3; k++) o.push_back(s.positions[3 * i + k]); return o; }
}
TEST(rays_hit_a_ball_where_it_is) {
  const auto s = soup(ball(40)); Rays r; r.build(s.data(), u32(s.size() / 9));
  SEE(r.triangles() == s.size() / 9);
  u32 wrong = 0;
  for (u32 i = 0; i < 4000; i++) {
    const f32 a = f32(i) * 2.39996f, h = 2 * (f32(i) + .5f) / 4000 - 1, w = eq::sqrt(1 - h * h); const Vec3 from = Vec3{w * eq::cos(a), h, w * eq::sin(a)} * 3.f;
    const f32 d = r.reach(from, normalize(-from), 100);
    if (eq::abs(d - 2) > .002f) wrong++;
    if (!r.blocked(from, -from) || r.blocked(from, from * 1.5f)) wrong++;
    // Past it, at one and a tenth of its size.
    const Vec3 side = normalize(cross(from, Vec3{.3f, .5f, .8f})) * 1.1f;
    if (r.blocked(side - from * 3.f, side + from * 3.f)) wrong++;
  }
  SEE(wrong == 0);
  SEE(r.inside({.2f, .3f, -.1f})); SEE(!r.inside({1.2f, .3f, -.1f})); SEE(!r.inside({0, -3, 0}));
}
TEST(rays_say_the_same_as_asking_each_triangle) {
  // A thousand and more loose boards of every size.
  std::vector<f32> s; u32 seed = 7; auto next = [&] { seed = seed * 1664525u + 1013904223u; return f32(seed >> 8) / f32(1 << 24); };
  for (u32 t = 0; t < 1500; t++) { const Vec3 at{next() * 40 - 20, next() * 12, next() * 60 - 30}; const f32 k = t % 50 ? .6f : 9.f; for (u32 c = 0; c < 3; c++) for (f32 v : {at.x + k * (next() - .5f), at.y + k * (next() - .5f), at.z + k * (next() - .5f)}) s.push_back(v); }
  Rays r; r.build(s.data(), 1500);
  std::vector<Rays> each(1500); for (u32 t = 0; t < 1500; t++) each[t].build(s.data() + 9 * t, 1);
  u32 hits = 0, wrong = 0;
  for (u32 i = 0; i < 600; i++) {
    const Vec3 a{next() * 50 - 25, next() * 14, next() * 70 - 35}, b{next() * 50 - 25, next() * 14, next() * 70 - 35}; const Vec3 d = normalize(b - a);
    bool any = false; f32 near = 200; for (const Rays& e : each) any = any || e.blocked(a, b), near = min(near, e.reach(a, d, 200));
    hits += any; if (any != r.blocked(a, b) || eq::abs(near - r.reach(a, d, 200)) > 1e-3f) wrong++;
  }
  SEE(wrong == 0 && hits > 100 && hits < 500);
}
TEST(rays_through_nothing_and_through_much) {
  Rays none; none.build(nullptr, 0); SEE(!none.blocked({0, 0, 0}, {1, 1, 1})); SEE(none.reach({0, 0, 0}, {0, 1, 0}, 5) == 5);
  const f32 flat[9] = {}; none.build(flat, 1); SEE(!none.blocked({-1, 0, 0}, {1, 0, 0}));
  // The same board a hundred times over in one place still ends.
  std::vector<f32> same; for (u32 i = 0; i < 100; i++) same.insert(same.end(), {0, 0, 0, 1, 0, 0, 0, 1, 0}); none.build(same.data(), 100); SEE(none.blocked({.2f, .2f, -1}, {.2f, .2f, 1}));
  Shape s; const Shape b = ball(24); for (u32 i = 0; i < 60; i++) s.add(b, .8f, {f32(i % 8) * 4 - 14, f32(i / 32) * 5, f32(i / 8 % 4) * 6});
  const auto t = soup(s); auto from = std::chrono::steady_clock::now(); Rays r; r.build(t.data(), u32(t.size() / 9));
  const auto built = std::chrono::steady_clock::now(); u32 hit = 0; constexpr u32 rays = 200000;
  for (u32 i = 0; i < rays; i++) hit += r.blocked({f32(i % 401) * .08f - 16, 12, f32(i % 97) * .2f}, {f32(i % 211) * .15f - 15, -2, f32(i % 53) * .35f});
  const f64 a = std::chrono::duration<f64, std::milli>(built - from).count(), c = std::chrono::duration<f64, std::milli>(std::chrono::steady_clock::now() - built).count();
  std::printf("  %u triangles sorted in %.0f ms, %.2f thousandths of a millisecond a ray, %.0f%% blocked\n", r.triangles(), a, c * 1000 / rays, 100. * hit / rays);
  SEE(hit > rays / 50 && hit < rays);
}
