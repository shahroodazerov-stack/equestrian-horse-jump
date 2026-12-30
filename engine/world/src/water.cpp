#include "world/water.h"
#include "core/jobs.h"
#include "core/profile.h"

namespace eq::world {
namespace {
constexpr f32 kD = Water::kCell;
constexpr f32 kDt = 1.f / 120.f;
constexpr f32 kG = 9.81f;
constexpr f32 kDry = .012f;

EQ_INLINE i32 cellOf(i32 i, i32 j) { return (j & Water::kWrap) * Water::kSize + (i & Water::kWrap); }
EQ_INLINE f32 within(f32 x, f32 lo, f32 hi) { return clamp(x, lo, hi); }
EQ_INLINE f32 bump(f32 q) { return q < 1.f ? (1.f - q) * (1.f - q) * (1.f + 2.f * q) : 0.f; }
}  // namespace

void Water::still() {
  for (i32 k = 0; k < kAll; k++) high[k] = u[k] = w[k] = foam[k] = 0.f;
  now = before = 0;
  splashed = 0;
  drag = 0.f;
  for (i32 i = 0; i < kThings; i++) held[i] = 0.f;
}

void Water::step() {
  EQ_PROFILE("world: water");
  splashed = 0;
  drag = 0.f;
  const i32 count = clamp(now, 0, kThings);

  // 1. The things in it, one by one.
  for (i32 i = 0; i < count; i++) {
    const WaterThing& t = thing[i];
    const bool known = i < before;
    const WaterThing& o = known ? was[i] : t;
    const f32 vx = (t.x - o.x) / kDt, vv = (t.v - o.v) / kDt, vy = (t.low - o.low) / kDt;
    const i32 ci = i32((t.x - f32(x0) * kD) / kD), cj = i32((t.v - f32(v0) * kD) / kD);
    if (ci < 3 || cj < 3 || ci > kSize - 4 || cj > kSize - 4 || vx * vx + vv * vv > 900.f) {
      held[i] = 0.f;
      continue;
    }
    const i32 m = cellOf(x0 + ci, v0 + cj);
    const f32 deep = rest[m] + high[m];
    const f32 under = rest[m] <= 0.f ? 0.f : within(high[m] - t.low, 0.f, deep);
    const f32 volume = 4.f * t.half * t.half * .785f * under;
    const f32 more = known ? volume - held[i] : 0.f;
    held[i] = volume;
    if (rest[m] <= 0.f) continue;
    const f32 reach = t.half + .13f, wide = reach * 1.7f;
    const i32 span = i32(wide / kD) + 1;
    f32 sumW = 0.f, roundW = 0.f;
    const auto ring = [&](f32 r) {
      return r > reach * .6f && r < wide ? bump((r > reach ? r - reach : reach - r) / (reach * .7f)) : 0.f;
    };
    for (i32 b = -span; b <= span; b++) {
      for (i32 a = -span; a <= span; a++) {
        const f32 x = (f32(x0 + ci + a) + .5f) * kD - t.x;
        const f32 v = (f32(v0 + cj + b) + .5f) * kD - t.v;
        if (rest[cellOf(x0 + ci + a, v0 + cj + b)] > 0.f) {
          const f32 r = sqrt(x * x + v * v);
          sumW += bump(r / reach);
          roundW += ring(r);
        }
      }
    }
    if (sumW < .01f || roundW < .01f) continue;
    const f32 grip = under > 0.f ? within(under / max(deep, .02f), 0.f, 1.f) : 0.f;
    const f32 shove = grip * min(1.f, t.half / .12f) * .55f;
    const f32 speed = sqrt(vx * vx + vv * vv);
    const f32 hollow = under > 0.f && vy < 0.f ? min(-vy * kDt * 2.6f, .5f * deep) * min(1.f, t.half / .05f) : 0.f;
    for (i32 b = -span; b <= span; b++) {
      for (i32 a = -span; a <= span; a++) {
        const i32 k = cellOf(x0 + ci + a, v0 + cj + b);
        if (rest[k] <= 0.f) continue;
        const f32 x = (f32(x0 + ci + a) + .5f) * kD - t.x;
        const f32 v = (f32(v0 + cj + b) + .5f) * kD - t.v;
        const f32 r = sqrt(x * x + v * v), q = bump(r / reach);
        high[k] += within(more, -.002f, .002f) * q / (sumW * kD * kD) - hollow * (q - ring(r) * sumW / roundW);
        u[k] += (vx - u[k]) * q * shove;
        w[k] += (vv - w[k]) * q * shove;
        foam[k] = min(1.f, foam[k] + q * grip * (speed * .012f + (vy < 0.f ? -vy * .05f : 0.f)));
      }
    }
    drag += .5f * 1000.f * 1.1f * 2.f * t.half * under * speed * speed;
    const bool wet = t.low < high[m], had = known && o.low < high[m];
    if (known && splashed < kSplashes) {
      const f32 hit = wet && !had ? -vy : 0.f;
      const f32 rip = !wet && had ? sqrt(vy * vy + speed * speed) * .6f : 0.f;
      const f32 cut = wet && had && speed > 2.5f && under < .35f ? (speed - 2.5f) * .10f : 0.f;
      const f32 slam = hit > 2.2f ? 1.1f * (hit - 2.2f) * (hit - 2.2f) * min(max(deep / .12f, 1.f), 2.2f) : 0.f;
      const f32 power = hit + rip + cut;
      const f32 litres = 1000.f * 4.f * t.half * t.half * min(deep, .12f) * (within(power * .55f, 0.f, 3.2f) + min(slam, 14.f));
      if (power > .12f && litres > .004f) {
        const f32 ahead = hit > 0.f ? .35f + .05f * min(slam, 9.f) : .7f;
        splash[splashed++] = {t.x, t.v, litres, vx * ahead, vv * ahead, min(.5f + .55f * power + .12f * speed + .13f * min(slam, 9.f), 6.f), i};
      }
    }
  }

  // 2. Slope sets water flowing; bed holds it back. Rows are independent.
  jobs::parallelFor(u32(kSize), 32, [&](u32 jb, u32 je, u32) {
    constexpr f32 fast = .42f * kD / kDt;
    for (i32 j = i32(jb); j < i32(je); j++) {
      const i32 wj = (j - v0) & kWrap;
      const bool seamJ = wj == kWrap;
      const i32 row = j * kSize, nextRow = ((j + 1) & kWrap) * kSize;
      for (i32 i = 0; i < kSize; i++) {
        const i32 k = row + i, r = row + ((i + 1) & kWrap), n = nextRow + i;
        const i32 wi = (i - x0) & kWrap;
        const f32 rk = rest[k], hk = high[k], here = rk + hk;
        const auto flow = [&](f32& q, i32 o, bool seam) {
          const f32 ro = rest[o], there = ro + high[o];
          if (seam || rk <= 0.f || ro <= 0.f || (here < kDry && there < kDry)) {
            q = 0.f;
            return;
          }
          q -= kG * kDt * (high[o] - hk) / kD;
          const f32 deep = max(.5f * (here + there), .02f);
          q /= 1.f + kDt * (.25f + .035f / deep + .012f * (q < 0.f ? -q : q) / deep);
          q = within(q, -fast, fast);
        };
        flow(u[k], r, wi == kWrap);
        flow(w[k], n, seamJ);
      }
    }
  });

  // 3. Upwind advection (exact sequential accumulation order for bit-identical results).
  for (i32 k = 0; k < kAll; k++) sum[k] = 0.f;
  for (i32 j = 0; j < kSize; j++) {
    const i32 row = j * kSize, nextRow = ((j + 1) & kWrap) * kSize;
    for (i32 i = 0; i < kSize; i++) {
      const i32 k = row + i, r = row + ((i + 1) & kWrap), n = nextRow + i;
      const auto carry = [&](f32 q, i32 o) {
        if (q == 0.f) return;
        const i32 from = q > 0.f ? k : o;
        const f32 had = max(0.f, rest[from] + high[from]);
        const f32 gone = within(q * had * kDt / kD, -.24f * had, .24f * had);
        sum[k] -= gone;
        sum[o] += gone;
      };
      carry(u[k], r);
      carry(w[k], n);
    }
  }
  const f32 fade = 1.f / (1.f + kDt * .9f);
  jobs::parallelFor(u32(kSize), 32, [&](u32 jb, u32 je, u32) {
    for (i32 j = i32(jb); j < i32(je); j++) {
      const i32 wj = (j - v0) & kWrap, row = j * kSize;
      for (i32 i = 0; i < kSize; i++) {
        const i32 k = row + i;
        if (rest[k] <= 0.f) continue;
        const i32 wi = (i - x0) & kWrap;
        const i32 e = wi < wj ? wi : wj, h = kWrap - (wi > wj ? wi : wj), rim = e < h ? e : h;
        high[k] = max(high[k] + sum[k], -rest[k]);
        if (rim < 12) {
          const f32 keep = 1.f - .012f * f32(12 - rim);
          high[k] *= keep;
          u[k] *= keep;
          w[k] *= keep;
        }
        foam[k] *= fade;
      }
    }
  });

  // 4. Steep water breaks and foams. Rows are independent.
  jobs::parallelFor(u32(kSize), 32, [&](u32 jb, u32 je, u32) {
    for (i32 j = i32(jb); j < i32(je); j++) {
      const i32 wj = (j - v0) & kWrap;
      const i32 row = j * kSize, prevRow = ((j - 1) & kWrap) * kSize, nextRow = ((j + 1) & kWrap) * kSize;
      for (i32 i = 0; i < kSize; i++) {
        const i32 k = row + i;
        if (rest[k] <= 0.f) continue;
        const i32 wi = (i - x0) & kWrap;
        if (wi == 0 || wj == 0 || wi == kWrap || wj == kWrap) {
          sum[k] = 0.f;
          continue;
        }
        const i32 l = row + ((i - 1) & kWrap), r = row + ((i + 1) & kWrap), s = prevRow + i, n = nextRow + i;
        const f32 hk = high[k];
        const f32 a = rest[l] > 0.f ? high[l] : hk;
        const f32 b = rest[r] > 0.f ? high[r] : hk;
        const f32 c = rest[s] > 0.f ? high[s] : hk;
        const f32 e = rest[n] > 0.f ? high[n] : hk;
        const f32 sx = (b - a) / (2.f * kD), sv = (e - c) / (2.f * kD);
        const f32 steep = sqrt(sx * sx + sv * sv), over = max(0.f, steep - .28f);
        const f32 soft = .004f + within(over * .5f, 0.f, .18f);
        sum[k] = soft * (a + b + c + e - 4.f * hk);
        foam[k] = min(1.f, foam[k] + over * .16f);
      }
    }
  });
  for (i32 k = 0; k < kAll; k++)
    if (rest[k] > 0.f) high[k] = within(high[k] + sum[k], -rest[k], .6f);
  for (i32 i = 0; i < count; i++) was[i] = thing[i];
  before = count;
}

f32 Water::height(f32 x, f32 v) const {
  const f32 a = x / kD - .5f, b = v / kD - .5f;
  const i32 p = i32(floor(a)), q = i32(floor(b));
  if (p < x0 || q < v0 || p > x0 + kSize - 2 || q > v0 + kSize - 2) return 0.f;
  const f32 s = a - f32(p), t = b - f32(q);
  const f32 h00 = high[cellOf(p, q)], h10 = high[cellOf(p + 1, q)];
  const f32 h01 = high[cellOf(p, q + 1)], h11 = high[cellOf(p + 1, q + 1)];
  return (h00 * (1.f - s) + h10 * s) * (1.f - t) + (h01 * (1.f - s) + h11 * s) * t;
}

Water* waterMake(Allocator& alloc) { return new (alloc.alloc(sizeof(Water), 16)) Water; }

void waterFree(Allocator& alloc, Water* w) {
  if (!w) return;
  w->~Water();
  alloc.free(w, sizeof(Water));
}

}  // namespace eq::world
