#include "stream/weld.h"
#include "stream/bytes.h"
#include <cstring>
namespace eq::stream {
namespace {
constexpr u32 kNone = 0xFFFFFFFFu;
u32 mixed(Span<Lane> lanes, u32 i) {
  u64 h = 0x9E3779B97F4A7C15ull;
  for (const Lane& l : lanes) {
    const u8* p = l.bytes + usize(i) * l.step;
    for (u32 k = 0; k < l.step; k += 4) {
      h = (h ^ load<u32>(p + k)) * 0xFF51AFD7ED558CCDull;
      h ^= h >> 32;
    }
  }
  return u32(h ^ h >> 29);
}
bool same(Span<Lane> lanes, u32 a, u32 b) {
  for (const Lane& l : lanes)
    if (std::memcmp(l.bytes + usize(a) * l.step, l.bytes + usize(b) * l.step, l.step) != 0) return false;
  return true;
}
}  // namespace
// Never more than half full, so that a search ends after a step or two.
u32 weldCells(u32 count) {
  u32 n = 16;
  while (n < count * 2u && n < 0x80000000u) n *= 2;
  return n;
}
u32 weld(Span<Lane> lanes, u32 count, u32* corners, u32* room) {
  const u32 cells = weldCells(count), mask = cells - 1;
  // Which point lies in a cell, and beside it the rest of its sum: most strangers are told apart by that alone.
  std::memset(room, 0xFF, usize(cells) * 8);
  u32 left = 0;
  for (u32 i = 0; i < count; i++) {
    const u32 h = mixed(lanes, i);
    u32 at = h & mask;
    for (;; at = (at + 1) & mask) {
      const u32 there = room[2 * at];
      if (there == kNone) {
        room[2 * at] = left;
        room[2 * at + 1] = h;
        // Everything before `left` is in its place already, and `left` is never behind `i`.
        if (left != i)
          for (const Lane& l : lanes) std::memcpy(l.bytes + usize(left) * l.step, l.bytes + usize(i) * l.step, l.step);
        corners[i] = left++;
        break;
      }
      if (room[2 * at + 1] == h && same(lanes, there, i)) {
        corners[i] = there;
        break;
      }
    }
  }
  return left;
}
}  // namespace eq::stream
