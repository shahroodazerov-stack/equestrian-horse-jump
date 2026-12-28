#include "core/hash.h"
#include "core/random.h"
#include "core/test.h"
#include "stream/pictures.h"
#include <cmath>
#include <vector>
using namespace eq;
using namespace eq::stream;
namespace {
using Picture = std::vector<u8>;
Picture back(const Picture& blocks, u32 wide, u32 high) {
  Picture p(usize(wide) * high * 4);
  usize at = 0;
  for (u32 y = 0; y < high; y += 4)
    for (u32 x = 0; x < wide; x += 4, at += 16) {
      u8 px[64];
      EXPECT(unsqueeze(blocks.data() + at, px));
      for (u32 j = 0; j < 4 && y + j < high; j++)
        for (u32 i = 0; i < 4 && x + i < wide; i++) std::memcpy(&p[(usize(y + j) * wide + x + i) * 4], px + (j * 4 + i) * 4, 4);
    }
  return p;
}
f64 decibels(f64 squares, f64 many) { return 10 * std::log10(65025 * many / (squares + 1e-9)); }
// What it says is off is what is off.
f64 honest(const Picture& p, u32 wide, u32 high, Loss* out = nullptr) {
  Picture small(blocksBytes(wide, high));
  Loss l;
  squeeze(p.data(), wide, high, small.data(), l);
  const Picture q = back(small, wide, high);
  f64 colour = 0, cover = 0;
  for (usize i = 0; i < p.size(); i++) {
    const f64 d = p[i] - q[i], seen = p[i | 3] / 255.;
    if ((i & 3) == 3) cover += d * d;
    else colour += d * d * seen * seen;
  }
  EXPECT(std::abs(l.colour - colour) <= 1e-3 * colour + 1 && std::abs(l.cover - cover) <= 1e-3 * cover + 1);
  EXPECT(l.points == u64(wide) * high && l.blocks == blocksBytes(wide, high) / 16);
  if (out) *out = l;
  return decibels(colour, 3. * wide * high);
}
u8 byte(f64 v) { return u8(v < 0 ? 0 : v > 255 ? 255 : v + .5); }
}  // namespace

