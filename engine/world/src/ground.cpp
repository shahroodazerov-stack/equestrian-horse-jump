#include "world/ground.h"

namespace eq::world {
namespace {
constexpr f32 kMass = 600.f, kG = 9.81f;
constexpr f32 kWide = .064f, kDeep = .070f, kSole = 3.1416f * kWide * kDeep;
constexpr f32 kRuns = 1.6f;
constexpr f32 kCell = .8f, kFar = .36f;

EQ_INLINE f32 within(f32 x, f32 lo, f32 hi) { return clamp(x, lo, hi); }
EQ_INLINE f32 ease01(f32 t) {
  t = within(t, 0.f, 1.f);
  return t * t * (3.f - 2.f * t);
}
EQ_INLINE i32 cellHash(i32 i, i32 j) {
  u32 h = u32(i) * 374761393u + u32(j) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return i32((h ^ (h >> 16)) % u32(Ground::kCells));
}
EQ_INLINE i32 floorInt(f32 x) {
  const i32 i = i32(x);
  return x < f32(i) ? i - 1 : i;
}

void linkPrint(Ground& f, i32 k) {
  const GroundPrint& p = f.print[k];
  i32 seen[4], n = 0;
  for (i32 a = 0; a < 2; a++) {
    for (i32 b = 0; b < 2; b++) {
      const i32 h = cellHash(floorInt((p.x + (a ? kFar : -kFar)) / kCell), floorInt((p.v + (b ? kFar : -kFar)) / kCell));
      bool had = false;
      for (i32 i = 0; i < n; i++) had = had || seen[i] == h;
      if (had || f.linked >= Ground::kLinks) continue;
      seen[n++] = h;
      f.which[f.linked] = k;
      f.next[f.linked] = f.head[h];
      f.head[h] = f.linked++;
    }
  }
}

void reindex(Ground& f) {
  f.linked = 0;
  for (i32 i = 0; i < Ground::kCells; i++) f.head[i] = -1;
  for (i32 k = 0; k < f.count; k++) linkPrint(f, k);
}

void restLegs(Ground& f) {
  for (i32 k = 0; k < Ground::kLegs; k++) {
    const f32 span = f.leg[k].span;
    f.leg[k] = Ground::Leg{};
    f.leg[k].print = -1;
    f.leg[k].span = span > 0.f ? span : 1.3f;
  }
}

EQ_INLINE f32 shaped(const GroundPrint& p, f32 x, f32 v, f32 h, f32 now) {
  if (now < f32(p.from)) return h;
  const f32 dx = x - p.x, dv = v - p.v;
  if (dx * dx + dv * dv > kFar * kFar) return h;
  const f32 in = p.most > p.from ? ease01((now - f32(p.from) + 1.f) / f32(p.most - p.from + 1)) : 1.f;
  const f32 left = p.to ? ease01((now - f32(p.to)) / 5.f + .2f) : 0.f;
  const f32 gone = p.to && now > f32(p.to) ? (now - f32(p.to)) / 120.f : 0.f;
  const f32 open = 1.f - p.closes * gone / (gone + kRuns);
  f32 t = -(dx * p.sx + dv * p.sv);
  const f32 run = p.slide * in;
  t = within(t, 0.f, run);
  const f32 trail = t / .16f;
  const f32 ox = dx + p.sx * t, ov = dv + p.sv * t;
  const f32 ahead = ox * p.ax + ov * p.av, side = ox * p.av - ov * p.ax, scraped = p.dig * left;
  const f32 along = ahead < 0.f ? min(0.f, ahead + scraped) : ahead;
  const f32 r = sqrt(side * side / (kWide * kWide) + along * along / (kDeep * kDeep));
  const f32 wall = p.edge / kWide;
  const f32 floor = p.level - (p.sink * in * (1.f - .72f * trail) + p.toe * left * within(.35f + ahead / kDeep, 0.f, 1.1f) * (1.f - trail)) * open;
  if (r < 1.f + wall) {
    const f32 cut = r < 1.f ? 1.f : 1.f - ease01((r - 1.f) / wall);
    if (floor < h) h += (floor - h) * cut;
  }
  const f32 q = (r - (1.05f + wall * .8f)) / .42f;
  if (q > -1.f && q < 1.f) {
    const f32 b = 1.f - q * q, l = sqrt(ox * ox + ov * ov) + 1e-4f;
    const f32 to = ((ox * p.sx + ov * p.sv) * max(0.f, p.slide * 18.f) - ahead * p.dig * 22.f * left) / l;
    h += p.rim * open * in * b * b * max(.25f, 1.f + to) * (1.f - .6f * trail);
  }
  return h;
}
}  // namespace

void Ground::clear() {
  count = 0;
  tick = 0;
  reindex(*this);
  for (i32 k = 0; k < kLegs; k++) leg[k].span = 1.3f;
  restLegs(*this);
}

void Ground::back(i32 toTick) {
  i32 n = 0;
  while (n < count && print[n].from <= toTick) n++;
  count = n;
  for (i32 k = 0; k < n; k++)
    if (print[k].to > toTick || !print[k].to) print[k].to = toTick;
  tick = toTick;
  reindex(*this);
  restLegs(*this);
}

f32 Ground::height(f32 x, f32 v, f32 now) const {
  i32 found[96], n = 0;
  for (i32 l = head[cellHash(floorInt(x / kCell), floorInt(v / kCell))]; l >= 0 && n < 96; l = next[l]) found[n++] = which[l];
  f32 h = 0.f;
  while (n--) h = shaped(print[found[n]], x, v, h, now);
  return h;
}

f32* Ground::patch(Allocator& alloc, f32 x, f32 v, f32 step, i32 n, i32 m, f32 now) {
  if (n < 0 || m < 0 || n * m > kMostPatch) return nullptr;
  if (!patchBuf) patchBuf = static_cast<f32*>(alloc.alloc(sizeof(f32) * kMostPatch, 16));
  f32* p = patchBuf;
  for (i32 j = 0; j < m; j++)
    for (i32 i = 0; i < n; i++) *p++ = height(x + step * f32(i), v + step * f32(j), now);
  return patchBuf;
}

i32 Ground::press(i32 limb, const GroundStep& s, i32 atTick) {
  if (limb < 0 || limb >= kLegs) return -1;
  Leg& l = leg[limb];
  const bool fore = (limb % 2) != 0;
  i32 done = -1;
  constexpr f32 dt = 1.f / 120.f;
  if (!s.on) {
    if (l.print >= 0) {
      GroundPrint& p = print[l.print];
      p.to = atTick;
      done = l.print;
      if (l.way > .3f) l.span = .5f * (l.span + within(l.way, .5f, 1.9f));
      const f32 drive = within(s.speed / 9.f, 0.f, 1.f) * (fore ? .45f : 1.f) * (1.f + 1.2f * s.rise);
      const f32 bite = p.sink / (p.sink + .012f);
      p.toe = p.sink * .38f * drive;
      p.dig = .055f * drive * bite * s.soil.loose * (1.25f - .5f * within(s.soil.rub, 0.f, 1.f));
      const f32 torn = kSole * p.sink * (.10f + .55f * drive) + 2.f * kWide * p.sink * (.5f * p.slide + p.dig);
      p.litres = 1000.f * torn * s.soil.loose * within(.15f + drive, 0.f, 1.f);
      const f32 fast = .7f + .34f * s.speed * (.5f + .5f * drive);
      p.tx = -s.aheadX * fast;
      p.tv = -s.aheadV * fast;
      p.ty = .5f + .62f * fast * (.6f + bite);
      const f32 moved = kSole * p.sink + 2.f * kWide * p.sink * (p.slide + p.dig) - p.litres * .001f;
      p.rim = within(.42f * moved / .034f, 0.f, .022f);
      l.since = 0;
      l.flown = 0.f;
    }
    l.print = -1;
    l.flown += dt;
    return done;
  }
  if (l.print < 0) {
    if (count >= kMostPrints) return -1;
    GroundPrint& p = print[count];
    p = GroundPrint{};
    p.x = s.footX;
    p.v = s.footV;
    p.ax = s.aheadX;
    p.av = s.aheadV;
    p.sx = s.aheadX;
    p.sv = s.aheadV;
    p.limb = limb;
    p.from = p.most = atTick;
    p.closes = s.soil.closes;
    const f32 rx = s.aheadV, rv = -s.aheadX;
    f32 sum = 0.f, top = -1.f;
    for (i32 i = -1; i < 2; i++) {
      for (i32 j = -1; j < 2; j++) {
        const f32 qx = s.footX + s.aheadX * (f32(i) * .6f * kDeep) + rx * (f32(j) * .6f * kWide);
        const f32 qv = s.footV + s.aheadV * (f32(i) * .6f * kDeep) + rv * (f32(j) * .6f * kWide);
        const f32 h = height(qx, qv, f32(atTick));
        sum += h;
        top = max(top, h);
      }
    }
    p.level = .65f * sum / 9.f + .35f * top;
    p.edge = within(.03f / s.soil.steep, .006f, .045f);
    l.print = count++;
    linkPrint(*this, l.print);
    l.way = 0.f;
    l.slipX = l.slipV = 0.f;
    l.used = 0.f;
    const f32 inSpeed = .13f * s.speed * (fore ? 1.f : .8f);
    const f32 initSlip = inSpeed * inSpeed / (2.f * kG * 1.6f * s.soil.rub);
    l.slipX = s.aheadX * initSlip;
    l.slipV = s.aheadV * initSlip;
  }
  GroundPrint& p = print[l.print];
  l.way += s.speed * dt;
  const f32 share = fore ? .285f : .215f;
  const f32 stand = l.span / max(s.speed, .8f);
  const f32 phase = l.way / l.span;
  const f32 moving = ease01(s.speed / 2.2f);
  const f32 peak = min(1.5f * share * (stand + min(l.flown, 1.1f)) / stand, fore ? 2.5f : 1.9f) * (1.f + .55f * s.rise);
  const f32 bell = phase < 1.f ? 4.f * phase * (1.f - phase) : 0.f;
  const f32 weight = kMass * kG * (share * 1.05f * (1.f - moving) + peak * bell * moving);
  const f32 rx = s.aheadV, rv = -s.aheadX;
  const f32 alongPull = -.24f * (1.f - 2.f * within(phase, 0.f, 1.f)) * moving + s.gain / kG;
  const f32 sidePull = s.turn / kG;
  const f32 pullX = s.aheadX * alongPull + rx * sidePull;
  const f32 pullV = s.aheadV * alongPull + rv * sidePull;
  const f32 pullLen = sqrt(pullX * pullX + pullV * pullV);
  const f32 used = min(pullLen / max(s.soil.rub, .05f), .94f);
  if (weight > kMass * kG * .05f && used > l.used) {
    const f32 more = s.soil.shear * (used / (1.f - used) - l.used / (1.f - l.used));
    l.used = used;
    const f32 scale = more / max(pullLen, 1e-3f);
    l.slipX -= pullX * scale;
    l.slipV -= pullV * scale;
  }
  const f32 firm = 1.f / (1.f + 14.f * max(0.f, -p.level));
  const f32 soft = s.soil.soft * firm * (1.f + 3.f * min(p.slide, .15f));
  const f32 want = min(weight / kSole / 6e5f * soft, .20f);
  if (want > p.sink) p.sink += (want - p.sink) * .42f;
  if (weight > p.load) {
    p.load = weight;
    p.most = atTick;
  }
  const f32 slid = sqrt(l.slipX * l.slipX + l.slipV * l.slipV);
  p.slide = min(slid, .16f);
  if (slid > 1e-4f) {
    p.sx = l.slipX / slid;
    p.sv = l.slipV / slid;
  }
  p.rim = within(.42f * kSole * p.sink / .034f, 0.f, .022f);
  l.since++;
  return -1;
}

Ground* groundMake(Allocator& alloc) {
  Ground* g = new (alloc.alloc(sizeof(Ground), 16)) Ground;
  g->clear();
  return g;
}

void groundFree(Allocator& alloc, Ground* g) {
  if (!g) return;
  if (g->patchBuf) alloc.free(g->patchBuf, sizeof(f32) * Ground::kMostPatch);
  g->~Ground();
  alloc.free(g, sizeof(Ground));
}

}  // namespace eq::world
