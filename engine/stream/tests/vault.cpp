#include "core/math.h"
#include "core/random.h"
#include "core/test.h"
#include "stream/vault.h"
#include <string>
#include <vector>
namespace eq {
using namespace stream;
namespace {
std::string answerFor(u32 i) {
  std::string s;
  for (u32 k = 0; k < 20 + i % 50; k++) s += "answer " + std::to_string(i * k) + ", ";
  return s;
}
Key question(u32 i) { return keyOf(&i, sizeof i); }
std::vector<u8> filled(u32 count, bool backwards) {
  VaultMaker m;
  for (u32 i = 0; i < count; i++) {
    const u32 k = backwards ? count - 1 - i : i;
    const std::string s = answerFor(k);
    EXPECT(m.add(question(k), s.data(), s.size()));
  }
  usize size = 0;
  const u8* p = m.finish(size);
  EXPECT(p != nullptr);
  return {p, p + size};
}
}  // namespace

EQ_TEST(key_is_the_known_one) {
  // The published reference of MurmurHash3 x64 128 for these words.
  const Key k = keyOf("The quick brown fox jumps over the lazy dog", 43);
  EXPECT(k.a == 0xe34bbc7bbc071b6cull && k.b == 0x7a433ca9c49a9347ull);
}
EQ_TEST(key_does_not_see_the_seams) {
  Random r(3);
  std::vector<u8> all(333);
  for (u8& b : all) b = u8(r.below(256));
  const Key whole = keyOf(all.data(), all.size());
  for (u32 round = 0; round < 500; round++) {
    Keyer k;
    for (usize at = 0; at < all.size();) {
      const usize n = min<usize>(r.below(40), all.size() - at);
      k.add(all.data() + at, n);
      at += n;
    }
    EXPECT(k.key() == whole);
  }
}
EQ_TEST(key_fields_have_seams) {
  Keyer x, y;
  x.text("ab"), x.text("c");
  y.text("a"), y.text("bc");
  EXPECT(!(x.key() == y.key()));
}
EQ_TEST(vault_answers_all_and_only_what_it_knows) {
  const std::vector<u8> file = filled(700, false);
  Vault v;
  EXPECT(v.open(file.data(), file.size()));
  EXPECT(v.count() == 700);
  for (u32 i = 0; i < 700; i++) {
    const VaultRow* row = v.find(question(i));
    if (!row) {
      EXPECT_NEVER("a known question has no answer");
      continue;
    }
    std::string back(row->whole, ' ');
    EXPECT(v.read(*row, back.data()) && back == answerFor(i));
  }
  for (u32 i = 700; i < 3000; i++) EXPECT(v.find(question(i)) == nullptr);
}
EQ_TEST(vault_is_the_same_file_in_any_order) {
  const std::vector<u8> one = filled(90, false), two = filled(90, true);
  EXPECT(one == two);
  SAME_BITS("vault.file", keyOf(one.data(), one.size()).a);
}
EQ_TEST(vault_first_answer_stays) {
  VaultMaker m;
  m.add(question(1), "first", 5), m.add(question(1), "later", 5);
  EXPECT(m.count() == 1);
  usize size = 0;
  Vault v;
  const u8* p = m.finish(size);
  EXPECT(v.open(p, size));
  char back[5];
  EXPECT(v.read(*v.find(question(1)), back) && !std::memcmp(back, "first", 5));
}
EQ_TEST(vault_empty_and_empty_answers) {
  VaultMaker m;
  usize size = 0;
  Vault v;
  const u8* p = m.finish(size);
  EXPECT(v.open(p, size) && v.count() == 0 && !v.find(question(0)));
  m.add(question(4), nullptr, 0);
  p = m.finish(size);
  char none;
  EXPECT(v.open(p, size) && v.find(question(4)) && v.read(*v.find(question(4)), &none));
}
EQ_TEST(vault_refuses_what_is_cut_off_or_changed) {
  const std::vector<u8> file = filled(40, false);
  Vault v;
  for (usize n = 0; n < file.size(); n += 13) EXPECT(!v.open(file.data(), n));
  EXPECT(!v.open(nullptr, 100));
  std::vector<u8> bad = file;
  bad[bad.size() - 20] ^= 1;  // in the table
  EXPECT(!v.open(bad.data(), bad.size()));
  // In a block: the vault opens, and that one answer is not there.
  bad = file;
  EXPECT(v.open(bad.data(), bad.size()));
  const VaultRow& row = v.row(7);
  bad[usize(row.at) + row.packed / 2] ^= 0x55;
  std::string back(row.whole, ' ');
  EXPECT(!v.read(row, back.data()));
}
EQ_TEST(numbers_come_back_from_their_planes) {
  Random r(11);
  VaultMaker m;
  std::vector<std::vector<u8>> all;
  for (u32 n = 0; n < 41; n++) {
    std::vector<u8> one(n);
    for (u8& b : one) b = u8(r.next());
    all.push_back(one);
  }
  std::vector<f32> wave(20000);
  for (u32 i = 0; i < wave.size(); i++) wave[i] = sin(f32(i) * .01f);
  const u8* w = reinterpret_cast<const u8*>(wave.data());
  all.emplace_back(w, w + 80000);
  for (u32 i = 0; i < all.size(); i++) EXPECT(m.add(question(i), all[i].data(), all[i].size(), Form::Numbers));
  usize size = 0;
  const u8* p = m.finish(size);
  Vault v;
  EXPECT(v.open(p, size));
  for (u32 i = 0; i < all.size(); i++) {
    const VaultRow* row = v.find(question(i));
    std::vector<u8> back(all[i].size() + 1, 0xAA);
    EXPECT(row && row->whole == all[i].size() && v.read(*row, back.data()) && back.back() == 0xAA);
    back.pop_back();
    EXPECT(back == all[i]);
  }
  EXPECT(v.find(question(41))->packed < 72000);
  for (u32 stride : {1u, 2u, 3u, 7u}) {
    std::vector<u8> planes(40), back(40);
    lay(all[40].data(), 40, stride, planes.data());
    unlay(planes.data(), 40, stride, back.data());
    EXPECT(back == all[40]);
  }
}
}  // namespace eq