EQ_TEST(pictures_of_one_colour_stay_exact) {
  Random r(1);
  for (u32 k = 0; k < 300; k++) {
    Picture p(64);
    for (u32 c = 0; c < 4; c++) {
      const u8 v = k < 256 && c < 3 ? u8(k) : u8(r.below(256));
      for (u32 i = 0; i < 16; i++) p[i * 4 + c] = v;
    }
    Picture b(16);
    Loss l;
    squeeze(p.data(), 4, 4, b.data(), l);
    EXPECT(back(b, 4, 4) == p && l.colour == 0 && l.cover == 0);
  }
}
EQ_TEST(pictures_that_run_softly_lose_nothing_one_sees) {
  constexpr u32 n = 128;
  Picture p(n * n * 4);
  for (u32 y = 0; y < n; y++)
    for (u32 x = 0; x < n; x++) {
      u8* q = &p[(y * n + x) * 4];
      q[0] = byte(40 + x * .9 + 9 * std::sin(y * .1)), q[1] = byte(90 + y * .7), q[2] = byte(200 - x * .5 - y * .3), q[3] = byte(255 - x * .8);
    }
  EXPECT(honest(p, n, n) > 46);
}
EQ_TEST(pictures_of_two_colours_with_a_hard_edge_stay_sharp) {
  // Every way to share a block: dark letters on a board, with a trace of paint in both.
  constexpr u32 n = 256;
  Random r(5);
  Picture p(n * n * 4);
  for (u32 y = 0; y < n; y++)
    for (u32 x = 0; x < n; x++) {
      const bool ink = std::hypot(f64(x % 37) - 18, f64(y % 41) - 20) < 13 && x % 5 > 1;
      const i32 g = i32(r.below(5));
      u8* q = &p[(y * n + x) * 4];
      q[0] = u8((ink ? 24 : 226) + g), q[1] = u8((ink ? 40 : 214) + g), q[2] = u8((ink ? 92 : 190) + g), q[3] = 255;
    }
  Loss l;
  EXPECT(honest(p, n, n, &l) > 42);
  EXPECT(l.rough == 0);
}
EQ_TEST(pictures_with_holes_keep_their_cover) {
  constexpr u32 n = 128;
  Random r(9);
  Picture p(n * n * 4);
  for (u32 y = 0; y < n; y++)
    for (u32 x = 0; x < n; x++) {
      u8* q = &p[(y * n + x) * 4];
      const f64 in = 20 - std::hypot(f64(x % 48) - 24, f64(y % 48) - 24);
      q[0] = u8(60 + r.below(6)), q[1] = u8(100 + r.below(6)), q[2] = u8(40 + r.below(6)), q[3] = byte(in * 255);
    }
  Loss l;
  honest(p, n, n, &l);
  EXPECT(decibels(l.cover, n * n) > 45 && decibels(l.colour, 3 * n * n) > 38);
}
EQ_TEST(pictures_of_letters_on_glass_keep_their_edges) {
  // Black where nothing is painted, as a canvas has it. The holes take the colour of the letters, so all steps are left for the edge.
  constexpr u32 n = 256;
  Picture p(n * n * 4), b(blocksBytes(n, n));
  for (u32 y = 0; y < n; y++)
    for (u32 x = 0; x < n; x++) {
      u8* q = &p[(y * n + x) * 4];
      const f64 in = 9.3 - std::hypot(f64(x % 32) - 15.7, f64(y % 32) - 15.2);
      q[3] = byte(in * 255);
      if (q[3]) q[0] = 220, q[1] = u8(40 + y / 2), q[2] = 30;
    }
  Loss plain, l;
  squeeze(p.data(), n, n, b.data(), plain, true);
  squeeze(p.data(), n, n, b.data(), l, true, true);
  EXPECT(decibels(l.cover, n * n) > 46 && decibels(l.colour, 3 * n * n) > 55 && l.cover < .5 * plain.cover);
}
EQ_TEST(pictures_say_when_they_do_not_fit) {
  // Three channels that know nothing of each other.
  constexpr u32 n = 64;
  Random r(3);
  Picture p(n * n * 4);
  for (u8& v : p) v = u8(r.below(256));
  Loss l;
  EXPECT(honest(p, n, n, &l) < 30);
  EXPECT(l.rough > l.blocks / 2);
}
EQ_TEST(pictures_in_bands_are_the_same_as_whole) {
  constexpr u32 w = 60, h = 128;
  Random r(11);
  Picture p(w * h * 4);
  for (usize i = 0; i < p.size(); i++) p[i] = byte(120 + 60 * std::sin(f64(i) * .003) + r.below(12));
  for (bool light : {false, true}) {
    Picture one(w * h), all(w * h);
    halve(p.data(), w, h, light, all.data());
    for (u32 y = 0; y < h; y += 32) halve(p.data() + y * w * 4, w, 32, light, one.data() + y / 2 * (w / 2) * 4);
    EXPECT(one == all);
  }
  Picture one(blocksBytes(w, h)), all(one.size());
  Loss a, b;
  squeeze(p.data(), w, h, all.data(), a);
  for (u32 y = 0; y < h; y += 32) squeeze(p.data() + y * w * 4, w, 32, one.data() + blocksBytes(w, y), b);
  EXPECT(one == all && a.colour == b.colour && a.points == b.points);
  SAME_BITS("pictures", hash64(all.data(), all.size()));
}
EQ_TEST(pictures_get_smaller_by_their_light) {
  // Half black, half white: as light the grey between them is 188, as numbers 128.
  const u8 p[16] = {0, 0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0};
  u8 q[4];
  halve(p, 2, 2, true, q);
  EXPECT(q[0] == 188 && q[2] == 188 && q[3] == 128);
  halve(p, 2, 2, false, q);
  EXPECT(q[0] == 128 && q[3] == 128);
  // Red beside a hole stays red. Its cover is what gets less.
  const u8 edge[16] = {200, 40, 30, 255, 0, 0, 0, 0, 200, 40, 30, 255, 0, 0, 0, 0};
  for (bool light : {false, true}) {
    halve(edge, 2, 2, light, q, true);
    EXPECT(q[0] == 200 && q[1] == 40 && q[2] == 30 && q[3] == 128);
  }
  // One colour stays that colour, all the way down, whatever the size.
  for (u32 v = 0; v < 256; v++) {
    Picture a(7 * 5 * 4, u8(v)), b(3 * 2 * 4);
    halve(a.data(), 7, 5, true, b.data());
    for (u8 x : b) EXPECT(x == v);
  }
  // Odd ones to the last point.
  Picture a(5 * 1 * 4, 9), b(2 * 4);
  halve(a.data(), 5, 1, false, b.data());
  EXPECT(b[0] == 9 && b[7] == 9);
}
EQ_TEST(pictures_turn_over) {
  Picture p(300 * 3 * 4);
  for (usize i = 0; i < p.size(); i++) p[i] = u8(i / 1200);
  turnOver(p.data(), 300, 3);
  EXPECT(p[0] == 2 && p[1200] == 1 && p[2400] == 0 && p[3599] == 0);
  // Blocks of sizes that are no whole blocks: the last points are said again.
  Picture q(5 * 3 * 4, 77);
  EXPECT(honest(q, 5, 3) > 90);
}
