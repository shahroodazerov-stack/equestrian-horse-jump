#include "render/bounced.h"
#include "test.h"
#include <chrono>
#include <cmath>
using namespace eq; using namespace eq::render;
namespace {
constexpr f32 pi = 3.14159265f;
struct Room { // boards with two sides each
  std::vector<f32> corners; std::vector<Surface> of;
  void board(Vec3 a, Vec3 u, Vec3 v, Surface s) {
    for (const Vec3& p : {a, a + u, a + v, a + v, a + u, a + u + v}) for (int k = 0; k < 3; k++) corners.push_back(p[k]);
    of.push_back(s); of.push_back(s);
  }
  // Seen from inside.
  void box(Vec3 lo, Vec3 hi, Surface s) {
    const Vec3 d = hi - lo; const Vec3 x{d.x, 0, 0}, y{0, d.y, 0}, z{0, 0, d.z};
    board(lo, z, x, s); board(lo + y, x, z, s); board(lo, x, y, s); board(lo + z, y, x, s); board(lo, y, z, s); board(lo + x, z, y, s);
  }
  Bounced light(const Around& a) const { Rays r; r.build(corners.data(), u32(of.size())); Bounced b; b.build(r, {of.data(), u32(of.size())}, a); return b; }
};
Around around(Vec3 lo, f32 step, u32 nx, u32 ny, u32 nz, f32 high) { Around a; a.lo = lo; a.step = step; a.nx = nx; a.ny = ny; a.nz = nz; a.high = high; a.ring = {8, 8}; return a; }
std::vector<f32> even(f32 v) { return std::vector<f32>(48 * 24 * 3, v); }
}
TEST(bounced_light_of_an_open_field) {
  const auto sky = even(1); Around a = around({-12, .3f, -12}, 2.4f, 11, 6, 11, 12); a.sky = sky.data(); a.ground = a.beyond = {0, 0, 0};
  const Bounced b = Room{}.light(a);
  // Level ground under an even sky of one gets pi, a wall half of it, and what looks down nothing.
  EXPECT_NEAR(b.light({0, 2, 0}, {0, 1, 0}).x, pi, .05f); EXPECT_NEAR(b.light({3, 2, 1}, {1, 0, 0}).x, pi / 2, .05f); EXPECT_NEAR(b.light({3, 2, 1}, {0, -1, 0}).x, 0, .05f);
  // Where all is even nobody has to look twice: a quarter of the points, and the two rounds before.
  SEE(b.report().traced < b.report().points / 2 + 200);
  // Ground that gives back half of it, for ever: a wall gets .5 (1 + .5) pi.
  a.ground = a.beyond = {.5f, .5f, .5f}; EXPECT_NEAR(Room{}.light(a).light({0, 1, 0}, {1, 0, 0}).x, .75f * pi, .06f);
}
TEST(bounced_light_in_a_closed_white_room) {
  // Walls that glow with one and give back half: 1 + 1/2 + 1/4 + ... = 2. Four rounds of it come to 1.875.
  Room r; r.box({-9, .05f, -9}, {9, 7, 9}, {{.5f, .5f, .5f}, 2});
  Around a = around({-7.2f, .5f, -7.2f}, 2.4f, 7, 5, 7, 6); a.bounces = 4;
  const Bounced b = r.light(a);
  const f32 up = b.light({0, 5.5f, 0}, {0, 1, 0}).x / pi, side = b.light({0, 3, 0}, {1, 0, 0}).x / pi;
  std::printf("  a closed room that glows: up %.3f, to the side %.3f, of 1.875\n", up, side);
  EXPECT_NEAR(up, 1.875f, .04f); EXPECT_NEAR(side, 1.875f, .04f);
}
TEST(bounced_light_under_a_roof_and_beside_a_red_wall) {
  const auto sky = even(1); Room r;
  r.board({10, 4, -14}, {0, 0, 28}, {10, 0, 0}, {{.3f, .3f, .3f}});  // a deep roof on the right ...
  r.board({20, 0, -14}, {0, 0, 28}, {0, 4, 0}, {{.3f, .3f, .3f}});  // ... with a wall at its back
  r.board({-10, 0, -14}, {0, 0, 28}, {0, 8, 0}, {{.8f, .05f, .05f}}); // and a red wall on the left
  Around a = around({-20.4f, .3f, -13.2f}, 2.4f, 18, 7, 12, 14); a.sky = sky.data(); a.ground = {.5f, .45f, .4f};
  const Beam sun{normalize({-.5f, .8f, 0}), {6, 6, 6}}; a.beams = {&sun, 1};
  const Bounced b = r.light(a);
  const Vec3 open = b.light({0, 1, 0}, {0, 1, 0}), deep = b.light({18.5f, 1, 0}, {0, 1, 0}), under = b.light({12, 3, 0}, {0, -1, 0});
  std::printf("  under the roof at its back %.3f of the open, its underside in front %.3f\n", luminance(deep) / luminance(open), luminance(under) / luminance(open));
  SEE(luminance(deep) < .26f * luminance(open)); SEE(luminance(deep) > .01f * luminance(open));
  // The sun lies on the sand before the roof, and its underside has more light than the ground at the back.
  SEE(luminance(under) > luminance(deep));
  const Vec3 red = b.light({-9, 2, 0}, {1, 0, 0}), away = b.light({5, 2, 0}, {-1, 0, 0}), beside = b.light({-9, 1, 0}, {0, 1, 0});
  SEE(red.x > 0 && beside.x / beside.y > 1.08f * open.x / open.y); SEE(away.x / away.y > 1);
  // Packed: near the middle of the ring the share is one.
  std::vector<u16> rows(usize(b.report().points) * 12); b.pack(rows.data());
  auto flat = [](u16 h) { const u32 e = h >> 10 & 31; return (h & 0x8000 ? -1 : 1) * (e ? (1 + f32(h & 1023) / 1024) * std::ldexp(1.f, i32(e) - 15) : 0.f); };
  const u32 at = (1 * 12 + 6) * 18 + 9; EXPECT_NEAR(flat(rows[4 * at]), 1, .25f); SEE(rows[4 * (2 * b.report().points + at) + 3] == 0x3c00);
  SEE(b.report().darkest < .5f && b.report().brightest >= 1);
}
TEST(bounced_light_of_a_hall_in_time) {
  const auto sky = even(1); Room r; const Surface grey{{.4f, .4f, .4f}};
  // Two stands of forty steps, a gallery and a roof on forty girders.
  for (int side : {-1, 1}) for (int i = 0; i < 40; i++) for (int k = 0; k < 30; k++) { const f32 x = f32(side) * (24 + f32(i) * .8f); r.board({x, f32(i) * .4f, f32(k) * 4 - 60}, {0, 0, 4}, {f32(side) * .8f, 0, 0}, grey); r.board({x, f32(i) * .4f, f32(k) * 4 - 60}, {0, 0, 4}, {0, .4f, 0}, grey); }
  for (int i = 0; i < 40; i++) r.board({-60, 22, f32(i) * 3 - 60}, {120, 0, 0}, {0, 0, 1}, grey);
  Around a = around({-85, .4f, -104}, 2.4f, 72, 12, 88, 24); a.sky = sky.data();
  const Beam sun{normalize({.3f, .8f, .2f}), {5, 5, 5}}; a.beams = {&sun, 1};
  const auto from = std::chrono::steady_clock::now(); const Bounced b = r.light(a);
  std::printf("  %u points, %u of them looked from, %u in walls, %.0f ms. From %.2f to %.2f of the ring\n", b.report().points, b.report().traced, b.report().hidden, std::chrono::duration<f64, std::milli>(std::chrono::steady_clock::now() - from).count(), b.report().darkest, b.report().brightest);
  SEE(b.report().darkest < .7f && b.report().hidden < b.report().points / 4);
}
