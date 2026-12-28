// What unpacking costs. BENCH=1 ONLY=stream bash engine/build.sh native | wasm
#include "core/memory.h"
#include "core/random.h"
#include "core/test.h"
#include "stream/lz.h"
#include "stream/vault.h"
#include <cstdio>
namespace eq {
static int bench() {
  // Like the points of a model: numbers of 16 bits that change little from one to the next.
  constexpr u32 n = 4 << 20;
  Heap h(MemTag::Tools, 16 << 20);
  u8* from = static_cast<u8*>(h.alloc(n)), *to = static_cast<u8*>(h.alloc(n)), *small = static_cast<u8*>(h.alloc(stream::lzRoom(n)));
  Random r(7);
  u32 at[4] = {};
  for (u32 i = 0; i < n / 2; i++) {
    u32& a = at[i & 3];
    if (r.next() % 3 == 0) a += r.next() % 9 - 4;
    from[i * 2] = u8(a);
    from[i * 2 + 1] = u8(a >> 8);
  }
  const usize packed = stream::lz(from, n, small, 32);
  const f64 out = test::measure([&] { stream::unlz(small, packed, to, n); });
  const f64 key = test::measure([&] { from[0] = u8(stream::keyOf(from, n).a); });
  std::printf("%-44s %9.3f ms %8.0f MB/s, %.0f %% of its size\n", "unlz", out, n / out / 1048.576, 100. * f64(packed) / n);
  std::printf("%-44s %9.3f ms %8.0f MB/s\n", "key", key, n / key / 1048.576);
  return 0;
}
}  // namespace eq
int main() { return eq::bench(); }
