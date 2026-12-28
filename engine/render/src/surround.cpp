#include "render/surround.h"

namespace eq::render {
namespace {
struct Rays {
  alignas(16) f32 x[Surround::rays], y[Surround::rays], z[Surround::rays], weight[Surround::rays];
  alignas(16) f32 basis[9][Surround::rays];
  Rays() {
    for (u32 j = 0; j < Surround::tall / 2; j++) for (u32 i = 0; i < Surround::wide; i++) {
      const f32 up = (f32(j) + .5f) / Surround::tall * kPi, turn = ((f32(i) + .5f) / Surround::wide - .5f) * 2 * kPi, r = cos(up);
      const u32 k = j * Surround::wide + i;
      const f32 a = x[k] = r * cos(turn), b = y[k] = sin(up), c = z[k] = r * sin(turn);
      const f32 w = weight[k] = r * (2 * kPi / Surround::wide) * (kPi / Surround::tall);
      const f32 all[9] = {.282095f, .488603f * b, .488603f * c, .488603f * a, 1.092548f * a * b, 1.092548f * b * c, .315392f * (3 * c * c - 1), 1.092548f * a * c, .546274f * (a * a - b * b)};
      for (u32 q = 0; q < 9; q++) basis[q][k] = all[q] * w;
    }
  }
};
} // namespace

void lightAt(const Surround& s, Vec3 eye, Vec3 half, Vec3 at, Vec3 (&out)[9]) {
  static const Rays r;
  F4 sum[9][3];
  for (auto& q : sum) for (F4& c : q) c = F4::zero();
  const f32 qx = at.x - eye.x, qz = at.z - eye.z;
  const F4 zero = F4::zero(), least(1e-5f);
  // To the wall that the ray meets first, or to the ceiling.
  auto wall = [&](F4 way, f32 room, f32 from) {
    const F4 to = select(way < zero, F4(-room), F4(room)) - F4(from);
    return to / select(way == zero, least, way);
  };
  for (u32 i = 0; i < Surround::rays; i += 4) {
    const F4 x = F4::load(r.x + i), y = F4::load(r.y + i), z = F4::load(r.z + i);
    const F4 t = max(F4(.01f), min(wall(x, half.x, qx), min(F4(half.y - at.y) / y, wall(z, half.z, qz))));
    f32 hx[4], hy[4], hz[4];
    (F4(qx) + x * t).store(hx), (F4(at.y) + y * t - F4(eye.y)).store(hy), (F4(qz) + z * t).store(hz);
    alignas(16) f32 c[3][4];
    for (u32 k = 0; k < 4; k++) {
      const f32 turn = atan2(hz[k], hx[k]) / (2 * kPi) + .5f, up = asin(clamp(hy[k] / sqrt(hx[k] * hx[k] + hy[k] * hy[k] + hz[k] * hz[k]), -1.f, 1.f)) / kPi + .5f;
      const i32 a = min(i32(Surround::wide) - 1, i32((turn >= 1 ? turn - 1 : turn) * Surround::wide)), b = clamp(i32(up * Surround::tall), 0, i32(Surround::tall) - 1);
      const f32* room = s.room[u32(b) * Surround::wide + u32(a)];
      const f32* sky = s.sky[i + k + Surround::rays];
      const f32 open = 1 - min(1.f, room[3]);
      for (u32 n = 0; n < 3; n++) c[n][k] = room[n] + open * sky[n];
    }
    for (u32 q = 0; q < 9; q++) {
      const F4 b = F4::load(r.basis[q] + i);
      for (u32 n = 0; n < 3; n++) sum[q][n] += b * F4::load(c[n]);
    }
  }
  for (u32 q = 0; q < 9; q++) out[q] = {hsum(sum[q][0]), hsum(sum[q][1]), hsum(sum[q][2])};
}
} // namespace eq::render
