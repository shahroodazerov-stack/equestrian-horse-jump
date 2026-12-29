#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
// Ride time grows, so what it adds to an angle is folded in f64 first.
static f32 fold(f64 a) {
  constexpr f64 turn = 6.283185307179586;
  return f32(a - turn * floor(a / turn + .5));
}
bool ripple(Span<const f32> rest, Span<const Splash> hits, f64 seconds, u32 corners, Span<f32> positions, Span<f32> normals, Span<f32> colours) {
  EQ_PROFILE("ripple");
  const usize count = rest.count / 4;
  EQ_CHECK(count % 4 == 0 && corners <= count && positions.count >= 3 * usize(corners) && normals.count >= 3 * usize(corners) && colours.count >= 4 * usize(corners));
  const f32 *xs = rest.data, *zs = xs + count, *base = zs + count, *taper = base + count;
  const F4 ta(fold(-5.1 * seconds)), tb(fold(3.7 * seconds)), td(fold(-6.2 * seconds)), one(1.f), zero = F4::zero();
  bool foamy = false;
  for (usize i = 0; i < corners; i += 4) {
    const F4 x = F4::load(xs + i), z = F4::load(zs + i), s = F4::load(taper + i);
    // A crosswind over longer bands. The slope is worked out, not taken from the neighbours, so light moves between corners.
    const SinCos4 a = sincos(F4(4.7f) * x + F4(11.f) * z + ta), b = sincos(F4(8.6f) * x - F4(6.f) * z + tb), d = sincos(F4(3.4f) * x - F4(17.f) * z + td);
    F4 y = F4(.005f) * a.sin + F4(.003f) * b.sin + F4(.002f) * d.sin;
    F4 dx = F4(.0235f) * a.cos + F4(.0258f) * b.cos + F4(.0068f) * d.cos;
    F4 dz = F4(.055f) * a.cos - F4(.018f) * b.cos - F4(.034f) * d.cos, foam = zero;
    for (const Splash& hit : hits) {
      const f32 t = hit.age;
      if (!(t >= 0 && t < 1.64f)) continue;
      const F4 u = x - F4(hit.x), v = z - F4(hit.z), r = sqrt(u * u + v * v + F4(.0004f)), far = r - F4(.085f + 1.43f * t);
      // The rim is never further from the plain circle than .021.
      const B4 near = abs(far) < F4(.701f);
      if (!any(near)) continue;
      // Ripples that come in break up the rim as it spreads.
      const F4 offset = far + F4(.021f) * sin(F4(14.f) * u - F4(6.f * t)) * sin(F4(10.f) * v + F4(5.f * t));
      const B4 here = abs(offset) <= F4(.68f);
      const SinCos4 wave = sincos(F4(16.f) * offset);
      const F4 envelope = select(here, F4(square(1 - t / 1.64f)) * exp(F4(-11.f) * offset * offset), zero), lift = F4(.028f) * envelope * wave.cos;
      const F4 slope = (F4(-.448f) * envelope * wave.sin - F4(22.f) * offset * lift) / r;
      y = y + lift, dx = dx + u * slope, dz = dz + v * slope, foam = foam + max(zero, lift * F4(14.f));
    }
    const F4 h = F4::load(base + i) + s * max(F4(-.041f), min(F4(.066f), y)), inv = one / sqrt(one + (dx * dx + dz * dz) * s * s), nx = -dx * s * inv, nz = -dz * s * inv, c = min(one, foam * s * F4(1.4f));
    alignas(16) f32 out[5][4];
    h.store(out[0]), nx.store(out[1]), inv.store(out[2]), nz.store(out[3]), c.store(out[4]);
    for (usize k = 0, n = min(usize(4), corners - i); k < n; k++) {
      const usize j = i + k;
      positions[3 * j + 1] = out[0][k];
      normals[3 * j] = out[1][k], normals[3 * j + 1] = out[2][k], normals[3 * j + 2] = out[3][k];
      colours[4 * j + 3] = out[4][k], foamy |= out[4][k] > 0;
    }
  }
  return foamy;
}
}
