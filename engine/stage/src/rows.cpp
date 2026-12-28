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
}  // namespace eq::stage
