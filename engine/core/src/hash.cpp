#include "core/hash.h"

namespace eq {
u64 hash64(const void* data, usize bytes, u64 seed) {
  const u8* p = static_cast<const u8*>(data);
  const auto read = [](const u8* at) {
    u64 x;
    std::memcpy(&x, at, 8);
    return x;
  };
  constexpr u64 m = 0x880355f21e6d1965ull;
  // Four lanes, because a snapshot has megabytes.
  u64 a = seed ^ (u64(bytes) * m), b = a + m, c = a ^ kHashStart, d = a - m;
  usize n = bytes;
  const auto turn = [](u64 h, u64 x) {
    h = (h ^ x) * 0x9fb21c651e98df25ull;
    return h ^ (h >> 29);
  };
  for (; n >= 32; n -= 32, p += 32) a = turn(a, read(p)), b = turn(b, read(p + 8)), c = turn(c, read(p + 16)), d = turn(d, read(p + 24));
  a = combine(combine(a, b), combine(c, d));
  for (; n >= 8; n -= 8, p += 8) a = turn(a, read(p));
  if (n) {
    u64 x = 0;
    std::memcpy(&x, p, n);
    a = turn(a, x);
  }
  return mixBits(a);
}
}  // namespace eq
