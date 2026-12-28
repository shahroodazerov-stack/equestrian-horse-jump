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
}  // namespace

u32 growGrass(Span<const GrassSquare> squares, Span<const f32> pattern, const WayMap& way, f32 eyeX, f32 eyeZ, Span<f32> out) {
  EQ_PROFILE("grass");
  const u32 most = u32(out.count / 4);
  u32 n = 0;
  for (const GrassSquare& s : squares) {
    EQ_CHECK(4 * usize(s.from + s.count) <= pattern.count);
    const f32* root = pattern.data + 4 * usize(s.from);
    const F4 at(s.x, s.z, 0, s.own), one(0, 0, 0, 1);
    for (u32 i = 0; i < s.count && root[4 * i + 2] < s.keep && n < most; i++) {
      F4 r = F4::load(root + 4 * i) + at;
      // The lot goes round from 1 to 0.
      r = r - select(r >= one, one, F4::zero());
      if (s.trodden) {
        const f32 dx = r[0] - eyeX, dz = r[1] - eyeZ;
        if (dx * dx + dz * dz > kTroddenBeyond * kTroddenBeyond && metresToWay(way, r[0], r[1]) < kTroddenWithin) continue;
      }
      r.store(&out[4 * n++]);
    }
  }
  return n;
}
}  // namespace eq::stage
