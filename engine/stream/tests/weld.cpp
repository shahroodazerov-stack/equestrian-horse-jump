#include "core/random.h"
#include "core/test.h"
#include "stream/weld.h"
#include <cstring>
#include <vector>
namespace eq {
using namespace stream;
namespace {
struct Loose {
  std::vector<f32> place, more;
  u32 count() const { return u32(place.size() / 3); }
};
struct Welded {
  std::vector<u32> corners;
  u32 left;
};
Welded welded(Loose& s) {
  Lane lanes[2] = {{reinterpret_cast<u8*>(s.place.data()), 12}, {reinterpret_cast<u8*>(s.more.data()), 8}};
  Welded w{std::vector<u32>(s.count()), 0};
  std::vector<u32> room(2 * usize(weldCells(s.count())));
  w.left = weld({lanes, 2}, s.count(), w.corners.data(), room.data());
  return w;
}
}  // namespace
EQ_TEST(weld_every_corner_finds_what_it_was) {
  Random r(5);
  for (const u32 kinds : {1u, 7u, 900u, 100000u}) {
    Loose s;
    for (u32 i = 0; i < 6000; i++) {
      const f32 k = f32(r.below(kinds));
      for (u32 j = 0; j < 3; j++) s.place.push_back(k * f32(j + 1) * .37f);
      for (u32 j = 0; j < 2; j++) s.more.push_back(k - f32(j));
    }
    const Loose before = s;
    const Welded w = welded(s);
    EQ_CHECK(w.left <= kinds && w.left > 0);
    u32 next = 0;
    for (u32 i = 0; i < 6000; i++) {
      const u32 c = w.corners[i];
      // They come in the order in which they were first said.
      EQ_CHECK(c <= next);
      if (c == next) next++;
      EQ_CHECK(std::memcmp(&s.place[3 * c], &before.place[3 * i], 12) == 0 && std::memcmp(&s.more[2 * c], &before.more[2 * i], 8) == 0);
    }
    EQ_CHECK(next == w.left);
  }
}
EQ_TEST(weld_one_bit_keeps_two_points_apart) {
  Loose s{{1, 2, 3, 1, 2, 3, 1, 2, 3, 0, 2, 3, -0.f, 2, 3}, {4, 5, 4, 5, 4, 5.0000005f, 4, 5, 4, 5}};
  const Welded w = welded(s);
  EQ_CHECK(w.left == 4);
  EQ_CHECK(w.corners[0] == 0 && w.corners[1] == 0 && w.corners[2] == 1 && w.corners[3] == 2 && w.corners[4] == 3);
}
EQ_TEST(weld_nothing_is_nothing) {
  Loose s;
  EQ_CHECK(welded(s).left == 0);
}
}  // namespace eq
