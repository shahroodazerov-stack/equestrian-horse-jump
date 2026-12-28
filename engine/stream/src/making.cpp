#include "stream/making.h"
#include "core/jobs.h"
#include "core/profile.h"
#include "core/scalar.h"
#include <atomic>
#include <cmath>
namespace eq::stream {
namespace {
i32 down(f64 v) { return i32(floor(v)); }
i32 up(f64 v) { return i32(__builtin_ceil(v)); }
f64 ramp(f64 t, f64 a, f64 b) {
  const f64 v = max(0.0, min(1.0, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}
Allocator& heap() { return memory::heap(MemTag::Stream); }
// Some memory for as long as one of these functions runs. Too much for the scratch arena.
template <class T> struct Room {
  explicit Room(usize n) : all(heap().make<T>(n)) {}
  ~Room() { heap().free(all.data, all.bytes()); }
  Room(const Room&) = delete;
  Room& operator=(const Room&) = delete;
  T* operator()() const { return all.data; }
  T& operator[](usize i) const { return all.data[i]; }
  Span<T> all;
};
// Several threads may fill the same cell: the larger one stays.
template <class T> void raise(T& cell, T value) {
  std::atomic_ref<T> c(cell);
  T had = c.load(std::memory_order_relaxed);
  while (had < value && !c.compare_exchange_weak(had, value, std::memory_order_relaxed)) {}
}
}  // namespace

// --- The sky over a head ---------------------------------------------------------
Sky::Sky(Allocator& from, bool roofed) : from_(from), grid_(from.make<u8>(kWide * kWide * kHigh).data) {
  if (roofed) top_ = from.make<f32>(kWide * kWide).data;
}
Sky::~Sky() {
  from_.free(grid_, kWide * kWide * kHigh);
  if (top_) from_.free(top_, sizeof(f32) * kWide * kWide);
}
u32 Sky::solid() const {
  u32 n = 0;
  for (i32 i = 0; i < kWide * kWide * kHigh; i++) n += grid_[i];
  return n;
}
void Sky::add(const Shape& s, const f32 m[16]) {
  EQ_PROFILE("Sky: walls");
  Room<f64> at(usize(3) * s.count);
  f64 w[16];
  for (u32 i = 0; i < 16; i++) w[i] = m[i];
  jobs::parallelFor(s.count, 8192, [&](u32 from, u32 to, u32) {
    for (u32 i = from; i < to; i++) {
      const f64 x = s.points[3 * i], y = s.points[3 * i + 1], z = s.points[3 * i + 2], d = 1 / (w[3] * x + w[7] * y + w[11] * z + w[15]);
      f64* p = at() + 3 * i;
      p[0] = (w[0] * x + w[4] * y + w[8] * z + w[12]) * d;
      p[1] = (w[1] * x + w[5] * y + w[9] * z + w[13]) * d;
      p[2] = (w[2] * x + w[6] * y + w[10] * z + w[14]) * d;
    }
  });
  constexpr f64 half = kWide / 2;
  jobs::parallelFor(s.many / 3, 4096, [&](u32 from, u32 to, u32) {
    for (u32 i = from; i < to; i++) {
      const f64 *a = at() + 3 * s.corners[3 * i], *b = at() + 3 * s.corners[3 * i + 1], *c = at() + 3 * s.corners[3 * i + 2];
      if (!(a[1] >= 4 || b[1] >= 4 || c[1] >= 4)) continue;
      const f64 ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      const f64 nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx, area = sqrt(nx * nx + ny * ny + nz * nz) / 2;
      if (area < .35) continue;
      if (top_) {
        const i32 x0 = max(0, down(min(a[0], min(b[0], c[0])) / kCell + half)), x1 = min(kWide - 1, down(max(a[0], max(b[0], c[0])) / kCell + half));
        const i32 z0 = max(0, down(min(a[2], min(b[2], c[2])) / kCell + half)), z1 = min(kWide - 1, down(max(a[2], max(b[2], c[2])) / kCell + half));
        const f64 det = ex * fz - ez * fx;
        if (abs(det) > .05 * area)
          for (i32 q = x0; q <= x1; q++)
            for (i32 k = z0; k <= z1; k++) {
              const f64 x = (q + .5 - half) * kCell - a[0], z = (k + .5 - half) * kCell - a[2], u = (x * fz - z * fx) / det, v = (ex * z - ez * x) / det;
              if (u > -.02 && v > -.02 && u + v < 1.02) raise(top_[q + kWide * k], f32(a[1] + ey * u + fy * v));
            }
      }
      const i32 q = min(24, up(sqrt(max(ex * ex + ey * ey + ez * ez, fx * fx + fy * fy + fz * fz)) / (kCell * .8)));
      for (i32 u = 0; u <= q; u++)
        for (i32 v = 0; v <= q - u; v++) {
          const f64 k = (u + .33) / (q + 1), t = (v + .33) / (q + 1);
          if (k + t > 1) continue;
          const i32 x = down((a[0] + ex * k + fx * t) / kCell + half), y = down((a[1] + ey * k + fy * t) / kCell), z = down((a[2] + ez * k + fz * t) / kCell + half);
          if (x >= 0 && z >= 0 && y >= 0 && x < kWide && z < kWide && y < kHigh) std::atomic_ref<u8>(grid_[x + kWide * (z + kWide * y)]).store(1, std::memory_order_relaxed);
        }
    }
  });
}
void Sky::count(const f32* places, u32 many, bool sided, f32* open) const {
  EQ_PROFILE("Sky: over a head");
  // Twelve directions at three heights, weighted like light on a shoulder.
  constexpr u32 rays = 36;
  constexpr f64 half = kWide / 2, pi = 3.14159265358979323846;
  f64 reach[32], way[rays * 32 * 3], weigh[rays], total = 0;
  u32 steps = 0;
  for (f64 t = 3.4; t < 34; t += kCell * .8) reach[steps++] = t;
  constexpr f64 levels[3][2] = {{.62, .9}, {1.0, 1.1}, {1.42, .55}};
  for (u32 r = 0; r < rays; r++) {
    const f64 rise = levels[r / 12][0], turn = (r % 12 + .5 * (rise > .9 ? 1 : 0)) * pi / 6;
    weigh[r] = levels[r / 12][1], total += weigh[r];
    const f64 d[3] = {std::cos(turn) * std::cos(rise), std::sin(rise), std::sin(turn) * std::cos(rise)};
    for (u32 i = 0; i < steps; i++)
      for (u32 k = 0; k < 3; k++) way[3 * (r * steps + i) + k] = d[k] * reach[i];
  }
  // Every ray climbs, so above the highest thing that stands there is only sky.
  i32 tall = kHigh;
  const auto bare = [&](i32 y) {
    const u8* p = grid_ + kWide * kWide * y;
    for (i32 i = 0; i < kWide * kWide; i++)
      if (p[i]) return false;
    return true;
  };
  while (tall && bare(tall - 1)) tall--;
  constexpr f64 lows[6] = {.10, .22, .34, .46, .58, .72}, low = .42;
  jobs::parallelFor(many, 128, [&](u32 from, u32 to, u32) {
    for (u32 n = from; n < to; n++) {
      const f64 px = places[3 * n], py = places[3 * n + 1] + 1.2, pz = places[3 * n + 2];
      const auto meets = [&](f64 x, f64 y, f64 z, bool& out) {
        const i32 i = down((px + x) / kCell + half), j = down((py + y) / kCell), k = down((pz + z) / kCell + half);
        out = i < 0 || k < 0 || i >= kWide || k >= kWide || j >= tall;
        return !out && j >= 0 && grid_[i + kWide * (k + kWide * j)];
      };
      f64 seen = 0;
      if (down(py / kCell) >= tall) seen = total;
      else
        for (u32 r = 0; r < rays; r++) {
          bool hit = false, out = false;
          for (u32 i = r * steps; i < (r + 1) * steps && !hit && !out; i++) hit = meets(way[3 * i], way[3 * i + 1], way[3 * i + 2], out);
          if (!hit) seen += weigh[r];
        }
      f64 sky = seen / total;
      if (sided && sky < low) {
        u32 free = 0;
        const f64 at = std::atan2(-pz, -px);
        for (const f64 rise : lows)
          for (const f64 turn : {-.45, 0.0, .45}) {
            const f64 y = std::sin(rise), h = std::cos(rise), x = h * std::cos(at + turn), z = h * std::sin(at + turn);
            bool hit = false, out = false;
            for (u32 i = 0; i < steps && !hit && !out; i++) hit = meets(x * reach[i], y * reach[i], z * reach[i], out);
            if (!hit) free++;
          }
        sky = max(sky, low * free / 18);
      }
      open[n] = f32(sky);
    }
  });
}

// --- Sun and shade on a stand ----------------------------------------------------
Shaded shade(const Sunward& s, Span<const Corners> pools, Span<const Part> parts, u16* depth) {
  EQ_PROFILE("Stand: shade");
  const i32 size = i32(s.size);
  const f64 scale = size / 256.0, mid = size / 2.0;
  usize all = 0;
  for (const Corners& p : pools) all += p.count;
  Room<f32> seen(3 * all);
  Room<usize> first(pools.size());
  usize at = 0;
  for (usize i = 0; i < pools.size(); i++) {
    first[i] = at;
    f32* to = seen() + 3 * at;
    const f32* from = pools[i].points;
    at += pools[i].count;
    jobs::parallelFor(pools[i].count, 8192, [&](u32 b, u32 e, u32) {
      for (u32 k = b; k < e; k++) {
        const f64 x = from[3 * k], y = from[3 * k + 1], z = from[3 * k + 2];
        to[3 * k] = f32(mid + scale * (x * s.u[0] + y * s.u[1] + z * s.u[2]));
        to[3 * k + 1] = f32(mid + scale * (x * s.v[0] + y * s.v[1] + z * s.v[2]));
        to[3 * k + 2] = f32(32768 + 256 * (x * s.n[0] + y * s.n[1] + z * s.n[2]));
      }
    });
  }
  std::memset(depth, 0, sizeof(u16) * usize(size) * size);
  // Each chunk draws every triangle into its own rows.
  constexpr u32 band = 64;
  Room<u32> drawn(jobs::chunksOf(s.size, band));
  jobs::parallelFor(s.size, band, [&](u32 y0, u32 y1, u32 chunk) {
    for (const Part& part : parts) {
      const f32* pts = seen() + 3 * first[part.pool];
      for (u32 i = 0; i + 2 < part.many; i += 3) {
        const f32 *a = pts + 3 * part.corners[i], *b = pts + 3 * part.corners[i + 1], *c = pts + 3 * part.corners[i + 2];
        const f64 x = a[0], y = a[1], h = a[2], bx = b[0] - x, by = b[1] - y, cx = c[0] - x, cy = c[1] - y, area = bx * cy - by * cx;
        if (abs(area) < .16) continue;
        if (!chunk) drawn[0]++;
        const i32 head = max(i32(y0), up(min(y, min(y + by, y + cy)) - .5)), foot = min(i32(y1) - 1, down(max(y, max(y + by, y + cy)) - .5));
        if (head > foot) continue;
        const i32 left = max(0, up(min(x, min(x + bx, x + cx)) - .5)), right = min(size - 1, down(max(x, max(x + bx, x + cx)) - .5));
        const f64 du = cy / area, dv = -by / area, dh = b[2] - h, dk = c[2] - h;
        for (i32 j = head; j <= foot; j++) {
          const f64 t = j + .5 - y;
          f64 f = (left + .5 - x) * du - t * cx / area, k = (left + .5 - x) * dv + t * bx / area;
          bool inside = false;
          u16* row = depth + usize(j) * size;
          for (i32 l = left; l <= right; l++, f += du, k += dv) {
            if (f < 0 || k < 0 || f + k > 1) {
              if (inside) break;
              continue;
            }
            inside = true;
            const f64 d = min(65535.0, h + f * dh + k * dk);
            if (d > row[l]) row[l] = u16(d);
          }
        }
      }
    }
  });
  Shaded out{drawn[0], u32(all), 0};
  for (usize i = 0; i < pools.size(); i++) {
    const Corners& p = pools[i];
    const f32* pts = seen() + 3 * first[i];
    out.sheltered += jobs::parallelReduce(p.count, 8192, 0u, [&](u32 b, u32 e) {
      u32 behind = 0;
      for (u32 k = b; k < e; k++) {
        const i32 x = i32(pts[3 * k]), y = i32(pts[3 * k + 1]);
        const bool blocked = x >= 0 && y >= 0 && x < size && y < size && depth[usize(y) * size + x] > f64(pts[3 * k + 2]) + 146;
        const f64 wall = 1 - min(1.0, max(0.0, p.points[3 * k + 1] / 3.4)), under = max(0.0, -f64(p.normals[3 * k + 1]));
        const f64 left = (blocked ? (s.night ? .92 : .84) : 1) * (1 - .23 * wall - .16 * under);
        for (u32 q = 0; q < 3; q++) p.colours[3 * k + q] = f32(p.colours[3 * k + q] * left);
        behind += blocked;
      }
      return behind;
    }, [](u32 a, u32 b) { return a + b; });
  }
  return out;
}
f64 covered(const Sunward& s, const u16* depth, f64 x, f64 y, f64 z) {
  const i32 size = i32(s.size);
  const f64 scale = size / 256.0, col = size / 2.0 + scale * (x * s.u[0] + y * s.u[1] + z * s.u[2]) - .5, row = size / 2.0 + scale * (x * s.v[0] + y * s.v[1] + z * s.v[2]) - .5;
  const i32 i = down(col), j = down(row);
  if (i < 0 || j < 0 || i + 1 >= size || j + 1 >= size) return 0;
  const f64 limit = 32768 + 256 * (x * s.n[0] + y * s.n[1] + z * s.n[2]) + 146, f = col - i, t = row - j;
  const u16* k = depth + i + usize(j) * size;
  const f64 a = (1 - f) * (k[0] > limit) + f * (k[1] > limit), b = (1 - f) * (k[size] > limit) + f * (k[size + 1] > limit);
  return a * (1 - t) + b * t;
}

// --- What the walls give back -------------------------------------------------------
namespace {
constexpr i32 kStorey = 56;
constexpr f64 kSpan = 22;
constexpr u32 kSteps = 80;
struct Ray {
  i32 cell[kSteps];
  f32 weight[kSteps];
  u32 steps = 0;
};
u32 lit(f64 r, f64 g, f64 b) {
  const auto part = [](f64 v) { return u32(max(0.0, min(255.0, v * 192 + .5))); };
  return 0x1000000u | part(r) << 16 | part(g) << 8 | part(b);
}
// Rays over half a ball round each of the six directions, thicker where they count more. The walk visits each cell that is
// crossed. Every wall uses the same, because only the way counts, not where it begins.
void cast(Span<Ray> rays, u32 each, i64 row) {
  for (u32 axis = 0; axis < 6; axis++)
    for (u32 i = 0; i < each; i++) {
      const f64 r = std::sqrt((i + .5) / each), a = i * 2.399963229728653 + .441, side = std::sqrt(1 - r * r) * (axis % 2 ? -1 : 1);
      f64 d[3];
      for (u32 k = 0, n = 0; k < 3; k++) d[k] = k == axis >> 1 ? side : n++ ? r * std::sin(a) : r * std::cos(a);
      f64 step[3], next[3];
      i64 pitch[3] = {1, row * row, row};
      for (u32 k = 0; k < 3; k++) {
        step[k] = 1 / abs(d[k]), next[k] = .5 * step[k];
        pitch[k] *= d[k] > 0 ? 1 : d[k] < 0 ? -1 : 0;
      }
      Ray& ray = rays[axis * each + i];
      ray.steps = 0;
      for (i64 cell = 0;;) {
        const u32 j = next[0] < next[1] ? (next[0] < next[2] ? 0 : 2) : (next[1] < next[2] ? 1 : 2);
        const f64 t = next[j];
        if (t >= kSpan || ray.steps == kSteps) break;
        next[j] += step[j];
        cell += pitch[j];
        const f64 w = 1 - t / kSpan;
        ray.cell[ray.steps] = i32(cell);
        ray.weight[ray.steps++] = f32(w * w * (3 - 2 * w));
      }
    }
}
// What has been gathered once stays for the neighbours. Two threads may work the same out; they get the same.
struct Known {
  explicit Known(u32 want) : mask(want - 1), all(want) {}
  static u32 roomFor(u32 vertices) {
    u32 n = 1u << 14;
    while (n < 2 * vertices && n < 1u << 21) n *= 2;
    return n;
  }
  static u32 mix(u32 k) { return k * 2654435761u >> 7; }
  bool find(u32 key, u32& value) const {
    for (u32 i = mix(key), n = 0; n < 8; i++, n++) {
      const u64 v = std::atomic_ref<u64>(all[i & mask]).load(std::memory_order_relaxed);
      if (u32(v >> 32) == key + 1) return value = u32(v), true;
      if (!v) return false;
    }
    return false;
  }
  void put(u32 key, u32 value) {
    for (u32 i = mix(key), n = 0; n < 8; i++, n++) {
      u64 had = 0;
      if (std::atomic_ref<u64>(all[i & mask]).compare_exchange_strong(had, u64(key + 1) << 32 | value, std::memory_order_relaxed) || u32(had >> 32) == key + 1) return;
    }
  }
  u32 count() const {
    u32 n = 0;
    for (u64 v : all.all) n += v != 0;
    return n;
  }
  u32 mask;
  Room<u64> all;
};
}  // namespace

Bounced bounce(const Bounce& b, const u16* depth, Span<const Corners> pools, Span<const Part> parts, const f32* tiles, u8* riding) {
  EQ_PROFILE("Stand: light of its walls");
  const i32 row = i32(b.row), half = row / 2, limit = half - i32(kSpan) - 2;
  const i64 layer = i64(row) * row, whole = layer * kStorey;
  const auto address = [&](i32 x, i32 y, i32 z) { return i64(x + half) + i64(row) * (z + half) + y * layer; };
  Room<u32> volume{usize(whole)};
  Bounced out{};
  const bool night = b.sun.night, soft = b.soft;
  for (const Part& part : parts) {
    const Corners& pool = pools[part.pool];
    out.faces += jobs::parallelReduce(part.many / 3, 2048, 0u, [&](u32 from, u32 to) {
      u32 faces = 0;
      for (u32 i = from; i < to; i++) {
        const u32 *q = part.corners + 3 * i;
        const f32 *a = pool.points + 3 * q[0], *l = pool.points + 3 * q[1], *m = pool.points + 3 * q[2];
        const f64 e[3] = {f64(l[0]) - a[0], f64(l[1]) - a[1], f64(l[2]) - a[2]}, f[3] = {f64(m[0]) - a[0], f64(m[1]) - a[1], f64(m[2]) - a[2]};
        f64 n[3] = {e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]};
        const f64 ax = abs(n[0]), ay = abs(n[1]), az = abs(n[2]);
        const u32 k = ax > ay ? (ax > az ? 0 : 2) : (ay > az ? 1 : 2), u = (k + 1) % 3, v = (k + 2) % 3;
        const f64 area = n[k];
        if (abs(area) < .52) continue;
        faces++;
        const f64 x = a[u], y = a[v], h = a[k], bx = e[u], by = e[v], bh = e[k], cx = f[u], cy = f[v], ch = f[k];
        const i32 x0 = up(x + min(0.0, min(bx, cx)) - .5), x1 = down(x + max(0.0, max(bx, cx)) - .5), y0 = up(y + min(0.0, min(by, cy)) - .5), y1 = down(y + max(0.0, max(by, cy)) - .5);
        if (x0 > x1 || y0 > y1) continue;
        const f64 length = 1 / sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
        for (f64& w : n) w *= length;
        const f64 key = (night ? .43 : soft ? .74 : 1.28) * max(0.0, n[0] * b.to[0] + n[1] * b.to[1] + n[2] * b.to[2]), fill = night ? .21 : .28 + .12 * n[1];
        f64 colour[3];
        for (u32 c = 0; c < 3; c++) colour[c] = (f64(pool.colours[3 * q[0] + c]) + pool.colours[3 * q[1] + c] + pool.colours[3 * q[2] + c]) / 3;
        for (i32 g = x0; g <= x1; g++)
          for (i32 d = y0; d <= y1; d++) {
            const f64 s = ((g + .5 - x) * cy - (d + .5 - y) * cx) / area, t = ((d + .5 - y) * bx - (g + .5 - x) * by) / area;
            if (s < 0 || t < 0 || s + t > 1) continue;
            i32 p[3];
            p[u] = g, p[v] = d, p[k] = down(h + s * bh + t * ch);
            if (p[1] < 0 || p[1] >= kStorey || abs(p[0]) > limit || abs(p[2]) > limit) continue;
            const f64 beam = key > 0 ? key * (1 - covered(b.sun, depth, p[0] + .5, p[1] + .5, p[2] + .5)) : 0;
            // A thin board lies in one cell with both sides. The lit one stays, whichever came first.
            raise(volume[usize(address(p[0], p[1], p[2]))], lit(colour[0] * (fill + beam * b.sky[0]), colour[1] * (fill + beam * b.sky[1]), colour[2] * (fill + beam * b.sky[2])));
          }
      }
      return faces;
    }, [](u32 x, u32 y) { return x + y; });
  }
  out.occupied = jobs::parallelReduce(u32(whole), 1u << 16, 0u, [&](u32 from, u32 to) {
    u32 n = 0;
    for (u32 i = from; i < to; i++) n += volume[i] != 0;
    return n;
  }, [](u32 x, u32 y) { return x + y; });

  const u32 each = b.rays;
  Room<Ray> rays(6 * each);
  cast(rays.all, each, row);
  const u32 ground = lit(b.ground[0], b.ground[1], b.ground[2]);
  u32 most = 0;
  for (const Corners& p : pools) most += p.count;
  Known known(Known::roomFor(most));
  const auto gather = [&](i64 origin, u32 axis) {
    const u32 key = u32(origin * 6 + axis);
    u32 rgb = 0;
    if (known.find(key, rgb)) return rgb;
    f64 ao = 0, r = 0, g = 0, l = 0;
    for (u32 q = axis * each; q < (axis + 1) * each; q++) {
      const Ray& ray = rays[q];
      for (u32 i = 0; i < ray.steps; i++) {
        const i64 cell = origin + ray.cell[i];
        if (cell >= whole) break;
        const u32 value = cell < 0 ? ground : volume[usize(cell)];
        if (!value) continue;
        const f64 w = ray.weight[i];
        ao += w, r += w * (value >> 16 & 255), g += w * (value >> 8 & 255), l += w * (value & 255);
        break;
      }
    }
    const f64 inv = 1.0 / each, open = 1 - .87 * ao * inv, scale = inv * .91 / 192;
    rgb = lit(open + scale * r, open + scale * g, open + scale * l);
    known.put(key, rgb);
    return rgb;
  };
  for (const Corners& p : pools)
    out.vertices += jobs::parallelReduce(p.count, 2048, 0u, [&](u32 from, u32 to) {
      u32 touched = 0;
      for (u32 i = from; i < to; i++) {
        const f64 x = p.points[3 * i], y = p.points[3 * i + 1], z = p.points[3 * i + 2];
        if (abs(x) > limit - 1 || abs(z) > limit - 1 || y >= kStorey - 2 || y < -.25) continue;
        f64 n[3] = {p.normals[3 * i], p.normals[3 * i + 1], p.normals[3 * i + 2]};
        const f64 long_ = n[0] * n[0] + n[1] * n[1] + n[2] * n[2];
        if (!(long_ > 0)) continue;
        for (f64& w : n) w /= sqrt(long_);
        const i64 origin = address(down(x + 1.05 * n[0]), max(0, down(y + 1.05 * n[1])), down(z + 1.05 * n[2]));
        f64 tint[3] = {};
        for (u32 axis = 0; axis < 3; axis++) {
          const f64 w = n[axis] * n[axis];
          const u32 f = w < .025 ? 0 : gather(origin, 2 * axis + (n[axis] < 0));
          for (u32 c = 0; c < 3; c++) tint[c] += w < .025 ? w : w * (f >> (16 - 8 * c) & 255) / 192;
        }
        const f64 straight = night ? 0 : max(0.0, n[0] * b.to[0] + n[1] * b.to[1] + n[2] * b.to[2]) * (1 - covered(b.sun, depth, x, y, z));
        const f64 much = (night ? .66 : .78) / (1 + (soft ? 1.2 : 2.8) * straight);
        for (u32 c = 0; c < 3; c++) p.colours[3 * i + c] = f32(p.colours[3 * i + c] * (1 + much * (tint[c] - 1)));
        touched++;
      }
      return touched;
    }, [](u32 x, u32 y) { return x + y; });
  out.probes = known.count();
  if (!b.footing) return out;

  // The same for the pair in the ring: what the walls change of the light of an open field, every two metres.
  constexpr u32 fine = 28;
  Room<Ray> around(6 * fine);
  cast(around.all, fine, row);
  const auto encode = [](f64 v) { return u8(i32(floor(160 * min(1.55, 1 + v) + .5))); };
  jobs::parallelFor(kRidingZ, 4, [&](u32 from, u32 to, u32) {
    for (u32 z = from; z < to; z++)
      for (u32 y = 0; y < kRidingY; y++)
        for (u32 x = 0; x < kRidingX; x++) {
          const i64 origin = 2 * i64(x) - 46 + half + (2 * i64(z) - 62 + half) * row + 2 * y * layer;
          for (u32 axis = 0; axis < 6; axis++) {
            f64 r = 0, g = 0, l = 0;
            for (u32 q = axis * fine; q < (axis + 1) * fine; q++) {
              const Ray& ray = around[q];
              for (u32 j = 0; j < ray.steps; j++) {
                const i64 cell = origin + ray.cell[j];
                const f64 w = ray.weight[j];
                if (cell < 0) {
                  const f64 dark = tiles[cell + layer] * w;
                  r += dark * .75, g += dark * .69, l += dark * .56;
                  break;
                }
                const u32 c = cell < whole ? volume[usize(cell)] : 0;
                if (!c) continue;
                r += w * ((c >> 16 & 255) * (.94 / 192) - .71), g += w * ((c >> 8 & 255) * (.94 / 192) - .71), l += w * ((c & 255) * (.94 / 192) - .71);
                break;
              }
            }
            u8* to_ = riding + 4 * (x + kRidingX * (y + kRidingY * (axis + 6 * z)));
            to_[0] = encode(r / fine), to_[1] = encode(g / fine), to_[2] = encode(l / fine), to_[3] = 255;
          }
        }
  });
  return out;
}

// --- The air between the beams ------------------------------------------------------
void air(const Sunward& s, const u16* depth, const f64 sun[3], Span<const Crown> crowns, u8* out) {
  EQ_PROFILE("Air: beams");
  constexpr f64 w = kAirX, h = kAirY, d = kAirZ;
  f64 edges[kAirX], falls[kAirY];
  for (u32 i = 0; i < kAirX; i++) edges[i] = 1 - ramp(abs(i + .5 - w * .5), w * .5 - 12, w * .5 - .5);
  for (u32 i = 0; i < kAirY; i++) falls[i] = (.28 + .72 * std::exp(-(i + .5) / 12)) * (1 - ramp(i + .5, 21, h - .5));
  const auto whole = [](f64 v) { return u8(floor(v + .5)); };
  jobs::parallelFor(kAirZ, 4, [&](u32 from, u32 to, u32) {
    for (u32 l = from; l < to; l++) {
      const f64 z = l + .5 - d * .5, edge = 1 - ramp(abs(z), d * .5 - 12, d * .5 - .5);
      u8* p = out + usize(2) * kAirX * kAirY * l;
      for (u32 j = 0; j < kAirY; j++) {
        const f64 y = j + .5, thick = 255 * falls[j] * edge;
        for (u32 i = 0; i < kAirX; i++, p += 2) {
          const f64 x = i + .5 - w * .5, all = thick * edges[i];
          // Four points turned against the grid soften thin beams.
          const f64 dark = .25 * (covered(s, depth, x - .25, y - .25, z - .25) + covered(s, depth, x + .25, y - .25, z + .25) + covered(s, depth, x + .25, y + .25, z - .25) + covered(s, depth, x - .25, y + .25, z + .25));
          p[0] = whole(all * (1 - dark)), p[1] = whole(all);
        }
      }
    }
    if (!(sun[1] > 0)) return;
    const f64 u = sun[0] / sun[1], v = sun[2] / sun[1];
    for (const Crown& q : crowns) {
      const f64 rx = std::hypot(q.w, u * q.height), rz = std::hypot(q.w, v * q.height), cx = q.x + w * .5 - .5, cz = q.z + d * .5 - .5;
      for (u32 j = 0; j < kAirY && j + .5 < q.y + q.height; j++) {
        const f64 y = j + .5 - q.y;
        const i32 x0 = max(0, up(cx + y * u - rx)), x1 = min(i32(kAirX) - 1, down(cx + y * u + rx)), z0 = max(i32(from), up(cz + y * v - rz)), z1 = min(i32(to) - 1, down(cz + y * v + rz));
        for (i32 l = z0; l <= z1; l++)
          for (i32 i = x0; i <= x1; i++) {
            u8& cell = out[2 * ((usize(l) * kAirY + j) * kAirX + i)];
            if (!cell) continue;
            const f64 x = i - cx, z = l - cz, b = (x * sun[0] + z * sun[2]) * q.r + y * sun[1] * q.h, r = b * b - q.a * ((x * x + z * z) * q.r + y * y * q.h - 1);
            if (r <= 0) continue;
            const f64 half = sqrt(r), path = max(0.0, half - max(b, -half)) / sqrt(q.a);
            cell = whole(cell * std::exp(-.96 * path));
          }
      }
    }
  });
}

// --- The feet of a fence --------------------------------------------------------------
namespace {
// Which cells of a box are filled. Only the blocks of 8 x 8 x 8 that something stands in take memory: a yard with four
// fences is 60 metres long and nearly all air, and as one box of cells it took 700 MB.
class Filled {
 public:
  Filled(i32 w, i32 h, i32 d) : W(w), H(h), D(d), across_(usize(w + 7) >> 3), plane_(across_ * (usize(h + 7) >> 3)), of_(plane_ * (usize(d + 7) >> 3)) {}
  ~Filled() {
    if (cells_) heap().free(cells_, bytes_);
  }
  Filled(const Filled&) = delete;
  Filled& operator=(const Filled&) = delete;
  // First every place is named, by any core, then there is room, and then they are named again and filled.
  void name(i32 x, i32 y, i32 z) {
    u32& b = of_[block(x, y, z)];
    if (!std::atomic_ref<u32>(b).load(std::memory_order_relaxed)) std::atomic_ref<u32>(b).store(1, std::memory_order_relaxed);
  }
  void room() {
    u32 n = 0;
    for (usize i = 0; i < of_.all.count; i++)
      if (of_[i]) of_[i] = ++n;
    bytes_ = usize(n) * 512;
    if (!n) return;
    cells_ = static_cast<u8*>(heap().alloc(bytes_, 16));
    std::memset(cells_, 0, bytes_);
  }
  void fill(i32 x, i32 y, i32 z) { std::atomic_ref<u8>(row(x, y, z)[x & 7]).store(1, std::memory_order_relaxed); }
  // The eight cells beginning at x & ~7, or nothing.
  u8* row(i32 x, i32 y, i32 z) const {
    const u32 b = of_[block(x, y, z)];
    return b ? cells_ + (usize(b) - 1) * 512 + (z & 7) * 64 + (y & 7) * 8 : nullptr;
  }
  bool operator()(i32 x, i32 y, i32 z) const {
    const u8* r = row(x, y, z);
    return r && r[x & 7];
  }
  const i32 W, H, D;

