#include "stream/pictures.h"
#include "core/simd.h"
#include <cmath>
#include <cstring>
namespace eq::stream {
namespace {
// Which of the sixteen points belong to the second run of colours, two bits each, for the 64 ways to share them.
constexpr u32 kShares[64] = {
    0x50505050, 0x40404040, 0x54545454, 0x54505040, 0x50404000, 0x55545450, 0x55545040, 0x54504000, 0x50400000, 0x55555450, 0x55544000,
    0x54400000, 0x55555440, 0x55550000, 0x55555500, 0x55000000, 0x55150100, 0x00004054, 0x15010000, 0x00405054, 0x00004050, 0x15050100,
    0x05010000, 0x40505054, 0x00404050, 0x05010100, 0x14141414, 0x05141450, 0x01155440, 0x00555500, 0x15014054, 0x05414150, 0x44444444,
    0x55005500, 0x11441144, 0x05055050, 0x05500550, 0x11114444, 0x41144114, 0x44111144, 0x15055054, 0x01055040, 0x05041050, 0x05455150,
    0x14414114, 0x50050550, 0x41411414, 0x00141400, 0x00041504, 0x00105410, 0x10541000, 0x04150400, 0x50410514, 0x41051450, 0x05415014,
    0x14054150, 0x41050514, 0x41505014, 0x40011554, 0x54150140, 0x50505500, 0x00555050, 0x15151010, 0x54540404};
// The point of the second run whose number is written with one bit less.
constexpr u8 kAnchors[64] = {15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 2,  8,  2, 2, 8, 8,  15, 2,  8, 2, 2, 8, 8,  2,  2,
                             15, 15, 6,  8,  2,  8,  15, 15, 2,  8,  2,  2,  2,  15, 15, 6,  6,  2,  6, 8, 15, 15, 2, 2, 15, 15, 15, 15, 15, 2, 2, 15};
constexpr i32 kW2[4] = {0, 21, 43, 64}, kW3[8] = {0, 9, 18, 27, 37, 46, 55, 64}, kW4[16] = {0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64};
constexpr const i32* weightsOf(u32 bits) { return bits == 2 ? kW2 : bits == 3 ? kW3 : kW4; }
struct Tables {
  u16 second[64];           // the shares as one bit for each point
  alignas(16) f32 is[64][16];  // and as numbers
  u8 low[256], high[256];   // the ends of seven bits that give a single colour exactly, a third of the way between them
};
constexpr i32 wide7(i32 v) { return v << 1 | v >> 6; }
constexpr Tables make() {
  Tables t{};
  for (u32 s = 0; s < 64; s++)
    for (u32 i = 0; i < 16; i++) {
      const bool in = kShares[s] >> (2 * i) & 1;
      t.second[s] = u16(t.second[s] | u32(in) << i);
      t.is[s][i] = in ? 1.f : 0.f;
    }
  for (i32 c = 0; c < 256; c++) {
    i32 best = 1 << 30;
    for (i32 l = c / 2 > 3 ? c / 2 - 3 : 0; l < 128 && l <= c / 2 + 3; l++)
      for (i32 h = l > 6 ? l - 6 : 0; h < 128 && h <= l + 6; h++) {
        const i32 is = (43 * wide7(l) + 21 * wide7(h) + 32) >> 6, off = (is - c) * (is - c) * 64 + (h > l ? h - l : l - h);
        if (off < best) best = off, t.low[c] = u8(l), t.high[c] = u8(h);
      }
  }
  return t;
}
constexpr Tables kTables = make();

// Good enough to look no further: hardly more than one step for each number.
constexpr f32 kEnough = 16 * 3 * 1.5f;

struct Bits {
  u64 lo = 0, hi = 0;
  u32 at = 0;
  EQ_INLINE void put(u32 value, u32 bits) {
    const u64 v = value;
    if (at < 64) {
      lo |= v << at;
      if (at + bits > 64) hi |= v >> (64 - at);
    } else {
      hi |= v << (at - 64);
    }
    at += bits;
  }
  EQ_INLINE u32 take(u32 bits) {
    u64 v = at < 64 ? lo >> at : hi >> (at - 64);
    if (at < 64 && at + bits > 64) v |= hi << (64 - at);
    at += bits;
    return u32(v & ((u64(1) << bits) - 1));
  }
};
// Sixteen points: red, green, blue and cover each in a row of their own.
struct Points {
  F4 v[4][4];
  EQ_INLINE f32 at(u32 channel, u32 i) const { return v[channel][i >> 2][int(i & 3)]; }
};
// Two ends and a number between them for every point.
struct Run {
  i32 end[2][4];   // as they are written, without the common bit
  u32 common[2];
};
struct Try {
  f32 off = 3e38f;
  u32 way = 0, share = 0;
  Run run[2];
  alignas(16) i32 pick[16] = {};
};

// How a way writes its ends.
struct Way {
  u32 way, runs, bits, cover, pick;
  bool each;  // each end has a bit of its own that is common to its channels. Otherwise both ends of a run have one
};
constexpr Way kWay1{1, 2, 6, 0, 3, false}, kWay3{3, 2, 7, 0, 2, true}, kWay6{6, 1, 7, 7, 4, true}, kWay7{7, 2, 5, 5, 2, true};
EQ_INLINE i32 widen(i32 value, u32 bits) {
  value <<= 8 - bits;
  return value | value >> bits;
}

struct Line {
  f32 a[4], b[4];
};
// The line that lies closest to the points of a run, from end to end. `in` is 1 for those that count.
EQ_INLINE Line lineOf(const Points& p, const F4 in[4], u32 channels) {
  F4 n = F4::zero();
  for (u32 q = 0; q < 4; q++) n += in[q];
  const f32 many = hsum(n), one = many > 0 ? 1.f / many : 0;
  f32 mid[4] = {};
  F4 d[4][4];
  for (u32 c = 0; c < channels; c++) {
    F4 s = F4::zero();
    for (u32 q = 0; q < 4; q++) s += p.v[c][q] * in[q];
    mid[c] = hsum(s) * one;
    for (u32 q = 0; q < 4; q++) d[c][q] = (p.v[c][q] - F4(mid[c])) * in[q];
  }
  f32 m[4][4] = {};
  for (u32 c = 0; c < channels; c++)
    for (u32 k = c; k < channels; k++) {
      F4 s = F4::zero();
      for (u32 q = 0; q < 4; q++) s += d[c][q] * d[k][q];
      m[c][k] = m[k][c] = hsum(s);
    }
  // The longest way through them, found by asking a few times.
  u32 most = 0;
  for (u32 c = 1; c < channels; c++)
    if (m[c][c] > m[most][most]) most = c;
  F4 rows[4] = {F4::load(m[0]), F4::load(m[1]), F4::load(m[2]), F4::load(m[3])}, axis = rows[most];
  for (u32 go = 0; go < 5; go++) {
    const f32 size = hmax(abs(axis));
    if (!(size > 0)) break;
    axis = axis * F4(1.f / size);
    axis = rows[0] * lane<0>(axis) + rows[1] * lane<1>(axis) + rows[2] * lane<2>(axis) + rows[3] * lane<3>(axis);
  }
  const f32 length = dot4(axis, axis);
  Line l;
  if (!(length > 1e-6f)) {
    for (u32 c = 0; c < 4; c++) l.a[c] = l.b[c] = mid[c];
    return l;
  }
  axis = axis * F4(1.f / std::sqrt(length));
  F4 low(0.f), high(0.f);  // every line goes through the middle
  for (u32 q = 0; q < 4; q++) {
    F4 t = d[0][q] * lane<0>(axis) + d[1][q] * lane<1>(axis) + d[2][q] * lane<2>(axis);
    if (channels == 4) t += d[3][q] * lane<3>(axis);
    low = min(low, t);
    high = max(high, t);
  }
  const f32 t0 = hmin(low), t1 = hmax(high);
  for (u32 c = 0; c < channels; c++) l.a[c] = mid[c] + t0 * axis[int(c)], l.b[c] = mid[c] + t1 * axis[int(c)];
  return l;
}
// Rounds both ends to what can be written, with the common bit that takes them less far away.
EQ_INLINE Run written(const Line& l, const Way& w, u32 channels) {
  Run r;
  f32 off[2][2];
  i32 is[2][2][4];
  const f32 most = f32((1 << (w.bits + 1)) - 1);
  for (u32 e = 0; e < 2; e++)
    for (u32 p = 0; p < 2; p++) {
      off[e][p] = 0;
      for (u32 c = 0; c < channels; c++) {
        const f32 v = e ? l.b[c] : l.a[c], x = (v < 0 ? 0 : v > 255 ? 255 : v) * (most / 255.f);
        i32 n = i32((x - f32(p)) * .5f + .5f);
        n = n < 0 ? 0 : n > (1 << w.bits) - 1 ? (1 << w.bits) - 1 : n;
        is[e][p][c] = n;
        const f32 d = f32(widen(n << 1 | i32(p), w.bits + 1)) - v;
        off[e][p] += d * d;
      }
    }
  u32 best[2] = {off[0][1] < off[0][0], off[1][1] < off[1][0]};
  if (!w.each) best[0] = best[1] = off[0][1] + off[1][1] < off[0][0] + off[1][0];
  for (u32 e = 0; e < 2; e++) {
    r.common[e] = best[e];
    for (u32 c = 0; c < 4; c++) r.end[e][c] = c < channels ? is[e][best[e]][c] : 0;
  }
  return r;
}
// The best number for every point of a run, and how far off they are all together.
EQ_INLINE f32 picked(const Points& p, const F4 in[4], const Run& r, const Way& w, u32 channels, i32* pick) {
  const i32* weights = weightsOf(w.pick);
  const u32 steps = 1u << w.pick;
  alignas(16) f32 table[16][4];
  f32 a[4], b[4], length = 0;
  for (u32 c = 0; c < channels; c++) {
    const i32 x = widen(r.end[0][c] << 1 | i32(r.common[0]), w.bits + 1), y = widen(r.end[1][c] << 1 | i32(r.common[1]), w.bits + 1);
    a[c] = f32(x), b[c] = f32(y);
    length += (b[c] - a[c]) * (b[c] - a[c]);
    for (u32 s = 0; s < steps; s++) table[s][c] = f32((x * (64 - weights[s]) + y * weights[s] + 32) >> 6);
  }
  const F4 most(f32(steps - 1)), scale(length > 0 ? f32(steps - 1) / length : 0.f);
  F4 sum = F4::zero();
  for (u32 q = 0; q < 4; q++) {
    F4 t = F4::zero();
    for (u32 c = 0; c < channels; c++) t += (p.v[c][q] - F4(a[c])) * F4(b[c] - a[c]);
    const I4 first = toInt(clamp(t * scale, F4(0.f), most) + F4(.5f));
    // The steps are not quite even and the colours are whole numbers: the neighbours may be nearer.
    const auto far = [&](I4 at) {
      F4 s = F4::zero();
      const F4 q0 = F4::load(table[at[0]]), q1 = F4::load(table[at[1]]), q2 = F4::load(table[at[2]]), q3 = F4::load(table[at[3]]);
      F4 x = q0, y = q1, z = q2, u = q3;
      transpose(x, y, z, u);
      const F4 is[4] = {x, y, z, u};
      for (u32 c = 0; c < channels; c++) {
        const F4 d = is[c] - p.v[c][q];
        s += d * d;
      }
      return s;
    };
    I4 best = first;
    F4 off = far(first);
    if (w.pick == 4) {
      const F4 here = t * scale - toFloat(first);
      const I4 next = clamp(first + select(here < F4(0.f), I4(-1), I4(1)), I4(0), I4(i32(steps) - 1));
      const F4 there = far(next);
      const B4 nearer = there < off;
      best = select(nearer, next, best);
      off = select(nearer, there, off);
    }
    const B4 mine = in[q] > F4(0.f);
    select(mine, best, I4::load(pick + q * 4)).store(pick + q * 4);
    sum += off * in[q];
  }
  return hsum(sum);
}
// With the numbers as they are: the two ends that suit them best.
EQ_INLINE bool fitted(const Points& p, const F4 in[4], const i32* pick, const Way& w, u32 channels, Line& l) {
  const i32* weights = weightsOf(w.pick);
  F4 aa = F4::zero(), ab = F4::zero(), bb = F4::zero(), t[4];
  for (u32 q = 0; q < 4; q++) {
    const i32* k = pick + q * 4;
    t[q] = F4(f32(weights[k[0]]), f32(weights[k[1]]), f32(weights[k[2]]), f32(weights[k[3]])) * F4(1.f / 64);
    const F4 s = F4(1.f) - t[q];
    aa += s * s * in[q];
    ab += s * t[q] * in[q];
    bb += t[q] * t[q] * in[q];
  }
  const f32 A = hsum(aa), B = hsum(ab), C = hsum(bb), D = A * C - B * B;
  if (!(D > 1e-3f)) return false;
  for (u32 c = 0; c < channels; c++) {
    F4 x = F4::zero(), y = F4::zero();
    for (u32 q = 0; q < 4; q++) {
      const F4 v = p.v[c][q] * in[q];
      x += v * (F4(1.f) - t[q]);
      y += v * t[q];
    }
    const f32 X = hsum(x), Y = hsum(y);
    l.a[c] = (C * X - B * Y) / D;
    l.b[c] = (A * Y - B * X) / D;
  }
  return true;
}
EQ_INLINE f32 solve(const Points& p, const F4 in[4], const Way& w, u32 channels, Run& r, i32* pick, u32 more) {
  Line l = lineOf(p, in, channels);
  r = written(l, w, channels);
  f32 off = picked(p, in, r, w, channels, pick);
  for (u32 go = 0; go < more && off > kEnough; go++) {
    if (!fitted(p, in, pick, w, channels, l)) break;
    const Run again = written(l, w, channels);
    alignas(16) i32 other[16];
    std::memcpy(other, pick, 64);
    const f32 now = picked(p, in, again, w, channels, other);
    if (!(now < off)) break;
    off = now, r = again;
    std::memcpy(pick, other, 64);
  }
  return off;
}
const F4 kAll[4] = {F4(1.f), F4(1.f), F4(1.f), F4(1.f)};
void whole(const Points& p, Try& best) {
  Try t;
  t.way = 6;
  t.off = solve(p, kAll, kWay6, 4, t.run[0], t.pick, 2);
  if (t.off < best.off) best = t;
}
// The shares of the block that leave the least beside their two lines, best first.
void sharesOf(const Points& p, u32 channels, u32* out, u32 many) {
  // Sums of what every point adds: itself, and its products.
  f32 mid[4];
  F4 d[4][4], pairs[10][4];
  for (u32 c = 0; c < channels; c++) {
    mid[c] = hsum(p.v[c][0] + p.v[c][1] + p.v[c][2] + p.v[c][3]) / 16;
    for (u32 q = 0; q < 4; q++) d[c][q] = p.v[c][q] - F4(mid[c]);
  }
  u32 n = 0;
  f32 all[10];
  for (u32 c = 0; c < channels; c++)
    for (u32 k = c; k < channels; k++, n++) {
      F4 s = F4::zero();
      for (u32 q = 0; q < 4; q++) s += pairs[n][q] = d[c][q] * d[k][q];
      all[n] = hsum(s);
    }
  f32 left[64];
  for (u32 s = 0; s < 64; s += 4) {
    const auto over = [&](const F4 v[4]) {
      F4 r[4];
      for (u32 k = 0; k < 4; k++) {
        r[k] = F4::zero();
        for (u32 q = 0; q < 4; q++) r[k] += v[q] * F4::load(kTables.is[s + k] + q * 4);
      }
      transpose(r[0], r[1], r[2], r[3]);
      return r[0] + r[1] + r[2] + r[3];
    };
    const F4 ones[4] = {F4(1.f), F4(1.f), F4(1.f), F4(1.f)}, count = over(ones), rest = F4(16.f) - count, one = F4(1.f) / count, other = F4(1.f) / rest;
    F4 sum[4], m[2][4][4], trace[2] = {F4::zero(), F4::zero()};
    for (u32 c = 0; c < channels; c++) sum[c] = over(d[c]);
    u32 at = 0;
    for (u32 c = 0; c < channels; c++)
      for (u32 k = c; k < channels; k++, at++) {
        // The points of a block add up to nothing about its middle, so one run has what the other lacks.
        const F4 x = over(pairs[at]), y = sum[c] * sum[k];
        m[1][c][k] = m[1][k][c] = x - y * one;
        m[0][c][k] = m[0][k][c] = F4(all[at]) - x - y * other;
        if (c == k) trace[0] += m[0][c][k], trace[1] += m[1][c][k];
      }
    F4 total = F4::zero();
    for (u32 r = 0; r < 2; r++) {
      // How long the longest way is: from the largest row of the largest channel, three times over.
      F4 a[4];
      for (u32 c = 0; c < channels; c++) a[c] = m[r][0][c];
      F4 most = m[r][0][0];
      for (u32 k = 1; k < channels; k++) {
        const B4 larger = m[r][k][k] > most;
        most = select(larger, m[r][k][k], most);
        for (u32 c = 0; c < channels; c++) a[c] = select(larger, m[r][k][c], a[c]);
      }
      F4 long_ = F4::zero();
      for (u32 go = 0; go < 3; go++) {
        F4 size = F4(1e-6f);
        for (u32 c = 0; c < channels; c++) size += a[c] * a[c];
        const F4 k = F4(1.f) / sqrt(size);
        F4 b[4], along = F4::zero();
        for (u32 c = 0; c < channels; c++) a[c] = a[c] * k;
        for (u32 c = 0; c < channels; c++) {
          b[c] = F4::zero();
          for (u32 q = 0; q < channels; q++) b[c] += m[r][c][q] * a[q];
          along += b[c] * a[c];
        }
        long_ = max(long_, along);
        for (u32 c = 0; c < channels; c++) a[c] = b[c];
      }
      // What lies along the line costs too, only less: its steps are coarse.
      total += trace[r] - long_ + long_ * F4(.006f);
    }
    total.store(left + s);
  }
  for (u32 k = 0; k < many; k++) {
    u32 b = 0;
    for (u32 s = 1; s < 64; s++)
      if (left[s] < left[b]) b = s;
    out[k] = b;
    left[b] = 3e38f;
  }
}
void shared(const Points& p, const Way& w, u32 channels, f32 cover, const u32* shares, u32 many, Try& best) {
  for (u32 k = 0; k < many; k++) {
    Try t;
    t.way = w.way, t.share = shares[k];
    F4 in[2][4];
    for (u32 q = 0; q < 4; q++) in[1][q] = F4::load(kTables.is[t.share] + q * 4), in[0][q] = F4(1.f) - in[1][q];
    t.off = cover + solve(p, in[0], w, channels, t.run[0], t.pick, 1);
    if (t.off >= best.off) continue;
    t.off += solve(p, in[1], w, channels, t.run[1], t.pick, 1);
    if (t.off < best.off) best = t;
  }
}
Bits writeRuns(Try& t, const Way& w) {
  Bits b;
  b.put(1u << w.way, w.way + 1);
  if (w.runs == 2) b.put(t.share, 6);
  const u32 second = w.runs == 2 ? kTables.second[t.share] : 0, half = 1u << (w.pick - 1);
  const u32 anchor[2] = {0, w.runs == 2 ? kAnchors[t.share] : 0u};
  for (u32 r = 0; r < w.runs; r++) {
    // The first number of a run is written without its highest bit, so it has to be small. Otherwise its ends change places.
    if (u32(t.pick[anchor[r]]) < half) continue;
    for (u32 i = 0; i < 16; i++)
      if ((second >> i & 1) == r) t.pick[i] = i32(2 * half) - 1 - t.pick[i];
    for (u32 c = 0; c < 4; c++) {
      const i32 x = t.run[r].end[0][c];
      t.run[r].end[0][c] = t.run[r].end[1][c], t.run[r].end[1][c] = x;
    }
    const u32 x = t.run[r].common[0];
    t.run[r].common[0] = t.run[r].common[1], t.run[r].common[1] = x;
  }
  for (u32 c = 0; c < (w.cover ? 4u : 3u); c++)
    for (u32 r = 0; r < w.runs; r++) b.put(u32(t.run[r].end[0][c]), w.bits), b.put(u32(t.run[r].end[1][c]), w.bits);
  for (u32 r = 0; r < w.runs; r++) {
    b.put(t.run[r].common[0], 1);
    if (w.each) b.put(t.run[r].common[1], 1);
  }
  for (u32 i = 0; i < 16; i++) b.put(u32(t.pick[i]), i == 0 || (w.runs == 2 && i == anchor[1]) ? w.pick - 1 : w.pick);
  return b;
}
// Colour and cover each with numbers of their own. `turn` lets red, green or blue change places with the cover.
struct Apart {
  f32 off = 3e38f;
  u32 turn = 0;
  i32 colour[2][3], cover[2];
  i32 pick[16], other[16];
};
void apart(const Points& p, u32 turn, Apart& best) {
  Points q = p;
  if (turn)
    for (u32 k = 0; k < 4; k++) q.v[turn - 1][k] = p.v[3][k], q.v[3][k] = p.v[turn - 1][k];
  Apart t;
  t.turn = turn;
  F4 low = q.v[3][0], high = low;
  for (u32 k = 1; k < 4; k++) low = min(low, q.v[3][k]), high = max(high, q.v[3][k]);
  t.cover[0] = i32(hmin(low)), t.cover[1] = i32(hmax(high));
  t.off = 0;
  for (u32 i = 0; i < 16; i++) {
    f32 near = 3e38f;
    for (i32 s = 0; s < 4; s++) {
      const f32 d = f32((t.cover[0] * (64 - kW2[s]) + t.cover[1] * kW2[s] + 32) >> 6) - q.at(3, i);
      if (d * d < near) near = d * d, t.other[i] = s;
    }
    t.off += near;
  }
  if (t.off >= best.off) return;
  Line l = lineOf(q, kAll, 3);
  f32 off = 3e38f;
  for (u32 go = 0; go < 2; go++) {
    i32 end[2][3], pick[16];
    f32 now = 0, line[4][3], length = 0, along[3];
    for (u32 c = 0; c < 3; c++) {
      const auto round7 = [](f32 v) { return i32((v < 0 ? 0 : v > 255 ? 255 : v) * (127.f / 255.f) + .5f); };
      end[0][c] = round7(l.a[c]), end[1][c] = round7(l.b[c]);
      const i32 x = wide7(end[0][c]), y = wide7(end[1][c]);
      for (u32 s = 0; s < 4; s++) line[s][c] = f32((x * (64 - kW2[s]) + y * kW2[s] + 32) >> 6);
      along[c] = f32(y - x), length += along[c] * along[c];
    }
    for (u32 i = 0; i < 16; i++) {
      f32 near = 3e38f;
      for (i32 s = 0; s < 4; s++) {
        f32 d = 0;
        for (u32 c = 0; c < 3; c++) d += (line[s][c] - q.at(c, i)) * (line[s][c] - q.at(c, i));
        if (d < near) near = d, pick[i] = s;
      }
      now += near;
    }
    if (now >= off) break;
    off = now;
    std::memcpy(t.colour, end, sizeof end);
    std::memcpy(t.pick, pick, sizeof pick);
    Way w{5, 1, 7, 0, 2, false};
    if (!fitted(q, kAll, pick, w, 3, l)) break;
  }
  t.off += off;
  if (t.off < best.off) best = t;
}
Bits writeApart(Apart& t) {
  if (t.pick[0] > 1) {
    for (i32& k : t.pick) k = 3 - k;
    for (u32 c = 0; c < 3; c++) {
      const i32 x = t.colour[0][c];
      t.colour[0][c] = t.colour[1][c], t.colour[1][c] = x;
    }
  }
  if (t.other[0] > 1) {
    for (i32& k : t.other) k = 3 - k;
    const i32 x = t.cover[0];
    t.cover[0] = t.cover[1], t.cover[1] = x;
  }
  Bits b;
  b.put(1u << 5, 6), b.put(t.turn, 2);
  for (u32 c = 0; c < 3; c++) b.put(u32(t.colour[0][c]), 7), b.put(u32(t.colour[1][c]), 7);
  b.put(u32(t.cover[0]), 8), b.put(u32(t.cover[1]), 8);
  for (u32 i = 0; i < 16; i++) b.put(u32(t.pick[i]), i ? 2 : 1);
  for (u32 i = 0; i < 16; i++) b.put(u32(t.other[i]), i ? 2 : 1);
  return b;
}

void block(const u8 px[64], u8 out[16], bool care, bool holes, Loss& loss) {
  u32 first, differs = 0;
  std::memcpy(&first, px, 4);
  for (u32 i = 1; i < 16; i++) {
    u32 v;
    std::memcpy(&v, px + i * 4, 4);
    differs |= v ^ first;
  }
  Bits b;
  if (!differs) {
    b.put(1u << 5, 6), b.put(0, 2);
    for (u32 c = 0; c < 3; c++) {
      b.put(kTables.low[px[c]], 7), b.put(kTables.high[px[c]], 7);
      const i32 d = ((43 * wide7(kTables.low[px[c]]) + 21 * wide7(kTables.high[px[c]]) + 32) >> 6) - px[c];
      loss.colour += 16 * d * d;
    }
    b.put(px[3], 8), b.put(px[3], 8);
    for (u32 i = 0; i < 16; i++) b.put(1, i ? 2 : 1);
    b.put(0, 31);
  } else {
    Points p;
    alignas(16) f32 row[4][16];
    bool full = true;
    for (u32 i = 0; i < 16; i++) {
      for (u32 c = 0; c < 4; c++) row[c][i] = f32(px[i * 4 + c]);
      full &= px[i * 4 + 3] == 255;
    }
    if (!full && holes) {
      // Nobody sees the colour of a hole. It takes that of what stands beside it, or the block would have to
      // hold a second colour, black, and have fewer steps left for the edge.
      f32 sum[3] = {}, by = 0;
      for (u32 i = 0; i < 16; i++) {
        by += row[3][i];
        for (u32 c = 0; c < 3; c++) sum[c] += row[c][i] * row[3][i];
      }
      for (u32 i = 0; i < 16; i++)
        if (row[3][i] == 0 && by > 0)
          for (u32 c = 0; c < 3; c++) row[c][i] = sum[c] / by;
    }
    for (u32 c = 0; c < 4; c++)
      for (u32 q = 0; q < 4; q++) p.v[c][q] = F4::load(row[c] + q * 4);
    Try best;
    whole(p, best);
    Apart own;
    if (best.off > kEnough) {
      // A third and a fourth share take as long again and win a tenth of a decibel.
      // For a small level, where the whole of a board lies in a few blocks, that is nothing.
      u32 shares[16];
      const u32 many = care ? 16 : 2;
      sharesOf(p, full ? 3 : 4, shares, many);
      if (full) {
        shared(p, kWay1, 3, 0, shares, many, best);
        if (best.off > kEnough) shared(p, kWay3, 3, 0, shares, many / 2, best);
      } else {
        shared(p, kWay7, 4, 0, shares, many, best);
        own.off = best.off;
        apart(p, 0, own);
      }
      if (best.off > 4 * kEnough) {
        if (own.off > best.off) own.off = best.off;
        for (u32 turn = 1; turn < 4; turn++) apart(p, turn, own);
      }
    }
    const bool split = own.off < best.off;
    b = split ? writeApart(own) : writeRuns(best, best.way == 6 ? kWay6 : best.way == 1 ? kWay1 : best.way == 3 ? kWay3 : kWay7);
    std::memcpy(out, &b.lo, 8), std::memcpy(out + 8, &b.hi, 8);
    f64 off = split ? own.off : best.off, cover = 0;
    if (!full || (!split && best.way == 6)) {
      u8 is[64];
      unsqueeze(out, is);
      off = 0;
      for (u32 i = 0; i < 16; i++) {
        // What is off in a colour that hardly covers anything is as hard to see.
        const f64 seen = px[i * 4 + 3] / 255.;
        for (u32 c = 0; c < 4; c++) {
          const f64 d = is[i * 4 + c] - px[i * 4 + c];
          (c == 3 ? cover : off) += c == 3 ? d * d : d * d * seen * seen;
        }
      }
    }
    loss.cover += cover, loss.colour += off;
    loss.rough += off > 16 * 3 * 64.;
    return;
  }
  std::memcpy(out, &b.lo, 8), std::memcpy(out + 8, &b.hi, 8);
}
struct Light {
  f32 of[256];
  u8 back[4096];
};
const Light& light() {
  static const Light l = [] {
    Light t;
    for (u32 i = 0; i < 256; i++) {
      const f64 v = i / 255.;
      t.of[i] = f32(v <= .04045 ? v / 12.92 : std::pow((v + .055) / 1.055, 2.4));
    }
    // By the root of the light, which is close to what the eye sees: so 4096 steps are enough in the dark as well.
    for (u32 i = 0; i < 4096; i++) {
      const f64 r = (i + .5) / 4096, v = r * r, s = v <= .0031308 ? v * 12.92 : 1.055 * std::pow(v, 1 / 2.4) - .055;
      t.back[i] = u8(s * 255 + .5);
    }
    return t;
  }();
  return l;
}
}  // namespace

void squeeze(const u8* rgba, u32 wide, u32 high, u8* out, Loss& loss, bool care, bool holes) {
  for (u32 y = 0; y < high; y += 4)
    for (u32 x = 0; x < wide; x += 4, out += 16) {
      u8 px[64];
      for (u32 j = 0; j < 4; j++) {
        const u8* row = rgba + usize(y + j < high ? y + j : high - 1) * wide * 4;
        if (x + 4 <= wide) std::memcpy(px + j * 16, row + usize(x) * 4, 16);
        else
          for (u32 i = 0; i < 4; i++) std::memcpy(px + j * 16 + i * 4, row + usize(x + i < wide ? x + i : wide - 1) * 4, 4);
      }
      block(px, out, care, holes, loss);
      loss.blocks++;
    }
  loss.points += u64(wide) * high;
}

void halve(const u8* rgba, u32 wide, u32 high, bool asLight, u8* out, bool holes) {
  const u32 w = wide > 1 ? wide / 2 : 1, h = high > 1 ? high / 2 : 1;
  const f32 kx = f32(wide) / f32(w), ky = f32(high) / f32(h);
  const Light& t = light();
  for (u32 y = 0; y < h; y++) {
    // Direct3D asks for the point in the middle of the new one and mixes the four around it.
    const f32 fy = (f32(y) + .5f) * ky - .5f;
    const u32 y0 = u32(fy), y1 = y0 + 1 < high ? y0 + 1 : y0;
    const f32 v = fy - f32(y0);
    const u8 *a = rgba + usize(y0) * wide * 4, *b = rgba + usize(y1) * wide * 4;
    for (u32 x = 0; x < w; x++, out += 4) {
      const f32 fx = (f32(x) + .5f) * kx - .5f;
      const u32 x0 = u32(fx), x1 = x0 + 1 < wide ? x0 + 1 : x0;
      const f32 u = fx - f32(x0), e[4] = {(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v};
      const u8* q[4] = {a + usize(x0) * 4, a + usize(x1) * 4, b + usize(x0) * 4, b + usize(x1) * 4};
      f32 k[4] = {e[0], e[1], e[2], e[3]};
      const f32 covers = f32(q[0][3]) * e[0] + f32(q[1][3]) * e[1] + f32(q[2][3]) * e[2] + f32(q[3][3]) * e[3];
      out[3] = u8(covers + .5f);
      if (holes && covers > 0)
        for (u32 i = 0; i < 4; i++) k[i] = e[i] * f32(q[i][3]) / covers;
      for (u32 c = 0; c < 3; c++) {
        if (asLight) {
          const f32 s = t.of[q[0][c]] * k[0] + t.of[q[1][c]] * k[1] + t.of[q[2][c]] * k[2] + t.of[q[3][c]] * k[3];
          const u32 i = u32(std::sqrt(s) * 4096.f);
          out[c] = t.back[i > 4095 ? 4095 : i];
        } else {
          out[c] = u8(f32(q[0][c]) * k[0] + f32(q[1][c]) * k[1] + f32(q[2][c]) * k[2] + f32(q[3][c]) * k[3] + .5f);
        }
      }
    }
  }
}

void turnOver(u8* rgba, u32 wide, u32 high) {
  u8 held[1024];
  const usize row = usize(wide) * 4;
  for (u32 y = 0; y < high / 2; y++) {
    u8 *a = rgba + y * row, *b = rgba + (high - 1 - y) * row;
    for (usize at = 0; at < row; at += sizeof held) {
      const usize n = row - at < sizeof held ? row - at : sizeof held;
      std::memcpy(held, a + at, n), std::memcpy(a + at, b + at, n), std::memcpy(b + at, held, n);
    }
  }
}

bool unsqueeze(const u8 from[16], u8 rgba[64]) {
  Bits b;
  std::memcpy(&b.lo, from, 8), std::memcpy(&b.hi, from + 8, 8);
  u32 way = 0;
  while (way < 8 && !b.take(1)) way++;
  if (way == 5) {
    const u32 turn = b.take(2);
    i32 end[2][4];
    for (u32 c = 0; c < 3; c++)
      for (u32 e = 0; e < 2; e++) end[e][c] = wide7(i32(b.take(7)));
    end[0][3] = i32(b.take(8)), end[1][3] = i32(b.take(8));
    for (u32 pass = 0; pass < 2; pass++)
      for (u32 i = 0; i < 16; i++) {
        const i32 w = kW2[b.take(i ? 2 : 1)];
        for (u32 c = pass ? 3 : 0; c < (pass ? 4u : 3u); c++) rgba[i * 4 + c] = u8((end[0][c] * (64 - w) + end[1][c] * w + 32) >> 6);
      }
    if (turn)
      for (u32 i = 0; i < 16; i++) {
        const u8 x = rgba[i * 4 + turn - 1];
        rgba[i * 4 + turn - 1] = rgba[i * 4 + 3], rgba[i * 4 + 3] = x;
      }
    return true;
  }
  if (way != 1 && way != 3 && way != 6 && way != 7) return false;
  const Way w = way == 1 ? kWay1 : way == 3 ? kWay3 : way == 6 ? kWay6 : kWay7;
  const u32 share = w.runs == 2 ? b.take(6) : 0, second = w.runs == 2 ? kTables.second[share] : 0;
  i32 end[2][2][4] = {};
  for (u32 c = 0; c < (w.cover ? 4u : 3u); c++)
    for (u32 r = 0; r < w.runs; r++)
      for (u32 e = 0; e < 2; e++) end[r][e][c] = i32(b.take(w.bits));
  for (u32 r = 0; r < w.runs; r++) {
    u32 p[2];
    p[0] = b.take(1), p[1] = w.each ? b.take(1) : p[0];
    for (u32 e = 0; e < 2; e++)
      for (u32 c = 0; c < 4; c++) end[r][e][c] = !w.cover && c == 3 ? 255 : widen(end[r][e][c] << 1 | i32(p[e]), w.bits + 1);
  }
  for (u32 i = 0; i < 16; i++) {
    const u32 r = second >> i & 1;
    const i32 k = weightsOf(w.pick)[b.take(i == 0 || (w.runs == 2 && i == kAnchors[share]) ? w.pick - 1 : w.pick)];
    for (u32 c = 0; c < 4; c++) rgba[i * 4 + c] = u8((end[r][0][c] * (64 - k) + end[r][1][c] * k + 32) >> 6);
  }
  return true;
}
}  // namespace eq::stream
