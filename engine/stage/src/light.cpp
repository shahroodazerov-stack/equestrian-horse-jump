#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
void lightAround(const Room& r, Span<const f32> rays, Span<const f32> room, Span<const f32> sky, Span<f32> harmonics) {
  EQ_PROFILE("light.around");
  constexpr u32 all = kAround * kUp;
  EQ_CHECK(rays.count >= 2 * all && room.count >= 4 * all && sky.count >= 4 * all && harmonics.count >= 27);
  const auto four = [](const f32* p, const I4& k) {
    F4 a = F4::load(p + 4 * k[0]), b = F4::load(p + 4 * k[1]), c = F4::load(p + 4 * k[2]), d = F4::load(p + 4 * k[3]);
    transpose(a, b, c, d);
    struct { V3x4 colour; F4 covered; } out{{a, b, c}, d};
    return out;
  };
  const F4 qx(r.at[0] - r.eye[0]), qz(r.at[2] - r.eye[2]), up(r.at[1] - r.eye[1]), top(r.half[1] - r.at[1]), one(1.f), tiny(1e-5f);
  V3x4 sum[9];
  for (V3x4& s : sum) s = V3x4::zero();
  for (u32 i = 0; i < all / 2; i += 4) {
    F4 x = F4::load(rays.data + 4 * i), y = F4::load(rays.data + 4 * i + 4), z = F4::load(rays.data + 4 * i + 8), w = F4::load(rays.data + 4 * i + 12);
    transpose(x, y, z, w);
    // To the wall, the roof or the end of the place, whichever comes first.
    const auto wall = [&](F4 d, f32 half, F4 from) { return (copySign(F4(half), d) - from) / select(d == F4::zero(), tiny, d); };
    const F4 t = max(F4(.01f), min(wall(x, r.half[0], qx), min(top / y, wall(z, r.half[2], qz))));
    const F4 hx = qx + x * t, hy = up + y * t, hz = qz + z * t;
    const F4 a = (atan2(hz, hx) * F4(1 / kTwoPi) + F4(.5f)) * F4(f32(kAround)), b = (atan2(hy, sqrt(hx * hx + hz * hz)) * F4(1 / kPi) + F4(.5f)) * F4(f32(kUp));
    const I4 column = toInt(floor(a)), row = clamp(toInt(floor(b)), I4(0), I4(i32(kUp) - 1));
    const auto seen = four(room.data, row * I4(i32(kAround)) + select(column < I4(i32(kAround)), column, I4(0)));
    const auto above = four(sky.data, I4(i32(all / 2 + i)) + I4(0, 1, 2, 3));
    const V3x4 light = (seen.colour + above.colour * (one - min(one, seen.covered))) * w;
    const F4 h[9] = {F4(.282095f), F4(.488603f) * y, F4(.488603f) * z, F4(.488603f) * x, F4(1.092548f) * x * y, F4(1.092548f) * y * z,
                     F4(.315392f) * (F4(3.f) * z * z - one), F4(1.092548f) * x * z, F4(.546274f) * (x * x - y * y)};
    for (u32 k = 0; k < 9; k++) sum[k] += light * h[k];
  }
  for (u32 k = 0; k < 9; k++) harmonics[3 * k] = hsum(sum[k].x), harmonics[3 * k + 1] = hsum(sum[k].y), harmonics[3 * k + 2] = hsum(sum[k].z);
}
}  // namespace eq::stage
