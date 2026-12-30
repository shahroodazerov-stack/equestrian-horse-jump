#include "render/bounced.h"
#include "core/jobs.h"
#include "core/profile.h"

namespace eq::render {
namespace {
constexpr f32 kPi = 3.14159265f;
Vec3 fold(const Bounced::Point& p, Vec3 n) {
  const f32 l = luminance(p.mean), up = 1.5f * n.y * n.y - .5f; const Vec3 v = p.mean * (1 + (l > 0 ? (p.x * n.x + p.z * n.z) / l : 0)) + p.up * n.y + p.tall * up;
  return {max(0.f, v.x), max(0.f, v.y), max(0.f, v.z)};
}
// All of it is a sum of light, so what lies between two points is a mean of them.
void put(Bounced::Point& to, const Bounced::Point& p, f32 w) { to.mean += p.mean * w; to.up += p.up * w; to.tall += p.tall * w; to.x += p.x * w; to.z += p.z * w; }
Vec3 way(const Bounced::Point& p) { const f32 l = luminance(p.mean); return l > 0 ? Vec3{p.x, luminance(p.up), p.z} / l : Vec3{}; }
u16 half(f32 v) { // never infinite, never below nothing's smallest
  v = clamp(v, -65000.f, 65000.f);
  const u32 b = bitCast<u32>(v), sign = b >> 16 & 0x8000; const i32 e = i32(b >> 23 & 255) - 112;
  if (e <= 0) return u16(sign);
  return u16(sign | min(0x7bffu, (u32(e) << 10 | (b >> 13 & 1023)) + (b >> 12 & 1)));
}
} // namespace

Vec3 Bounced::Grid::place(u32 i, u32 j, u32 k) const {
  const f32 t = ny > 1 ? f32(j) / f32(ny - 1) : 0;
  return {lo.x + step * f32(i), lo.y + high * t * t, lo.z + step * f32(k)};
}
Bounced::Point Bounced::Grid::between(Vec3 p) const {
  const f32 q[3] = {clamp((p.x - lo.x) / step, 0.f, f32(nx - 1)), f32(ny - 1) * sqrt(clamp((p.y - lo.y) / high, 0.f, 1.f)), clamp((p.z - lo.z) / step, 0.f, f32(nz - 1))};
  const u32 n[3] = {nx, ny, nz}; u32 at_[3]; f32 f[3];
  for (int a = 0; a < 3; a++) at_[a] = min(u32(q[a]), n[a] > 1 ? n[a] - 2 : 0u), f[a] = q[a] - f32(at_[a]);
  Point sums, out; f32 sum = 0;
  for (u32 c = 0; c < 8; c++) {
    const u32 x = c & 1, y = c >> 1 & 1, z = c >> 2; const f32 w = (x ? f[0] : 1 - f[0]) * (y ? f[1] : 1 - f[1]) * (z ? f[2] : 1 - f[2]);
    if (w <= 0) continue;
    const Point& o = points[at(at_[0] + x, at_[1] + y, at_[2] + z)];
    if (!o.good) continue;
    put(sums, o, w); sum += w;
  }
  if (sum > 0) put(out, sums, 1 / sum), out.good = true;
  return out;
}
Vec3 Bounced::Grid::light(Vec3 p, Vec3 n) const { return fold(between(p), n); }

// A point inside a wall, or behind it, takes over what its neighbours say, or the light from outside would shine through at the foot of every wall.
void Bounced::Grid::heal() {
  std::vector<u32> bad; for (u32 i = 0; i < points.size(); i++) if (!points[i].good) bad.push_back(i);
  for (u32 round = 0; round < 8 && !bad.empty(); round++) {
    std::vector<std::pair<u32, Point>> now; std::vector<u32> rest;
    for (u32 q : bad) {
      const u32 i = q % nx, k = q / nx % nz, j = q / nx / nz;
      Point sums, o; o.good = true; u32 n = 0;
      auto ask = [&](i32 x, i32 y, i32 z) {
        if (x < 0 || y < 0 || z < 0 || x >= i32(nx) || y >= i32(ny) || z >= i32(nz)) return;
        const Point& p = points[at(u32(x), u32(y), u32(z))]; if (!p.good) return;
        put(sums, p, 1); n++;
      };
      ask(i32(i) - 1, i32(j), i32(k)); ask(i32(i) + 1, i32(j), i32(k)); ask(i32(i), i32(j), i32(k) - 1); ask(i32(i), i32(j), i32(k) + 1); ask(i32(i), i32(j) - 1, i32(k)); ask(i32(i), i32(j) + 1, i32(k));
      if (!n) { rest.push_back(q); continue; }
      put(o, sums, 1 / f32(n)); now.push_back({q, o});
    }
    for (const auto& [q, o] : now) points[q] = o;
    bad.swap(rest);
  }
}

Bounced::Point Bounced::look(Vec3 p, const Rays& things, Span<const Surface> surfaces, const Around& a, const Grid* before) const {
  Point sum; u32 behind = 0;
  auto take = [&](Vec3 seen, Vec3 d) { const f32 b = luminance(seen); sum.mean += seen; sum.up += seen * d.y; sum.tall += seen * (1.5f * d.y * d.y - .5f); sum.x += d.x * b; sum.z += d.z * b; };
  const f32 far = 400;
  for (const Vec3 d : ways_) {
    Vec3 seen{};
    const f32 floor = d.y < -1e-4f ? -p.y / d.y : kInfinity;
    const Rays::Hit h = things.nearest(p, d, min(far, floor));
    Vec3 x, n, colour; f32 glow = 0;
    if (h.triangle != Rays::none) {
      behind += h.behind && h.t < 6;
      const Surface& s = surfaces[h.triangle];
      x = p + d * h.t; n = things.normal(h.triangle); if (dot(n, d) > 0) n = -n;
      colour = s.colour; glow = s.glow;
    } else if (floor < far) {
      x = p + d * floor; x.y = 0; n = {0, 1, 0};
      colour = eq::abs(x.x) < a.ring.x && eq::abs(x.z) < a.ring.y ? a.ground : a.beyond;
    } else {
      if (a.sky) {
        const f32 u = (atan2(d.z, d.x) / (2 * kPi) + .5f) * f32(a.skyWide), v = (asin(clamp(d.y, -1.f, 1.f)) / kPi + .5f) * f32(a.skyTall);
        const f32* s = a.sky + 3 * (min(u32(max(0.f, v)), a.skyTall - 1) * a.skyWide + min(u32(max(0.f, u)), a.skyWide - 1));
        seen = {s[0], s[1], s[2]};
      }
      take(seen, d);
      continue;
    }
    if (glow < 0) { take(colour * -glow, d); continue; }
    x += n * .03f;
    Vec3 lit{};
    for (const Beam& b : a.beams) {
      const f32 c = dot(n, b.to); if (c <= 0) continue;
      const f32 up = b.top < kInfinity ? (b.to.y > .05f ? (b.top - x.y) / b.to.y : 0) : 600.f;
      if (up > .05f && things.blocked(x, x + b.to * up)) continue;
      lit += b.light * c;
    }
    if (a.lamps) { const auto l = a.lamps->irradiance(x, n); lit += l.alone + l.soft; }
    if (before) lit += before->light(x + n * .5f, n);
    seen = colour * (lit * (1 / kPi) + Vec3(glow));
    take(seen, d);
  }
  // The mean over all sides, times pi, is what an even light gives; the second harmonic weighs twice in it and the third five quarters.
  const f32 k = kPi / f32(ways_.size());
  return {sum.mean * k, sum.up * (2 * k), sum.tall * (1.25f * k), sum.x * 2 * k, sum.z * 2 * k, behind * 2 < ways_.size()};
}

void Bounced::build(const Rays& things, Span<const Surface> surfaces, const Around& a) {
  EQ_PROFILE("render.bounced");
  report_ = {};
  auto spread = [&](u32 n) { ways_.clear(); for (u32 i = 0; i < n; i++) { const f32 y = 1 - (2 * f32(i) + 1) / f32(n), r = sqrt(max(0.f, 1 - y * y)), t = f32(i) * 2.3999632f; ways_.push_back({r * cos(t), y, r * sin(t)}); } };
  Grid coarse; coarse.lo = a.lo; coarse.high = a.high; coarse.ny = max(2u, (a.ny + 1) / 2); coarse.step = a.step * 3;
  coarse.nx = (a.nx + 1) / 3 + 1; coarse.nz = (a.nz + 1) / 3 + 1;
  std::vector<Point> next(usize(coarse.nx) * coarse.ny * coarse.nz);
  spread(a.rays * 2);
  // What a point far under a roof sees counts for others too, so every round goes over all of them.
  const u32 coarseCount = u32(next.size());
  for (u32 round = 0; round + 1 < max(2u, a.bounces); round++) {
    const Grid* prev = round ? &coarse : nullptr;
    jobs::parallelFor(coarseCount, 16u, [&](u32 b, u32 e, u32) {
      for (u32 idx = b; idx < e; idx++) {
        const u32 i = idx % coarse.nx, k = (idx / coarse.nx) % coarse.nz, j = idx / (coarse.nx * coarse.nz);
        next[idx] = look(coarse.place(i, j, k), things, surfaces, a, prev);
      }
    });
    coarse.points = next; coarse.heal();
  }
  report_.traced += coarseCount * (max(2u, a.bounces) - 1);

  // The fine one: every second point is looked from. Between two that say the same nobody has to look.
  Grid& g = fine_; g.lo = a.lo; g.high = a.high; g.step = a.step; g.nx = a.nx; g.ny = a.ny; g.nz = a.nz; g.points.assign(usize(g.nx) * g.ny * g.nz, Point{});
  std::vector<u8> known(g.points.size(), 0);
  spread(a.rays);
  const u32 ex = (g.nx + 1u) / 2u, ez = (g.nz + 1u) / 2u, evenTotal = g.ny * ex * ez;
  jobs::parallelFor(evenTotal, 16u, [&](u32 b, u32 e, u32) {
    for (u32 idx = b; idx < e; idx++) {
      const u32 i = (idx % ex) * 2u, k = ((idx / ex) % ez) * 2u, j = idx / (ex * ez);
      const u32 q = g.at(i, j, k);
      g.points[q] = look(g.place(i, j, k), things, surfaces, a, &coarse);
      known[q] = 1;
    }
  });
  report_.traced += evenTotal;

  const u32 fineTotal = u32(g.points.size());
  const u32 fineGrain = 32u;
  ScratchScope sc;
  Span<u32> chunkTraced = sc.make<u32>(jobs::chunksOf(fineTotal, fineGrain));
  jobs::parallelFor(fineTotal, fineGrain, [&](u32 b, u32 e, u32 ch) {
    u32 tracedHere = 0;
    for (u32 idx = b; idx < e; idx++) {
      if (known[idx]) continue;
      const u32 i = idx % g.nx, k = (idx / g.nx) % g.nz, j = idx / (g.nx * g.nz);
      const u32 i0 = i & ~1u, k0 = k & ~1u, i1 = min(i0 + 2, (g.nx - 1) & ~1u), k1 = min(k0 + 2, (g.nz - 1) & ~1u);
      const Point* c[4] = {&g.points[g.at(i0, j, k0)], &g.points[g.at(i1, j, k0)], &g.points[g.at(i0, j, k1)], &g.points[g.at(i1, j, k1)]};
      f32 lo = kInfinity, hi = 0, turn = 0; bool good = true;
      for (const Point* p : c) { const f32 lum = luminance(p->mean); lo = min(lo, lum); hi = max(hi, lum); good = good && p->good; turn = max(turn, length(way(*p) - way(*c[0]))); }
      if (!good || hi > lo * 1.15f || turn > .2f) {
        g.points[idx] = look(g.place(i, j, k), things, surfaces, a, &coarse);
        known[idx] = 1;
        tracedHere++;
        continue;
      }
      const f32 u = i1 > i0 ? f32(i - i0) * .5f : 0, v = k1 > k0 ? f32(k - k0) * .5f : 0;
      Point& o = g.points[idx];
      const f32 share[4] = {(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v}; for (int q = 0; q < 4; q++) put(o, *c[q], share[q]); o.good = true;
    }
    chunkTraced[ch] = tracedHere;
  });
  for (u32 t : chunkTraced) report_.traced += t;
  report_.points = fineTotal;
  for (const Point& p : g.points) report_.hidden += !p.good;
  g.heal();

  // The light over the ring, from the knee to over the head of a rider.
  Point sums, ring; u32 n = 0;
  for (u32 j = 0; j < g.ny; j++) for (u32 k = 0; k < g.nz; k++) for (u32 i = 0; i < g.nx; i++) {
    const Vec3 p = g.place(i, j, k); if (p.y < .4f || p.y > 3.2f || eq::abs(p.x) > a.ring.x * .75f || eq::abs(p.z) > a.ring.y * .75f) continue;
    put(sums, g.points[g.at(i, j, k)], 1); n++;
  }
  if (n) put(ring, sums, 1 / f32(n));
  const Vec3 mean = ring.mean, side = way(ring);
  for (int c = 0; c < 3; c++) { report_.mean[c] = mean[c]; report_.way[c] = side[c]; if (mean[c] > 0) report_.up[c] = ring.up[c] / mean[c], report_.tall[c] = ring.tall[c] / mean[c]; }
  report_.darkest = kInfinity;
  const f32 own = max(1e-9f, luminance(mean));
  for (const Point& p : g.points) { const f32 b = luminance(p.mean) / own; report_.darkest = min(report_.darkest, b); report_.brightest = max(report_.brightest, b); }
}
void Bounced::pack(u16* rows) const {
  const usize n = fine_.points.size();
  for (usize i = 0; i < n; i++) {
    const Point& p = fine_.points[i]; const Vec3 w = way(p); u16 *a = rows + 4 * i, *b = a + 4 * n, *d = b + 4 * n;
    for (int c = 0; c < 3; c++) { const f32 by = 1 / max(1e-9f, report_.mean[c]); a[c] = half(min(p.mean[c] * by, 60.f)); b[c] = half(p.up[c] * by); d[c] = half(p.tall[c] * by); }
    a[3] = half(w.x); b[3] = half(w.z); d[3] = half(1);
  }
}
} // namespace eq::render
