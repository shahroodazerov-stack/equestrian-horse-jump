// WHAT A THING IS CALLED IS WHAT IS IN IT. A key is 128 bits of its bytes. Two shaders, two
// pictures or two finished pieces of work with the same key are the same, so a store never holds
// anything twice and never hands out something that has gone stale.
//
// The mixing is MurmurHash3 x64 128 (Austin Appleby, public domain), fed in parts. It is not meant
// to keep out somebody who wants two texts with one key, only chance: with a million things in a
// store that is one in 10^26.
#pragma once
#include "stream/bytes.h"
namespace eq::stream {
struct Key {
  u64 a = 0, b = 0;
  friend bool operator==(const Key& x, const Key& y) { return x.a == y.a && x.b == y.b; }
  friend bool operator<(const Key& x, const Key& y) { return x.a != y.a ? x.a < y.a : x.b < y.b; }
};
class Keyer {
 public:
  explicit Keyer(u64 seed = 0) : h1(seed), h2(seed) {}
  // Parts are joined without a seam: add("ab") is add("a"), add("b"). Where a seam matters, use field().
  void add(const void* data, usize size) {
    const u8* p = static_cast<const u8*>(data);
    total += size;
    if (held) {
      while (held < 16 && size) {
        rest[held++] = *p++;
        size--;
      }
      if (held < 16) return;
      block(rest);
      held = 0;
    }
    for (; size >= 16; p += 16, size -= 16) block(p);
    if (size) std::memcpy(rest, p, size);
    held = static_cast<u32>(size);
  }
  template <class T>
  void value(T v) {
    add(&v, sizeof v);
  }
  // With its length before it, so that ("ab","c") and ("a","bc") differ.
  void field(const void* data, usize size) {
    value<u64>(size);
    add(data, size);
  }
  void text(const char* s) { field(s, s ? std::strlen(s) : 0); }
  Key key() const {
    u64 x = h1, y = h2, k1 = 0, k2 = 0;
    for (u32 i = held; i > 8; i--) k2 ^= u64(rest[i - 1]) << (8 * (i - 9));
    for (u32 i = held < 8 ? held : 8; i > 0; i--) k1 ^= u64(rest[i - 1]) << (8 * (i - 1));
    if (held > 8) {
      k2 *= c2;
      k2 = turn(k2, 33);
      k2 *= c1;
      y ^= k2;
    }
    if (held) {
      k1 *= c1;
      k1 = turn(k1, 31);
      k1 *= c2;
      x ^= k1;
    }
    x ^= total;
    y ^= total;
    x += y;
    y += x;
    x = end(x);
    y = end(y);
    x += y;
    y += x;
    return {x, y};
  }

 private:
  static constexpr u64 c1 = 0x87c37b91114253d5ull, c2 = 0x4cf5ad432745937full;
  static u64 turn(u64 v, int n) { return v << n | v >> (64 - n); }
  static u64 end(u64 k) {
    k ^= k >> 33;
    k *= 0xff51afd7ed558ccdull;
    k ^= k >> 33;
    k *= 0xc4ceb9fe1a85ec53ull;
    return k ^ k >> 33;
  }
  void block(const u8* p) {
    u64 k1 = load<u64>(p), k2 = load<u64>(p + 8);
    k1 *= c1;
    k1 = turn(k1, 31);
    k1 *= c2;
    h1 ^= k1;
    h1 = turn(h1, 27);
    h1 += h2;
    h1 = h1 * 5 + 0x52dce729;
    k2 *= c2;
    k2 = turn(k2, 33);
    k2 *= c1;
    h2 ^= k2;
    h2 = turn(h2, 31);
    h2 += h1;
    h2 = h2 * 5 + 0x38495ab5;
  }
  u64 h1, h2, total = 0;
  u8 rest[16] = {};
  u32 held = 0;
};
inline Key keyOf(const void* data, usize size, u64 seed = 0) {
  Keyer k(seed);
  k.add(data, size);
  return k.key();
}
}  // namespace eq::stream
