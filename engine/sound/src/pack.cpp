#include "core/profile.h"
#include "core/scalar.h"
#include "sound/sound.h"

namespace eq::sound {
namespace {
constexpr u32 kGroup = 32, kGroups = kBlock / kGroup, kWindow = 64, kBack = 4;
constexpr usize kHead = 2 + kGroups / 2;
EQ_INLINE u32 folded(i32 v) { return u32(v) << 1 ^ u32(v >> 31); } // small numbers of either sign are small
EQ_INLINE i32 unfolded(u32 v) { return i32(v >> 1) ^ -i32(v & 1); }

// What a sample is taken for by those before it, x[-1] is the last one: nought, the same again, a straight line or a bend.
template <u32 kind> EQ_INLINE i32 guess(const i32* x) {
  if constexpr (kind == 0) return 0;
  if constexpr (kind == 1) return x[-1];
  if constexpr (kind == 2) return 2 * x[-1] - x[-2];
  return 3 * (x[-1] - x[-2]) + x[-3];
}
template <class F> EQ_INLINE void withKind(u32 kind, F&& f) {
  switch (kind) {
    case 0: f.template operator()<0>(); break;
    case 1: f.template operator()<1>(); break;
    case 2: f.template operator()<2>(); break;
    default: f.template operator()<3>();
  }
}

u32 bestWay(const i32* x) {
  u64 least = ~u64(0);
  u32 best = 0;
  for (u32 kind = 0; kind < 4; kind++)
    withKind(kind, [&]<u32 k> {
      u64 left = 0;
      for (u32 i = 0; i < kBlock; i++) left += u32(abs(x[i] - guess<k>(x + i)));
      if (left < least) least = left, best = k;
    });
  return best;
}
u32 roundedBits(const i32* x, f32 quiet) {
  if (quiet <= 0) return 0;
  f64 least = 1e30;
  for (u32 w = 0; w < kBlock; w += kWindow) {
    f64 sum = 0;
    for (u32 i = w; i < w + kWindow; i++) sum += f64(x[i]) * f64(x[i]);
    least = min(least, sum / kWindow);
  }
  // Rounding to a step makes noise with a twelfth of its square.
  const f64 most = 12 * least * f64(exp(-quiet * .2302585093f));
  u32 bits = 0;
  while (bits < 12 && f64(u64(1) << 2 * (bits + 1)) <= most) bits++;
  return bits;
}
}  // namespace

usize pack(Span<const f32> pcm, f32 steps, f32 quiet, Past& past, Span<u8> to) {
  EQ_PROFILE("pack sound");
  usize at = 0;
  i32 real[kBlock + kBack], heard[kBlock + kBack]; // the samples, and what will come back of them
  u32 left[kBlock];
  for (usize first = 0; first < pcm.count; first += kBlock) {
    EQ_CHECK(at + kMostOfBlock <= to.count, "no room for the sound");
    std::memcpy(real, past.back, sizeof past.back), std::memcpy(heard, past.back, sizeof past.back);
    i32 *x = real + kBack, *y = heard + kBack;
    const usize some = min(usize(kBlock), pcm.count - first);
    for (usize i = 0; i < some; i++) x[i] = i32(floor(pcm[first + i] * steps + .5f));
    for (usize i = some; i < kBlock; i++) x[i] = x[some - 1];
    const u32 kind = bestWay(x), bits = roundedBits(x, quiet);
    const i32 half = bits ? 1 << (bits - 1) : 0;
    withKind(kind, [&]<u32 k> {
      for (u32 i = 0; i < kBlock; i++) {
        const i32 on = guess<k>(y + i), q = (x[i] - on + half) >> bits;
        left[i] = folded(q), y[i] = on + q * (1 << bits);
      }
    });
    std::memcpy(past.back, y + kBlock - kBack, sizeof past.back);

    u32 width[kGroups], most = 0, least = 32;
    for (u32 g = 0; g < kGroups; g++) {
      u32 all = 0;
      for (u32 i = 0; i < kGroup; i++) all |= left[g * kGroup + i];
      width[g] = all ? highestBit(all) + 1 : 0;
      most = max(most, width[g]), least = min(least, width[g]);
    }
    if (most > 15) least = max(least, most - 15); // the width of a group is told in four bits
    to[at] = u8(kind | bits << 2), to[at + 1] = u8(least);
    for (u32 g = 0; g < kGroups; g++) width[g] = max(width[g], least);
    for (u32 g = 0; g < kGroups; g += 2) to[at + 2 + g / 2] = u8((width[g] - least) | (width[g + 1] - least) << 4);
    at += kHead;
    for (u32 g = 0; g < kGroups; g++) {
      u64 held = 0;
      u32 full = 0;
      for (u32 i = 0; width[g] && i < kGroup; i++) {
        held |= u64(left[g * kGroup + i]) << full;
        full += width[g];
        if (full >= 32) {
          const u32 word = u32(held);
          std::memcpy(&to[at], &word, 4);
          at += 4, held >>= 32, full -= 32;
        }
      }
    }
  }
  return at;
}

usize unpack(Span<const u8> from, f32 scale, Past& past, Span<f32> pcm) {
  EQ_PROFILE("unpack sound");
  usize at = 0;
  i32 heard[kBlock + kBack];
  u32 left[kBlock];
  for (usize first = 0; first < pcm.count; first += kBlock) {
    EQ_CHECK(at + kHead <= from.count, "the sound ends too soon");
    const u32 kind = from[at] & 3, bits = from[at] >> 2, least = from[at + 1];
    const u8* widths = &from[at + 2];
    at += kHead;
    EQ_CHECK(bits <= 12 && least <= 32, "not a packed sound");
    for (u32 g = 0; g < kGroups; g++) {
      const u32 width = min(32u, least + (widths[g / 2] >> (g & 1 ? 4 : 0) & 15));
      EQ_CHECK(at + 4 * usize(width) <= from.count, "the sound ends too soon");
      u32* out = left + g * kGroup;
      if (!width) {
        std::memset(out, 0, 4 * kGroup);
        continue;
      }
      const u8* in = &from[at];
      at += 4 * usize(width);
      const u32 mask = u32((u64(1) << width) - 1);
      u64 held = 0;
      u32 full = 0;
      for (u32 i = 0; i < kGroup; i++) {
        if (full < width) {
          u32 word;
          std::memcpy(&word, in, 4);
          in += 4, held |= u64(word) << full, full += 32;
        }
        out[i] = u32(held) & mask;
        held >>= width, full -= width;
      }
    }
    std::memcpy(heard, past.back, sizeof past.back);
    i32* y = heard + kBack;
    withKind(kind, [&]<u32 k> {
      for (u32 i = 0; i < kBlock; i++) y[i] = guess<k>(y + i) + unfolded(left[i]) * (1 << bits);
    });
    std::memcpy(past.back, y + kBlock - kBack, sizeof past.back);
    const u32 some = u32(min(usize(kBlock), pcm.count - first));
    for (u32 i = 0; i < some; i++) pcm[first + i] = f32(y[i]) * scale;
  }
  return at;
}
}  // namespace eq::sound
