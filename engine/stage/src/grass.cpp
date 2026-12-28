#include "core/containers.h"
#include "core/memory.h"
#include "core/profile.h"
#include "core/scalar.h"
#include "core/simd.h"
#include "stage/stage.h"

namespace eq::stage {
namespace {
f32 metresToWay(const WayMap& m, f32 x, f32 z) {
  const f32 u = min(f32(m.nx) - 1.001f, max(0.f, (x - m.x0) / m.step)), w = min(f32(m.nz) - 1.001f, max(0.f, (z - m.z0) / m.step));
  const u32 i = u32(u), j = u32(w), n = j * m.nx + i;
  const f32 p = u - f32(i), q = w - f32(j), *a = m.metres + n, *b = a + m.nx;
  return (a[0] * (1 - p) + a[1] * p) * (1 - q) + (b[0] * (1 - p) + b[1] * p) * q;
}
// Squares behind each other at the same distance keep the order in which they were met.
struct Met {
  f64 far;
  u32 at, order;
};
}  // namespace

i32 findGrass(const GrassLook& look, Span<const GrassPatch> known, Span<const u32> cells, Span<GrassSquare> out, Span<i32> missing) {
  EQ_PROFILE("grass squares");
  EQ_CHECK(known.count == kGrassAcross * kGrassAcross && cells.count == 128);
  ScratchScope scratch;
  const f64 size = look.size, slack = look.slack, reach = look.reach + slack, half = size / 2, x = look.x, z = look.z;
  EQ_CHECK(size > 0 && 2 * reach / size < kGrassAcross - 2);
  Span<Met> met = scratch.make<Met>(out.count);
  const f64* s = look.sides;
  u32 n = 0, asked = 0;
  const i32 firstA = i32(floor((x - reach) / size));
  for (i32 b = i32(floor((z - reach) / size)); b * size < z + reach; b++) {
    const f64 Z = (b + .5) * size, v = max(0., abs(Z - z) - half);
    for (i32 a = firstA; a * size < x + reach; a++) {
      const f64 X = (a + .5) * size, u = max(0., abs(X - x) - half), square = u * u + v * v;
      if (square >= reach * reach) continue;
      const u32 at = (u32(b) & (kGrassAcross - 1)) * kGrassAcross + (u32(a) & (kGrassAcross - 1));
      const GrassPatch& q = known[at];
      if (q.state == kGrassUnknown || q.a != a || q.b != b) {
        if (2 * asked + 1 < missing.count) missing[2 * asked] = a, missing[2 * asked + 1] = b, asked++;
        continue;
      }
      if (asked || q.state == kGrassWet || (look.stalks && q.way < 4 - size)) continue;
      const f64 Y = f64(q.y) + .3;
      bool seen = true;
      for (u32 k = 0; k < 24 && seen; k += 4) seen = s[k] * X + s[k + 1] * Y + s[k + 2] * Z + s[k + 3] >= 0;
      if (seen && n < met.count) met[n] = {sqrt(square), at, n}, n++;
    }
  }
  if (asked) return -i32(asked);
  sort(Span<Met>{met.data, n}, [](const Met& p, const Met& q) { return p.far < q.far || (p.far == q.far && p.order < q.order); });
  const f32 fade = f32(look.reach * .7), end = f32(look.reach);
  for (u32 i = 0; i < n; i++) {
    const GrassPatch& q = known[met[i].at];
    // The camera may come nearer by the slack before the list is written again.
    const f64 near = max(0., met[i].far - slack);
    const f32 d = f32(near);
    const u32 which = (u32(q.b) & 7) * 8 + (u32(q.a) & 7);
    const f32 keep = min(1.f, pow(f32(look.full / max(near, .1)), 1.35f)) * (1 - smoothstep(fade, end, d)) * 1.18f;
    out[i] = {f32(q.a * size), f32(q.b * size), keep, q.own, cells[2 * which], cells[2 * which + 1], look.sinks && met[i].far > 21 - size * 1.5 && q.way < size * .75 + 3, q.y};
  }
  return i32(n);
}

u32 growGrass(const GrassLook& look, Span<const GrassSquare> squares, Span<const f32> pattern, Span<const f32> ends, const WayMap& way, Span<f32> out) {
  EQ_PROFILE("grass");
  EQ_CHECK(4 * ends.count == pattern.count);
  const u32 most = u32(out.count / 4);
  const f32 slack = f32(look.slack), beyond = (kTroddenBeyond + slack) * (kTroddenBeyond + slack), eyeX = f32(look.x), eyeZ = f32(look.z);
  // The four sides of the picture. The ground of a square may rise or fall by half its width from corner to middle.
  const f64* p = look.sides;
  const F4 px{f32(p[0]), f32(p[4]), f32(p[8]), f32(p[12])}, py{f32(p[1]), f32(p[5]), f32(p[9]), f32(p[13])}, pz{f32(p[2]), f32(p[6]), f32(p[10]), f32(p[14])};
  const F4 free = F4(f32(p[3]), f32(p[7]), f32(p[11]), f32(p[15])) + abs(py) * f32(look.size * .5) + F4(kGrassBeside - f32(look.size * .71));
  u32 n = 0;
  for (const GrassSquare& s : squares) {
    EQ_CHECK(4 * usize(s.from + s.count) <= pattern.count);
    const f32 *root = pattern.data + 4 * usize(s.from), *end = ends.data + s.from;
    const F4 at(s.x, s.z, 0, s.own), one(0, 0, 0, 1), side = free + py * s.y;
    // They lie in the order of their turns: how many can stand in this square is found first.
    u32 stand = 0;
    for (u32 left = s.count; left;) {
      const u32 step = (left + 1) / 2;
      if (root[4 * (stand + step) - 2] < s.keep) stand += step, left -= step;
      else left = step - 1;
    }
    for (u32 i = 0; i < stand && n < most; i++) {
      const F4 r = F4::load(root + 4 * i) + at;
      const f32 x = r[0], z = r[1], dx = x - eyeX, dz = z - eyeZ, far = dx * dx + dz * dz, reach = end[i] + slack;
      if (far > reach * reach || any(px * x + pz * z + side < F4::zero())) continue;
      if (s.trodden && far > beyond && metresToWay(way, x, z) < kTroddenWithin) continue;
      // The lot goes round from 1 to 0.
      (r - select(r >= one, one, F4::zero())).store(out.data + 4 * usize(n++));
    }
  }
  return n;
}
}  // namespace eq::stage
