#include "core/math.h"
#include "core/test.h"
#include "stream/key.h"
#include "stream/making.h"
#include <vector>
using namespace eq;
using namespace eq::stream;
namespace {
struct Mesh {
  std::vector<f32> points, normals, colours;
  std::vector<u32> corners;
  // A flat piece: `at` its middle, u and v half of its sides, up is where it looks.
  void face(Vec3 at, Vec3 u, Vec3 v, Vec3 n) {
    const u32 first = u32(points.size() / 3);
    for (const Vec3 p : {at - u - v, at + u - v, at + u + v, at - u + v}) {
      for (u32 i = 0; i < 3; i++) points.push_back(p[i]), normals.push_back(n[i]), colours.push_back(.8f);
    }
    for (u32 k : {0u, 1u, 2u, 0u, 2u, 3u}) corners.push_back(first + k);
  }
  Shape shape() const { return {points.data(), u32(points.size() / 3), corners.data(), u32(corners.size())}; }
  Corners pool() { return {points.data(), normals.data(), colours.data(), u32(points.size() / 3), 0}; }
  Part part() const { return {0, corners.data(), u32(corners.size())}; }
};
constexpr f32 same[16] = {1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1};
// A roof ten metres up over the left half of a field.
Mesh roof() {
  Mesh m;
  for (i32 i = 0; i < 12; i++)
    for (i32 k = -5; k < 5; k++) m.face({f32(5 * i - 60), 10, f32(10 * k + 5)}, {2.5f, 0, 0}, {0, 0, 5}, {0, -1, 0});
  m.face({-35, 1, 0}, {2, 0, 0}, {0, 0, 2}, {0, 1, 0});  // a table under it
  m.face({0, 0, 0}, {60, 0, 0}, {0, 0, 60}, {0, 1, 0});
  return m;
}
// The sun right above.
const Sunward noon{{1, 0, 0}, {0, 0, 1}, {0, 1, 0}, 512, 0};
}  // namespace

