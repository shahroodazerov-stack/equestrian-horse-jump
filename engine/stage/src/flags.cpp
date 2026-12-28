#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
// Angles grow with the ride. They are folded in f64, where that costs no digits.
static f32 fold(f64 a) {
  constexpr f64 turn = 6.283185307179586;
  return f32(a - turn * floor(a / turn + .5));
}
// Four squares at once: corners as they lie in the arrays, and the normals that
// come from their two triangles 0 1 2 and 1 3 2. Only the diagonal shares them.
static void squares(const V3x4 (&p)[4], u32 count, f32* at, f32* normal) {
  const V3x4 l = cross(p[2] - p[1], p[0] - p[1]), r = cross(p[2] - p[3], p[1] - p[3]), m = l + r;
  const auto unit = [](V3x4 v) {
    const F4 s = length(v);
    return v * (F4(1.f) / select(s == F4::zero(), F4(1.f), s));
  };
  const V3x4 nl = unit(l), nm = unit(m), nr = unit(r);
  const auto put = [count](const V3x4& a, const V3x4& b, const V3x4& c, const V3x4& d, f32* to) {
    F4 k[3][4] = {{a.x, a.y, a.z, b.x}, {b.y, b.z, c.x, c.y}, {c.z, d.x, d.y, d.z}};
    for (auto& q : k) transpose(q[0], q[1], q[2], q[3]);
    for (u32 i = 0; i < count; i++)
      for (u32 j = 0; j < 3; j++) k[j][i].store(to + 12 * i + 4 * j);
  };
  put(p[0], p[1], p[2], p[3], at);
  put(nl, nm, nm, nr, normal);
}
// Corners of a whole cloth, column by column.
struct Grid {
  alignas(16) f32 x[kMostColumns + 1][kMostRows + 5], y[kMostColumns + 1][kMostRows + 5], z[kMostColumns + 1][kMostRows + 5];
  EQ_INLINE V3x4 at(u32 column, u32 row) const { return {F4::load(x[column] + row), F4::load(y[column] + row), F4::load(z[column] + row)}; }
  void write(u32 width, u32 rows, f32* at_, f32* normal) const {
    for (u32 c = 0; c < width; c++)
      for (u32 r = 0; r < rows; r += 4) {
        const V3x4 p[4] = {at(c, r), at(c + 1, r), at(c, r + 1), at(c + 1, r + 1)};
        const u32 k = 12 * (c * rows + r);
        squares(p, min(4u, rows - r), at_ + k, normal + k);
      }
  }
};
static const F4 kSteps(0.f, 1.f, 2.f, 3.f);

static void wave(const Flag& f, f64 seconds, f32 still, Grid& g, f32* at, f32* normal) {
  // Short, staggered bursts. The bend travels down the cloth to its free edge.
  const f64 t = seconds * (5.2 + .39 * f64(f.phase)) + f64(f.phase);
  const f32 amplitude = f.amplitude, t1 = fold(t), t2 = fold(2.12 * t);
  const SinCos hand = sincos(.16f + .42f * still + amplitude * sin(t1) + .069f * sin(fold(.61 * t + f64(f.phase))));
  const F4 u(hand.cos), v(hand.sin), s(f.sin), c(f.cos), gx(f.grip[0]), gy(f.grip[1]), gz(f.grip[2]);
  const auto place = [&](F4 x, F4 h, F4 z) {
    const F4 a = x * u + h * v;
    return V3x4{gx + c * a + s * z, gy + h * u - x * v, gz + c * z - s * a};
  };
  {
    const F4 low(-.09f), high(.86f), thin(.011f, 0, 0, 0), wide(0, .011f, 0, 0);
    const V3x4 p[4] = {place(-thin, low, -wide), place(thin, low, wide), place(-thin, high, -wide), place(thin, high, wide)};
    squares(p, 2, at + 3 * f.first, normal + 3 * f.first);
  }
  const f32 width = f32(f.width), step = f.span / width;
  // The angles along the cloth and down it are added as sines and cosines.
  alignas(16) f32 along[6][kMostColumns + 1];
  for (u32 x = 0; x < f.width; x += 4) {
    const F4 q = (toFloat(I4(i32(x))) + kSteps + F4(.5f)) / width;
    const SinCos4 one = sincos(F4(t1) - F4(5.62f) * q), two = sincos(F4(t2) - F4(5.62f * 2.12f) * q), three = sincos(F4(t1) - F4(4.f) * q);
    one.sin.store(along[0] + x), one.cos.store(along[1] + x), two.sin.store(along[2] + x), two.cos.store(along[3] + x), three.cos.store(along[4] + x);
  }
  for (u32 r = 0; r <= f.rows; r += 4) {
    const F4 q = (toFloat(I4(i32(r))) + kSteps) / f32(f.rows);
    const SinCos4 down = sincos(F4(.55f) * q), down2 = sincos(F4(.55f * 2.12f + 1.f) * q), own = sincos(q);
    F4 a = F4::zero(), h = F4(.842f) - F4(f.height) * q, z = F4::zero();
    for (u32 x = 0;; x++) {
      const V3x4 p = place(a, h, z);
      p.x.store(g.x[x] + r), p.y.store(g.y[x] + r), p.z.store(g.z[x] + r);
      if (x == f.width) break;
      const f32 k = (f32(x) + .5f) / width;
      const F4 ls = F4(along[0][x]) * down.cos + F4(along[1][x]) * down.sin, lc = F4(along[1][x]) * down.cos - F4(along[0][x]) * down.sin;
      const F4 curl = F4(.23f + .46f * k + .46f * amplitude) * ls + F4(.26f) * (F4(along[2][x]) * down2.cos + F4(along[3][x]) * down2.sin);
      const F4 drop = F4(.34f * k + .44f * amplitude * along[4][x]) + F4(.24f) * (ls * own.cos + lc * own.sin);
      const SinCos4 bend = sincos(drop), turn = sincos(curl);
      const F4 forward = F4(step) * bend.cos;
      a += forward * turn.cos, z += forward * turn.sin, h -= F4(step) * bend.sin;
    }
  }
  g.write(f.width, f.rows, at + 3 * (f.first + 8), normal + 3 * (f.first + 8));
}

