#include "stream/lz.h"
#include <cstdlib>
namespace eq::stream {
namespace {
constexpr u32 least = 4, near = 32767, far = (1u << 23) - 1, none = 0xffffffffu;
constexpr u32 hashBits = 17;
u32 hashAt(const u8* p) { return load<u32>(p) * 2654435761u >> (32 - hashBits); }
// Bytes that a length takes beyond its four bits.
u32 more(u32 n) { return n < 15 ? 0 : 1 + (n - 15) / 255; }
u32 same(const u8* a, const u8* b, const u8* end) {
  const u8* from = b;
  while (b + 8 <= end) {
    const u64 d = load<u64>(a) ^ load<u64>(b);
    if (d) return u32(b - from) + u32(__builtin_ctzll(d) >> 3);
    a += 8;
    b += 8;
  }
  while (b < end && *a == *b) {
    a++;
    b++;
  }
  return u32(b - from);
}
// The best way to write everything from a place on.
struct Way {
  u32 cost, length, back, letters;
};
}  // namespace
// From the end to the start: what is the cheapest way to write the rest from here? Either one more new
// letter, or a copy of every length that is offered here. Going backwards, the answer for each later place
// is already final, so one look at each is enough.
usize lz(const u8* from, usize size, u8* to, u32 effort) {
  const u32 n = u32(size);
  if (size >= none || !to) return 0;
  u8* out = to;
  const auto length = [&](u32 v) {
    for (; v >= 255; v -= 255) *out++ = 255;
    *out++ = u8(v);
  };
  const auto step = [&](const u8* letters, u32 many, u32 copied, u32 back) {
    const u32 c = copied ? copied - least : 0;
    *out++ = u8((many < 15 ? many : 15) << 4 | (c < 15 ? c : 15));
    if (many >= 15) length(many - 15);
    if (many) std::memcpy(out, letters, many);
    out += many;
    if (!copied) return;
    if (back <= near) {
      store<u16>(out, u16(back));
      out += 2;
    } else {
      store<u16>(out, u16(0x8000 | (back & 0x7fff)));
      out[2] = u8(back >> 15);
      out += 3;
    }
    if (c >= 15) length(c - 15);
  };
  if (n < 16) {
    step(from, n, 0, 0);
    return usize(out - to);
  }
  u32 *last = static_cast<u32*>(std::malloc(sizeof(u32) << hashBits)), *before = static_cast<u32*>(std::malloc(sizeof(u32) * n));
  // For each place the two copies worth having: the longest near one and the longest far one.
  struct Found {
    u32 length[2], back[2];
  };
  Found* found = static_cast<Found*>(std::calloc(n, sizeof(Found)));
  Way* way = static_cast<Way*>(std::malloc(sizeof(Way) * (usize(n) + 1)));
  if (!last || !before || !found || !way) {
    std::free(last);
    std::free(before);
    std::free(found);
    std::free(way);
    return 0;
  }
  std::memset(last, 0xff, sizeof(u32) << hashBits);
  const u8* end = from + n;
  for (u32 i = 0; i + least <= n; i++) {
    const u32 h = hashAt(from + i);
    Found& f = found[i];
    u32 at = last[h];
    // Inside a long copy the next letter goes on with the same copy, one shorter. There is little to
    // find beside it, and a file full of zeros would otherwise take minutes.
    u32 tries = effort;
    if (i && found[i - 1].length[0] > 256) {
      f.length[0] = found[i - 1].length[0] - 1;
      f.back[0] = found[i - 1].back[0];
      tries = effort / 16 + 1;
    }
    if (i && found[i - 1].length[1] > 256) {
      f.length[1] = found[i - 1].length[1] - 1;
      f.back[1] = found[i - 1].back[1];
      tries = effort / 16 + 1;
    }
    for (; at != none && tries; at = before[at], tries--) {
      const u32 back = i - at;
      if (back > far) break;
      const u32 k = back <= near ? 0 : 1, best = k ? (f.length[0] > f.length[1] ? f.length[0] : f.length[1]) : f.length[0];
      if (best && (i + best >= n || from[at + best] != from[i + best])) continue;
      const u32 l = same(from + at, from + i, end);
      if (l >= least && l > best) {
        f.length[k] = l;
        f.back[k] = back;
      }
    }
    before[i] = last[h];
    last[h] = i;
  }
  // `letters` is how many new letters follow from here before the next copy, for the cost of their length.
  way[n] = {1, 0, 0, 0};
  for (u32 i = n; i--;) {
    const Way& next = way[i + 1];
    const u32 run = next.length ? 1 : next.letters + 1;
    Way w{next.cost + 1 + more(run) - (run > 1 ? more(run - 1) : 0), 0, 0, run};
    for (u32 k = 0; k < 2; k++) {
      const Found& f = found[i];
      if (f.length[k] < least) continue;
      const u32 fixed = 1 + (f.back[k] <= near ? 2 : 3);
      // All short lengths, and of a long copy only where its own length gets a byte shorter.
      const u32 top = f.length[k];
      for (u32 l = top; l >= least; l = l > least + 15 + 64 ? (l - least - 15) / 255 * 255 + least + 14 : l - 1) {
        const u32 cost = way[i + l].cost + fixed + more(l - least);
        if (cost < w.cost) w = {cost, l, f.back[k], 0};
      }
    }
    way[i] = w;
  }
  u32 i = 0, start = 0;
  while (i < n) {
    const Way& w = way[i];
    if (w.length) {
      step(from + start, i - start, w.length, w.back);
      i += w.length;
      start = i;
    } else i++;
  }
  step(from + start, n - start, 0, 0);
  std::free(last);
  std::free(before);
  std::free(found);
  std::free(way);
  return usize(out - to);
}
bool unlz(const u8* from, usize size, u8* to, usize whole) {
  const u8 *in = from, *stop = from + size;
  u8 *out = to, *end = to + whole;
  while (in < stop) {
    const u32 token = *in++;
    usize many = token >> 4;
    if (many == 15) {
      u32 b;
      do {
        if (in >= stop) return false;
        b = *in++;
        many += b;
      } while (b == 255);
    }
    // The common case: sixteen letters or fewer with room behind them.
    if (many <= 16 && stop - in >= 16 && end - out >= 16) std::memcpy(out, in, 16);
    else {
      if (usize(stop - in) < many || usize(end - out) < many) return false;
      std::memcpy(out, in, many);
    }
    in += many;
    out += many;
    if (in >= stop) return in == stop && out == end;
    if (stop - in < 2) return false;
    usize back = load<u16>(in);
    in += 2;
    if (back & 0x8000) {
      if (in >= stop) return false;
      back = (back & 0x7fff) | usize(*in++) << 15;
    }
    usize copied = (token & 15) + least;
    if (copied == 15 + least) {
      u32 b;
      do {
        if (in >= stop) return false;
        b = *in++;
        copied += b;
      } while (b == 255);
    }
    if (!back || back > usize(out - to) || copied > usize(end - out)) return false;
    const u8* src = out - back;
    if (back >= 16 && usize(end - out) >= copied + 16) {
      u8* t = out;
      const u8* e = out + copied;
      do {
        std::memcpy(t, src, 16);
        t += 16;
        src += 16;
      } while (t < e);
    } else if (back >= copied) std::memcpy(out, src, copied);
    // A copy that reads what it has just written: a row of the same few letters.
    else
      for (usize i = 0; i < copied; i++) out[i] = src[i];
    out += copied;
  }
  return false;
}
}  // namespace eq::stream