EQ_TEST(making_sky_is_whole_in_the_open_and_gone_under_a_roof) {
  struct Counting final : Allocator {
    usize out = 0;
    void* alloc(usize n, usize align) override { return out += n, memory::heap(MemTag::Stream).alloc(n, align); }
    void free(void* p, usize n) override { out -= n, memory::heap(MemTag::Stream).free(p, n); }
  } from;
  {
    Sky sky(from, true);
    const f32 places[] = {-35, 0, 0, 40, 0, 0, 1, 0, 0};
    f32 open[3];
    sky.count(places, 3, false, open);
    for (f32 v : open) EXPECT(v == 1);
    const Mesh m = roof();
    sky.add(m.shape(), same);
    sky.count(places, 3, false, open);
    EXPECT(open[0] < .05f && open[1] > .9f && open[2] > .3f && open[2] < .9f);
    // In the stand the low sky towards the ring counts.
    f32 sided[3];
    sky.count(places, 3, true, sided);
    EXPECT(sided[0] >= open[0] && sided[1] == open[1]);
    EXPECT(sky.top()[(170 / 2 - 20) + 170 * 85] > 9.9f && sky.top()[(170 / 2 + 30) + 170 * 85] == 0);
    EXPECT(sky.solid() > 1000);
  }
  EXPECT(from.out == 0);
}
EQ_TEST(making_a_roof_throws_its_shadow_and_the_walls_give_light_back) {
  std::vector<u8> first;
  // Twice, because threads meet differently each time.
  for (u32 round = 0; round < 3; round++) {
    Mesh m = roof();
    const Corners pool = m.pool();
    const Part part = m.part();
    std::vector<u16> depth(512 * 512);
    const Shaded s = shade(noon, {&pool, 1}, {&part, 1}, depth.data());
    EXPECT(s.triangles == 244 && s.vertices == 488 && s.sheltered == 4);  // the corners of the table
    EXPECT(covered(noon, depth.data(), -35, 0, 0) == 1 && covered(noon, depth.data(), 40, 0, 0) == 0 && covered(noon, depth.data(), -35, 11, 0) == 0);
    Bounce b{noon, {0, 1, 0}, {1, .95, .9}, {.5, .45, .4}, 256, 12, 0, 1};
    std::vector<f32> tiles(256 * 256, 0.f);
    std::vector<u8> riding(kRidingBytes), beams(kAirBytes);
    const Bounced w = bounce(b, depth.data(), {&pool, 1}, {&part, 1}, tiles.data(), riding.data());
    EXPECT(w.faces == 244 && w.occupied > 10000 && w.probes > 0);
    // In the open nothing changes for the rider: 160 of 255 is as it was. Under a roof the light from above is less.
    const auto at = [&](u32 x, u32 z, u32 axis) { return riding[4 * (x + kRidingX * (1 + kRidingY * (axis + 6 * z)))]; };
    EXPECT(at(46, 31, 2) >= 150 && at(5, 31, 2) < 120);
    const f64 up[3] = {0, 1, 0};
    const Crown tree{40, 6, 0, 4, 3, 1. / 16, 1. / 9, 1. / 9};
    air(noon, depth.data(), up, {&tree, 1}, beams.data());
    const auto cell = [&](u32 x, u32 y, u32 z) { return &beams[2 * ((usize(z) * kAirY + y) * kAirX + x)]; };
    EXPECT(cell(45, 3, 96)[0] == 0 && cell(45, 3, 96)[1] > 0);               // under the roof
    EXPECT(cell(100, 3, 96)[0] == cell(100, 3, 96)[1]);                      // in the sun
    EXPECT(cell(120, 1, 96)[0] < cell(120, 1, 96)[1] && cell(120, 1, 96)[0] > 0);  // under a tree
    std::vector<u8> all(riding);
    all.insert(all.end(), beams.begin(), beams.end());
    const u8* c = reinterpret_cast<const u8*>(m.colours.data());
    all.insert(all.end(), c, c + 4 * m.colours.size());
    if (round) EXPECT(all == first);
    first = all;
  }
}
EQ_TEST(making_a_fence_is_dark_at_its_feet) {
  Mesh m;
  for (f32 z : {0.f, .06f}) m.face({0, .5f, z}, {1, 0, 0}, {0, .5f, 0}, {0, 0, z > 0 ? -1.f : 1.f});
  std::vector<f32> feet(3 * 1000);
  const u32 n = fenceDepth(m.shape(), m.normals.data(), m.colours.data(), feet.data(), 1000);
  EXPECT(n > 100 && n < 200);
  EXPECT(m.colours[0] < .65f && m.colours[3 * 2] > m.colours[0] && m.colours[3 * 2] < .8f);  // the top looks into the gap, the foot stands on the ground too
  for (u32 i = 0; i < n; i++) EXPECT(feet[3 * i + 1] < .27f && eq::abs(feet[3 * i]) < 1.06f);
  EXPECT(fenceDepth(m.shape(), m.normals.data(), m.colours.data(), feet.data(), 7) == 7);
}
EQ_TEST(making_the_shade_of_a_whole_yard_takes_no_room_for_its_air) {
  // Two boards as above, seventy metres apart: the same answer for each as alone, and a few megabytes.
  Mesh one, two;
  for (f32 z : {0.f, .0625f}) one.face({0, .5f, z}, {1, 0, 0}, {0, .5f, 0}, {0, 0, z > 0 ? -1.f : 1.f});
  for (f32 at : {0.f, 64.f})
    for (f32 z : {0.f, .0625f}) two.face({at, .5f, at + z}, {1, 0, 0}, {0, .5f, 0}, {0, 0, z > 0 ? -1.f : 1.f});
  std::vector<f32> feet(3 * 1000);
  const usize before = memory::used(MemTag::Stream).now;
  const u32 n = fenceDepth(one.shape(), one.normals.data(), one.colours.data(), feet.data(), 1000);
  // The second board lies elsewhere in its cells, so it may stand in a row of them more or less.
  const u32 both = fenceDepth(two.shape(), two.normals.data(), two.colours.data(), feet.data(), 1000);
  EXPECT(n > 0 && both >= 2 * n - n / 4 && both <= 2 * n + n);
  EXPECT(memory::used(MemTag::Stream).now - before < 8u << 20);
  for (usize i = 0; i < one.colours.size(); i++) EXPECT(two.colours[i] == one.colours[i]);
}
EQ_TEST(making_a_post_beside_the_way_is_seen_and_gone_round) {
  std::vector<u32> bits(360 * 480);
  std::vector<f64> line;
  for (i32 i = 0; i < 40; i++)
    for (f64 v : {0., f64(i - 20), 0., 0., 0., 1.5707963267948966}) line.push_back(v);
  // A pillar of eight metres, where the lens would go at six metres and not at three.
  for (i32 a = -2; a <= 2; a++)
    for (i32 b = -2; b <= 2; b++)
      for (f64 side : {-5., 5.}) bits[usize(i32((0 + 60) * 4 + b)) * 360 + i32((side + 45) * 4) + a] = ~0u;
  const f64 ways[] = {6.4, 0, 0, 3.7, 0, 0};
  std::vector<f32> out(80);
  passing({bits.data(), line.data(), ways, 40, 2, 1, 1.25, 44, 59, 59, .45, .9, 1.5, {-.6, 0, .6}}, out.data());
  EXPECT(out[2 * 19] > .5f && out[2 * 19 + 1] < out[2 * 19]);
  EXPECT(out[0] == 0 && out[1] == 0);
}
