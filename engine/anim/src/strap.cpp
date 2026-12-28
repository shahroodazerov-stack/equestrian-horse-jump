#include "anim/strap.h"

namespace eq::anim {
namespace {
constexpr f32 kBevel = .0013f, kChamfer = .0008f, kRound = .34f;
constexpr f32 kSection[Strap::sides][4] = {{1, -1, 1, 0},  {1, 1, 1, 0},    {1, 1, kRound, 1},     {0, 1, 0, 1},   {-1, 1, -kRound, 1},
                                           {-1, 1, -1, 0}, {-1, -1, -1, 0}, {-1, -1, -kRound, -1}, {0, -1, 0, -1}, {1, -1, kRound, -1}};
} // namespace

void Strap::init(Allocator& from, int n) {
  rings = n;
  // One number more than there is: three are written as four.
  const usize count = usize((n + 1) * sides);
  position = from.make<f32>(3 * count + 1).data, normal = from.make<f32>(3 * count + 1).data;
  core = from.make<f32>(3 * count + 1).data, face = from.make<f32>(3 * count + 1).data;
  uv = from.make<f32>(2 * count).data, trim = from.make<f32>(4 * count).data;
}
void Strap::lay(int i, Vec3 at, Vec3 along, Vec3 out, f32 width, f32 thick, f32 sewn, f32 grip) {
  run = i ? run + distance(at, last) : 0, last = at;
  const Vec3 flat = normalize(out - along * dot(out, along)), across = cross(flat, along);
  const F4 at4(at.x, at.y, at.z, 0), flat4(flat.x, flat.y, flat.z, 0), across4(across.x, across.y, across.z, 0);
  for (int j = 0; j < sides; j++) {
    const f32 *s = kSection[j], x = s[0], y = s[1], nx = s[2], ny = s[3];
    const int k = i * sides + j;
    const bool edge = ny == 0;
    const f32 wide = edge ? x * width : x * (width - kBevel), high = edge ? y * (thick - kChamfer) : y * thick;
    const F4 q = flat4 * high;
    (at4 + across4 * wide + q).store(position + 3 * k), at4.store(core + 3 * k), q.store(face + 3 * k);
    ((across4 * nx + flat4 * ny) * (1 / sqrt(nx * nx + ny * ny))).store(normal + 3 * k);
    uv[2 * k] = run, uv[2 * k + 1] = wide;
    F4((edge ? 0 : x != 0 ? kBevel : width) * 10, sewn, 1, grip).store(trim + 4 * k);
  }
}
} // namespace eq::anim