static void wave(const Banner& b, f64 seconds, Grid& g, f32* at, f32* normal) {
  const bool swedish = b.kind == BannerKind::Swedish, visiting = b.kind == BannerKind::Brazilian;
  const f64 t = swedish ? seconds * 3.16 + 3.57 : visiting ? seconds * 4.41 + 1.89 : seconds * 3.78;
  const F4 t1(fold(t)), s(b.sin), c(b.cos), one(1.f);
  const SinCos sway = sincos(visiting ? .18f * sin(fold(2.34 * seconds + .51)) : 0.f);
  const f32 step = b.depth / f32(b.rows), sag = swedish ? .084f + .024f * cos(t1[0]) : .102f + .036f * sin(t1[0]);
  const F4 ridge(fold(.73 * t)), fine(fold(.61 * t)), tail(fold(.774 * t)), hem(fold(1.9 * t)), roll(fold(.45 * t));
  for (u32 x = 0; x <= b.width; x += 4) {
    const F4 f = (toFloat(I4(i32(x))) + kSteps) / f32(b.width), slack = F4(4.f) * f * (one - f);
    F4 h = F4(b.a[1]) + F4(b.b[1] - b.a[1]) * f - slack * F4(sag);
    F4 z = slack * (swedish ? F4(.034f) + F4(.015f) * cos(t1 - F4(4.f) * f) : F4(.117f) + F4(.043f) * cos(t1 - F4(8.f) * f));
    F4 u = F4(b.a[0]) + F4(b.b[0] - b.a[0]) * f, v = F4(b.a[2]) + F4(b.b[2] - b.a[2]) * f, sweep = F4::zero();
    const F4 bow = z, offset = (u - F4(b.centre[0])) * s + (v - F4(b.centre[1])) * c;
    const u32 lanes = min(4u, b.width + 1 - x);
    for (u32 y = 0;; y++) {
      const F4 px = u + s * z, pz = v + c * z;
      for (u32 i = 0; i < lanes; i++) g.x[x + i][y] = px[int(i)], g.y[x + i][y] = h[int(i)], g.z[x + i][y] = pz[int(i)];
      if (y == b.rows) break;
      if (swedish) {
        // A raised wrist pulls in the upper pleats. Below them a broad wave
        // carries finer creases towards the hem.
        const f32 q = f32(y + 1) / f32(b.rows), free = 1 - q, hold = free * free * free * free;
        const F4 pleats = F4(.029f) * sin(F4(19.f) * f + F4(2.5f * q) - ridge + F4(.8f) * sin(F4(4.f) * f - F4(4.f * q))) +
                          F4(.012f) * sin(F4(43.f) * f - F4(5.f * q) + fine);
        const F4 billow = F4(.048f) + F4(.027f) * sin(t1 - F4(4.34f * q) + F4(1.13f) * f) + pleats;
        const F4 dz = F4(hold) * (bow + F4(.21f * q * hold)) + F4(1 - hold) * (billow - offset) - z;
        const F4 draw = F4(.126f + .044f * b.cheer) * sin(tail - F4(2.16f * q) + F4(.25f) * f);
        const F4 dx = F4(q) * (draw + F4(.027f) * sin(hem - F4(2.3f * q) + F4(2.1f) * f) + F4(.064f) * (F4(.5f) - f)) - sweep;
        const F4 scale = F4(step) / sqrt(F4(step * step) + dx * dx + dz * dz);
        sweep += scale * dx, u += scale * dx * c, v -= scale * dx * s, z += scale * dz, h -= scale * F4(step);
        continue;
      }
      const f32 q = f32(y) / f32(b.rows);
      const SinCos4 fold4 = sincos(F4(.14f) + F4(.23f) * sin(t1 - F4(4.f * q) - F4(8.f) * f) + F4(.19f) * sin(F4(25.f) * f - F4(1.7f * q) + roll));
      const F4 drift = F4(step) * fold4.cos;
      h -= drift * F4(sway.cos);
      if (visiting) u += drift * c * F4(sway.sin), v -= drift * s * F4(sway.sin);
      z += F4(step) * fold4.sin;
    }
  }
  g.write(b.width, b.rows, at + 3 * b.first, normal + 3 * b.first);
}

void wave(Span<const Flag> flags, Span<const Banner> banners, f64 seconds, f32 still, Span<f32> positions, Span<f32> normals) {
  EQ_PROFILE("flags");
  EQ_CHECK(positions.count == normals.count);
  Grid g;
  for (const Flag& f : flags) {
    EQ_CHECK(f.width && f.rows && f.width <= kMostColumns && f.rows <= kMostRows && 3 * (usize(f.first) + 8 + 4 * f.width * f.rows) <= positions.count, "a flag outside of the arrays");
    wave(f, seconds, still, g, positions.data, normals.data);
  }
  for (const Banner& b : banners) {
    EQ_CHECK(b.width && b.rows && b.width <= kMostColumns && b.rows <= kMostRows && 3 * (usize(b.first) + 4 * b.width * b.rows) <= positions.count, "a banner outside of the arrays");
    wave(b, seconds, g, positions.data, normals.data);
  }
}
}  // namespace eq::stage
