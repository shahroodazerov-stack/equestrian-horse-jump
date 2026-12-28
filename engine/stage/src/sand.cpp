#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
static EQ_INLINE F4 clip(F4 a) { return clamp(a, F4::zero(), F4(1.f)); }
static EQ_INLINE F4 smooth(F4 a) {
  a = clip(a);
  return a * a * (F4(3.f) - F4(2.f) * a);
}
// Underside of an open-heeled shoe. The toe shears a little more sand forward
// than the heels, and the ridges move outwards with the load.
static EQ_INLINE F4 relief(F4 across, F4 along, f32 wide, f32 longer, F4 load) {
  const F4 z = along / longer, a = across / wide, r = sqrt(a * a * (F4(1.f) + F4(.07f) * z) + z * z);
  const F4 toe = clip(z + F4(.08f)), ends = smooth((z + F4(.85f)) * F4(4.6f)) + F4(.13f) * clip(-z);
  const auto bell = [](F4 x, f32 narrow) { return exp(-(x * x) * F4(narrow)); };
  const F4 groove = bell(r - F4(.788f), 32) * ends, hollow = smooth((F4(1.03f) - r) * F4(3.1f)) * (F4(.86f) + F4(.14f) * toe);
  const F4 lip = bell(r - F4(1.105f) - F4(.092f) * toe, 43) * (F4(.51f) + F4(.71f) * toe) * ends;
  const F4 h = load * (F4(.0081f) * lip - F4(.0064f) * hollow - F4(.0073f) * groove) * smooth((F4(1.58f) - r) * F4(5.f));
  return select(r < F4(1.58f), h, F4::zero());
}
static u32 pointsOf(const Tile& t) {
  EQ_CHECK(t.segments >= 1 && t.segments <= kMostSegments, "a tile of that size");
  return t.segments + 3;
}

void press(const Tile& t, Span<const Print> prints, Span<f32> heights) {
  EQ_PROFILE("sand.press");
  const u32 n = pointsOf(t);
  EQ_CHECK(heights.count >= n * n);
  alignas(16) f32 u[kMostSegments + 6] = {}, w[kMostSegments + 6] = {};
  for (u32 i = 0; i < n; i++) u[i] = f32(f64(t.left + i32(i) - 1) * t.step - t.x0), w[i] = f32(f64(t.top + i32(i) - 1) * t.step - t.v0);
  alignas(16) f32 sum[kMostSegments + 3][kMostSegments + 6] = {};
  // A print is much smaller than a tile. Each goes over the rows and columns that it can reach.
  constexpr f32 reach = .16f;
  for (const Print& m : prints) {
    u32 i0 = 0, i1 = n, j0 = 0, j1 = n;
    while (i0 < i1 && u[i0] < m.x - reach) i0++;
    while (i1 > i0 && u[i1 - 1] > m.x + reach) i1--;
    while (j0 < j1 && w[j0] < m.v - reach) j0++;
    while (j1 > j0 && w[j1 - 1] > m.v + reach) j1--;
    const F4 c(m.cos), s(m.sin), load(m.load);
    const f32 wide = m.fore != 0 ? .078f : .069f, longer = m.fore != 0 ? .086f : .091f;
    for (u32 j = j0; j < j1; j++) {
      const F4 dv(w[j] - m.v);
      for (u32 i = i0; i < i1; i += 4) {
        const F4 dx = F4::load(u + i) - F4(m.x), far = dx * dx + dv * dv;
        // Behind the last corner lie noughts, which are no place of this tile.
        const B4 in = (far <= F4(.0256f)) & B4(I4(i32(i)) + I4(0, 1, 2, 3) < I4(i32(n)));
        if (none(in)) continue;
        const F4 side = dx * c - dv * s, forward = dx * s + dv * c;
        const F4 pressed = load * min(F4(m.weight), F4(1.f) + F4(.33f) * smooth((forward + F4(.07f)) * F4(10.f)));
        F4 k = relief(side, forward - F4(m.travel) * smooth((forward + F4(.015f)) * F4(11.f)), wide, longer, pressed);
        if (m.scuff != 0) {
          // The heel opens into a narrow scrape, and the bank behind it follows
          // the turn of the shoe as the last grains leave it.
          const auto hump = [](F4 x, f32 half) {
            const F4 a = x / half;
            return clip(F4(1.f) - a * a);
          };
          const F4 off = smooth((F4(.035f) - forward) / .093f) * smooth((F4(.15f) + forward) / .034f), across = side - F4(m.turn) * forward;
          const F4 lane = hump(across, .083f), rim = hump(abs(across) - F4(.071f), .031f), bank = hump(forward + F4(.121f), .031f), cut = hump(forward + F4(.063f), .069f);
          const F4 scrape = F4(m.scuff) * off * smooth((F4(.0256f) - far) / .005f) * ((F4(.008f) * bank - F4(.009f) * cut) * lane + F4(.005f) * rim * cut);
          k = select(forward < F4(.035f), k + scrape, k);
        }
        // A new print presses old ridges flat, but does not dig ever deeper.
        const F4 h = F4::load(sum[j] + i);
        select(in, select(k < F4::zero(), min(F4::zero(), h) * F4(.49f) + k, h + k * F4(.86f)), h).store(sum[j] + i);
      }
    }
  }
  for (u32 j = 0; j < n; j++) {
    f32* to = heights.data + j * n;
    for (u32 i = 0; i < n; i++) to[i] = clamp(sum[j][i], -.018f, .0105f);
  }
}

