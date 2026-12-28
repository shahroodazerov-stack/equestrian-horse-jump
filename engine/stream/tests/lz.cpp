#include "core/random.h"
#include "core/test.h"
#include "stream/key.h"
#include "stream/lz.h"
#include <string>
#include <vector>
namespace eq {
using namespace stream;
namespace {
using Bytes = std::vector<u8>;
Bytes packed(const Bytes& from, u32 effort = 96) {
  Bytes out(lzRoom(from.size()));
  out.resize(lz(from.data(), from.size(), out.data(), effort));
  return out;
}
bool comesBack(const Bytes& from, u32 effort = 96) {
  const Bytes small = packed(from, effort);
  Bytes back(from.size() + 1, 0xAA);
  return !small.empty() && small.size() <= lzRoom(from.size()) && unlz(small.data(), small.size(), back.data(), from.size()) &&
         (from.empty() || std::memcmp(back.data(), from.data(), from.size()) == 0) && back[from.size()] == 0xAA;
}
// Words out of a small book, so that there is something to find near and far.
Bytes prose(u32 size, u64 seed) {
  Random r(seed);
  std::vector<std::string> book;
  for (u32 i = 0; i < 300; i++) {
    std::string w;
    for (u32 k = 2 + r.below(9); k--;) w += char('a' + r.below(26));
    book.push_back(w + ' ');
  }
  Bytes out;
  while (out.size() < size) {
    const std::string& w = book[r.below(300)];
    out.insert(out.end(), w.begin(), w.end());
  }
  out.resize(size);
  return out;
}
}  // namespace

EQ_TEST(lz_every_small_size_comes_back) {
  for (u32 n = 0; n < 400; n++) {
    Bytes same(n, 7), row(n), text = prose(n, n);
    for (u32 i = 0; i < n; i++) row[i] = u8(i * 31);
    EXPECT(comesBack(same));
    EXPECT(comesBack(row));
    EXPECT(comesBack(text));
  }
}
EQ_TEST(lz_noise_comes_back_and_grows_no_more_than_said) {
  Random r(5);
  for (const u32 n : {1u, 254u, 255u, 256u, 270u, 65536u, 300000u}) {
    Bytes noise(n);
    for (u8& b : noise) b = u8(r.below(256));
    EXPECT(comesBack(noise));
  }
}
EQ_TEST(lz_finds_a_copy_beyond_the_near_window) {
  Bytes part = prose(20000, 3), all = part;
  Random r(9);
  for (u32 i = 0; i < 200000; i++) all.push_back(u8(r.below(256)));
  all.insert(all.end(), part.begin(), part.end());
  EXPECT(comesBack(all));
  EXPECT(packed(all).size() < 200000 + packed(part).size() + 4000);
}
EQ_TEST(lz_rows_of_all_lengths) {
  // A copy that reads what it writes, for each distance under 40.
  for (u32 step = 1; step < 40; step++) {
    Bytes b(5000);
    for (u32 i = 0; i < b.size(); i++) b[i] = u8(i < step ? i * 77 + 3 : b[i - step]);
    EXPECT(comesBack(b));
    EXPECT(packed(b).size() < 100);
  }
}
EQ_TEST(lz_more_effort_is_never_worse_by_much) {
  const Bytes text = prose(200000, 4);
  EXPECT(packed(text, 96).size() <= packed(text, 8).size());
  EXPECT(packed(text).size() < text.size() * 45 / 100);
}
EQ_TEST(lz_same_bytes_on_every_machine) {
  const Bytes text = prose(120000, 11), small = packed(text);
  SAME_BITS("lz.prose", keyOf(small.data(), small.size()).a);
}
// Whatever is in a block, nothing outside of the two buffers is touched. The address build watches.
EQ_TEST(unlz_survives_damage) {
  Random r(77);
  const Bytes text = prose(6000, 2), good = packed(text);
  u32 refused = 0;
  for (u32 round = 0; round < 4000; round++) {
    Bytes bad = good;
    for (u32 k = 1 + r.below(6); k--;) bad[r.below(u32(bad.size()))] = u8(r.below(256));
    if (round % 3 == 0) bad.resize(r.below(u32(bad.size())));
    bad.shrink_to_fit();
    Bytes back(text.size());
    if (!unlz(bad.data(), bad.size(), back.data(), back.size())) refused++;
  }
  EXPECT(refused > 1000);
}
EQ_TEST(unlz_wants_exactly_the_size) {
  const Bytes text = prose(3000, 8), small = packed(text);
  Bytes back(4000);
  EXPECT(!unlz(small.data(), small.size(), back.data(), 2999));
  EXPECT(!unlz(small.data(), small.size(), back.data(), 3001));
}
}  // namespace eq