 private:
  usize block(i32 x, i32 y, i32 z) const { return usize(x >> 3) + across_ * usize(y >> 3) + plane_ * usize(z >> 3); }
  usize across_, plane_, bytes_ = 0;
  Room<u32> of_;
  u8* cells_ = nullptr;
};
}  // namespace
u32 fenceDepth(const Shape& s, const f32* normals, f32* colours, f32* feet, u32 room) {
  EQ_PROFILE("Fence: corners in the shade");
  constexpr f64 scale = 32;
  const f32* x = s.points;
  if (!s.count) return 0;
  f64 least[3] = {x[0], x[1], x[2]}, most[3] = {x[0], x[1], x[2]};
  for (u32 i = 0; i < 3 * s.count; i++) least[i % 3] = min(least[i % 3], f64(x[i])), most[i % 3] = max(most[i % 3], f64(x[i]));
  const i32 W = up((most[0] - least[0]) * scale) + 2, H = up((most[1] - least[1]) * scale) + 2, D = up((most[2] - least[2]) * scale) + 2;
  Filled cells(W, H, D);
  const f64 o[3] = {1 - least[0] * scale, 1 - least[1] * scale, 1 - least[2] * scale};
  for (u32 pass = 0; pass < 2; pass++) {
   if (pass) cells.room();
   jobs::parallelFor(s.many / 3, 512, [&](u32 from, u32 to, u32) {
    for (u32 t = from; t < to; t++) {
      // In rows from the corner that lies opposite the longest side, so narrow triangles have few.
      u32 a = 3 * s.corners[3 * t], b = 3 * s.corners[3 * t + 1], d = 3 * s.corners[3 * t + 2];
      const auto far = [&](u32 p, u32 q) {
        const f64 u = f64(x[p]) - x[q], v = f64(x[p + 1]) - x[q + 1], w = f64(x[p + 2]) - x[q + 2];
        return u * u + v * v + w * w;
      };
      const f64 ab = far(a, b), ad = far(a, d), bd = far(b, d);
      if (ab > bd && ab >= ad) { const u32 k = a; a = d, d = k; }
      else if (ad > bd) { const u32 k = a; a = b, b = k; }
      const f64 ax = o[0] + x[a] * scale, ay = o[1] + x[a + 1] * scale, az = o[2] + x[a + 2] * scale;
      const f64 ux = (f64(x[b]) - x[a]) * scale, uy = (f64(x[b + 1]) - x[a + 1]) * scale, uz = (f64(x[b + 2]) - x[a + 2]) * scale;
      const f64 vx = (f64(x[d]) - x[b]) * scale, vy = (f64(x[d + 1]) - x[b + 1]) * scale, vz = (f64(x[d + 2]) - x[b + 2]) * scale;
      const f64 span = sqrt(vx * vx + vy * vy + vz * vz);
      if (!(span > 0)) continue;
      const f64 n0 = uy * vz - uz * vy, n1 = uz * vx - ux * vz, n2 = ux * vy - uy * vx, area = sqrt(n0 * n0 + n1 * n1 + n2 * n2);
      const i32 rows = max(1, up(area * 1.45 / span));
      for (i32 i = 0; i <= rows; i++) {
        const f64 g = f64(i) / rows, px = ax + g * ux, py = ay + g * uy, pz = az + g * uz;
        const i32 cols = max(1, up(span * g * 1.45));
        for (i32 k = 0; k <= cols; k++) {
          const f64 f = k * g / cols;
          const i32 cx = down(px + f * vx), cy = down(py + f * vy), cz = down(pz + f * vz);
          if (cx < 0 || cy < 0 || cz < 0 || cx >= W || cy >= H || cz >= D) continue;
          pass ? cells.fill(cx, cy, cz) : cells.name(cx, cy, cz);
        }
      }
    }
   });
  }
  u32 found = 0;
  const i32 low = min(H, up(o[1] + .26 * scale));
  // The lowest in each column, looked for along the rows as they lie in memory.
  Room<i16> lowest{usize(W + 7)};
  for (i32 z = 0; z < D; z++) {
    for (i32 i = 0; i < W; i++) lowest[i] = -1;
    bool any = false;
    for (i32 y = low - 1; y >= 0; y--) {
      for (i32 i = 0; i < W; i += 8) {
        const u8* c = cells.row(i, y, z);
        u64 eight = 0;
        if (c) std::memcpy(&eight, c, 8);
        if (!eight) continue;
        any = true;
        for (i32 k = 0; k < 8; k++)
          if (c[k]) lowest[i + k] = i16(y);
      }
    }
    if (!any) continue;
    for (i32 i = 0; i < W; i++) {
      if (lowest[i] < 0) continue;
      if (found < room) feet[3 * found] = f32((i + .5 - o[0]) / scale), feet[3 * found + 1] = f32(max(0.0, (lowest[i] - o[1]) / scale)), feet[3 * found + 2] = f32((z + .5 - o[2]) / scale);
      found++;
    }
  }
  const f64 ring = std::sqrt(3.0) * .5, cs[6] = {1, .5, -.5, -1, -.5, .5}, sn[6] = {0, ring, ring, 0, -ring, -ring};
  const auto blocked = [&](f64 u, f64 v, f64 w) { return u >= 0 && v >= 0 && w >= 0 && u < W && v < H && w < D && cells(i32(u), i32(v), i32(w)); };
  jobs::parallelFor(s.count, 2048, [&](u32 from, u32 to, u32) {
    for (u32 i = 3 * from; i < 3 * to; i += 3) {
      const f64 px = o[0] + x[i] * scale, py = o[1] + x[i + 1] * scale, pz = o[2] + x[i + 2] * scale, nx = normals[i], ny = normals[i + 1], nz = normals[i + 2];
      const bool flat = abs(ny) > .82;
      const f64 r = flat ? sqrt(nx * nx + ny * ny) : sqrt(nx * nx + nz * nz);
      if (!(r > 0)) continue;
      const f64 tx = (flat ? -ny : nz) / r, ty = flat ? nx / r : 0, tz = flat ? 0 : -nx / r, bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      f64 much = 0;
      for (u32 k = 0; k < 6; k++) {
        const f64 dx = nx * 1.68 + (cs[k] * tx + sn[k] * bx) * 1.94, dy = ny * 1.68 + (cs[k] * ty + sn[k] * by) * 1.94, dz = nz * 1.68 + (cs[k] * tz + sn[k] * bz) * 1.94;
        if (blocked(px + dx, py + dy, pz + dz)) much++;
        else if (blocked(px + dx * 1.75, py + dy * 1.75, pz + dz * 1.75)) much += .61;
        else if (blocked(px + dx * 2.65, py + dy * 2.65, pz + dz * 2.65)) much += .29;
      }
      const f64 dark = .078 * much + .23 * max(0.0, 1 - x[i + 1] / .18);
      colours[i] = f32(colours[i] * (1 - dark)), colours[i + 1] = f32(colours[i + 1] * (1 - .974 * dark)), colours[i + 2] = f32(colours[i + 2] * (1 - .905 * dark));
    }
  });
  return min(found, room);
}

// --- The way of a camera beside the horse --------------------------------------------
void passing(const Passing& p, f32* out) {
  EQ_PROFILE("Camera: what stands beside the way");
  constexpr i32 fine = 4, W = 360, H = 480;
  // Chest, head and rider, then belly, quarters and knees: metres before the middle of the horse, above his ground, and what each counts.
  constexpr f64 body[6][3] = {{.85, 1.4, 1}, {1.95, 2.05, 1}, {.12, 2.2, 1}, {.1, 1.1, .35}, {-.8, 1.25, .35}, {.9, .75, .35}};
  const auto solid = [&](f64 x, f64 y, f64 z) {
    const i32 i = down((x + 45) * fine), j = down((z + 60) * fine), k = down(y * 4);
    return i >= 0 && j >= 0 && i < W && j < H && k >= 0 && k < 32 && (p.bits[j * W + i] >> k & 1);
  };
  const auto look = [&](u32 metre, u32 way) {
    const f64 *l = p.line + 6 * metre, *w = p.ways + 3 * way, s = std::sin(l[2]), c = std::cos(l[2]), dx = s, dz = -c, y = p.high + l[3] + w[1];
    const f64 cr = std::cos(l[5]), sr = std::sin(l[5]);
    f64 sum = 0;
    for (const f64 side : p.beside) {
      const f64 x = l[0] - dz * side, z = -l[1] + dx * side, d = p.ahead + l[4] + w[2] + w[0] * cr, r = w[0] * sr, lx = x + dx * d - dz * r, lz = z + dz * d + dx * r;
      bool hit = false;
      for (i32 a = -1; a <= 1 && !hit; a++)
        for (i32 b = -1; b <= 1 && !hit; b++) hit = solid(lx + a * p.skin, y + b * p.skin, lz) || solid(lx, y + b * p.skin, lz + a * p.skin);
      sum += hit;
      const f64 wall = min(p.half + 1 - abs(lx), min(lz + (p.north + 1), p.south + 1 - lz));
      if (wall < p.room) sum += min(1.0, .4 * (p.room - wall));
      for (const auto& q : body) {
        const f64 px = x + dx * q[0], pz = z + dz * q[0], ux = px - lx, uy = q[1] - y, uz = pz - lz, far = sqrt(ux * ux + uy * uy + uz * uz);
        for (f64 t = 0; t < far - .7; t += .2) {
          const f64 e = t / far;
          if (!solid(lx + ux * e, y + uy * e, lz + uz * e)) continue;
          sum += q[2] / 4.05 * (1 + max(0.0, 1 - t / p.clear));
          break;
        }
      }
    }
    return f32(sum / 3);
  };
  const u32 m = p.metres, n = p.ways_;
  jobs::parallelFor(m, 16, [&](u32 from, u32 to, u32) {
    for (u32 i = from; i < to; i++) out[i * n] = look(i, 0);
  });
  jobs::parallelFor(m, 8, [&](u32 from, u32 to, u32) {
    for (u32 i = from; i < to; i++) {
      // Nobody has to look further where nothing is in the way for some strides.
      bool near = false;
      for (u32 j = i > 14 ? i - 14 : 0; j <= min(m - 1, i + 14) && !near; j++) near = out[j * n] > .05f;
      for (u32 k = 1; k < n; k++) out[i * n + k] = near ? look(i, k) : out[i * n];
    }
  });
}
}  // namespace eq::stream