// x y z x, y z x y, z x y z.
static EQ_INLINE void store3(f32* to, const V3x4& p) {
  const F4 a = shuffle<0, 2, 0, 2>(p.x, p.y), b = shuffle<0, 2, 1, 3>(p.z, p.x), c = shuffle<1, 3, 1, 3>(p.y, p.z);
  shuffle<0, 2, 0, 2>(a, b).store(to);              // x0 y0 z0 x1
  shuffle<0, 2, 1, 3>(c, a).store(to + 4);          // y1 z1 x2 y2
  shuffle<1, 3, 1, 3>(b, c).store(to + 8);          // z2 x3 y3 z3
}

void cover(const Tile& t, Span<const f32> heights, const Fade& fade, f32 stain, Span<const f32> tint, Span<f32> positions, Span<f32> normals, Span<f32> colours) {
  EQ_PROFILE("sand.cover");
  const u32 n = pointsOf(t), width = n - 2, count = 3 * width * width;
  EQ_CHECK(heights.count >= n * n && tint.count >= width * width && positions.count >= count && normals.count >= count && colours.count >= count);
  alignas(16) f32 u[kMostSegments + 7], w[kMostSegments + 7], h[kMostSegments + 3][kMostSegments + 7];
  for (u32 i = 0; i < n + 3; i++) u[i] = f32(f64(t.left + i32(i) - 1) * t.step - t.x0), w[i] = f32(f64(t.top + i32(i) - 1) * t.step - t.v0);
  for (u32 j = 0; j < n; j++) {
    const f32* from = heights.data + j * n;
    std::memcpy(h[j], from, n * sizeof(f32));
    for (u32 i = n; i < n + 4; i++) h[j][i] = 0;
    if (fade.whole) continue;
    const F4 dv(w[j] - fade.v);
    for (u32 i = 0; i < n; i += 4) {
      const F4 dx = F4::load(u + i) - F4(fade.x);
      (F4::load(h[j] + i) * smooth((F4(fade.reach) - sqrt(dx * dx + dv * dv)) / 1.18f)).store(h[j] + i);
    }
  }
  const f32 two = f32(2 * t.step);
  // Whole fours, and what stands over goes into rows of its own first.
  alignas(16) f32 at[3 * (kMostSegments + 4)], normal[3 * (kMostSegments + 4)], colour[3 * (kMostSegments + 4)];
  for (u32 j = 0; j < width; j++) {
    alignas(16) f32 ground[kMostSegments + 4] = {};
    std::memcpy(ground, tint.data + j * width, width * sizeof(f32));
    const F4 z(-w[j + 1]);
    for (u32 i = 0; i < width; i += 4) {
      const F4 y = F4::load(h[j + 1] + i + 1), dx = F4::load(h[j + 1] + i) - F4::load(h[j + 1] + i + 2), dz = F4::load(h[j + 2] + i + 1) - F4::load(h[j] + i + 1);
      const F4 inv = F4(1.f) / sqrt(dx * dx + dz * dz + F4(two * two)), l = F4::load(ground + i) * (F4(1.f) + F4(stain) * y);
      store3(at + 3 * i, {F4::load(u + i + 1), y, z});
      store3(normal + 3 * i, {dx * inv, F4(two) * inv, dz * inv});
      store3(colour + 3 * i, {l, l, l});
    }
    const usize k = 3 * j * width, bytes = 3 * width * sizeof(f32);
    std::memcpy(positions.data + k, at, bytes), std::memcpy(normals.data + k, normal, bytes), std::memcpy(colours.data + k, colour, bytes);
  }
}
}  // namespace eq::stage
