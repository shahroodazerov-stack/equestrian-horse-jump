#include "core/profile.h"
#include "core/scalar.h"
#include "core/simd.h"
#include "stage/stage.h"

namespace eq::stage {
namespace {
struct Move {
  F4 x, y, z, at;
  explicit Move(const f32* m) : x(F4::load(m)), y(F4::load(m + 4)), z(F4::load(m + 8)), at(F4::load(m + 12)) {}
  EQ_INLINE F4 operator()(const f32* p) const { return x * p[0] + y * p[1] + (z * p[2] + at); }
};
}  // namespace

u32 findWings(Span<const f32> positions, const f32 to[16], const FenceShape& fence, Span<u8> which) {
  EQ_CHECK(positions.count == 3 * which.count);
  const Move move(to);
  u32 found = 0;
  for (usize i = 0; i < which.count; i++) {
    const F4 p = move(&positions[3 * i]);
    const f32 x = p[0], y = p[1], beyond = -p[2], out = abs(x) - fence.width / 2;
    which[i] = kNoWing;
    if (!(out > -.012f && out < 1.25f && y > .004f && y < fence.top + .08f)) continue;
    which[i] = u8((x > 0 ? 1 : 0) + (fence.spread > 0 && beyond > fence.spread / 2 ? 2 : 0));
    found |= 1u << which[i];
  }
  return found;
}

void turnWings(Span<const f32> built, Span<const u8> which, const f32 (*moves)[16], u32 moving, Span<f32> out) {
  EQ_PROFILE("stage.wings");
  const usize count = built.count / 3;
  EQ_CHECK(out.count == built.count && (!which.count || which.count == count));
  if (!which.count) {
    if (!(moving & 1)) {
      std::memmove(out.data, built.data, built.bytes());
      return;
    }
    const Move move(moves[0]);
    for (usize i = 0; i < count; i++) move(&built[3 * i]).store3(&out[3 * i]);
    return;
  }
  const Move all[kWings] = {Move(moves[0]), Move(moves[1]), Move(moves[2]), Move(moves[3])};
  for (usize i = 0; i < count; i++) {
    const f32* from = &built[3 * i];
    const u32 k = which[i];
    if (k < kWings && moving >> k & 1)
      all[k](from).store3(&out[3 * i]);
    else
      out[3 * i] = from[0], out[3 * i + 1] = from[1], out[3 * i + 2] = from[2];
  }
}
}  // namespace eq::stage
