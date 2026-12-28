#include "core/scalar.h"
#include "core/simd.h"
#include "stage/stage.h"

namespace eq::stage {
u32 rowsInSight(Span<const f32> balls, u32 front, const RowView& view, f32 room) {
  const u32 count = u32(balls.count / 4);
  F4 nx[6], ny[6], nz[6], at[6], reach[6];
  for (u32 k = 0; k < 6; k++) {
    const f32* p = view.planes + 4 * k;
    nx[k] = F4(p[0]), ny[k] = F4(p[1]), nz[k] = F4(p[2]), at[k] = F4(p[3]), reach[k] = F4(view.reach[k]);
  }
  u32 near = 0;
  for (u32 i = 0; i < count; i += 4) {
    const u32 n = min(4u, count - i);
    F4 x, y, z, r;
    if (n == 4) {
      x = F4::load(&balls[4 * i]), y = F4::load(&balls[4 * i + 4]), z = F4::load(&balls[4 * i + 8]), r = F4::load(&balls[4 * i + 12]);
    } else {
      f32 last[16] = {};
      std::memcpy(last, &balls[4 * i], 16 * usize(n));
      x = F4::load(last), y = F4::load(last + 4), z = F4::load(last + 8), r = F4::load(last + 12);
    }
    transpose(x, y, z, r);
    const F4 shade = F4(2.f) * r + F4(3.f);
    F4 least = nx[0] * x + ny[0] * y + (nz[0] * z + at[0]) + shade * reach[0];
    for (u32 k = 1; k < 6; k++) least = min(least, nx[k] * x + ny[k] * y + (nz[k] * z + at[k]) + shade * reach[k]);
    const F4 depth = least + r;
    const u32 real = (1u << n) - 1, seen = mask(depth > F4::zero()) & real;
    // Rows from `front` on should be out of sight.
    const u32 behind = i >= front ? 15u : i + 4 <= front ? 0u : 15u << (front - i) & 15u;
    if (seen & behind) return kRowMissing;
    near += u32(__builtin_popcount(mask(depth > F4(-room)) & real));
  }
  return near;
}

void ballsOfRows(Span<const f32> matrices, const f32 world[16], const f32 shape[4], f32 more, Span<f32> balls) {
  EQ_CHECK(matrices.count == 4 * balls.count);
  const F4 wx = F4::load(world), wy = F4::load(world + 4), wz = F4::load(world + 8), wt = F4::load(world + 12);
  const auto turned = [&](F4 v) { return wx * v[0] + wy * v[1] + wz * v[2]; };
  const auto square = [](F4 v) { return v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; };
  for (usize i = 0; i < balls.count; i += 4) {
    const f32* m = &matrices[4 * i];
    const F4 x = turned(F4::load(m)), y = turned(F4::load(m + 4)), z = turned(F4::load(m + 8)), t = turned(F4::load(m + 12)) + wt;
    const F4 centre = x * shape[0] + y * shape[1] + (z * shape[2] + t);
    // The ball grows by the longest side of the matrix, as that of three.js does.
    const f32 longest = sqrt(max(square(x), max(square(y), square(z))));
    centre.store3(&balls[i]);
    balls[i + 3] = shape[3] * longest + more;
  }
}
}  // namespace eq::stage
