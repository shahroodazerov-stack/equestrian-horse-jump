#include "core/profile.h"
#include "core/scalar.h"
#include "core/wide_math.h"
#include "stage/stage.h"

namespace eq::stage {
namespace {
constexpr u32 kAcross = kMostClothColumns + 4, kDown = kMostClothRows + 4; // corners, up to a whole group of four
// Angles grow with the ride. They are folded in f64, where that costs no digits.
f32 turned(f64 a) {
  constexpr f64 turn = 6.283185307179586;
  return f32(a - turn * floor(a / turn + .5));
}
const F4 kSteps(0.f, 1.f, 2.f, 3.f);
EQ_INLINE F4 from(u32 i) { return toFloat(I4(i32(i))) + kSteps; }

// Corners of one cloth, row by row, and between them the normals of the two triangles of each square.
struct Sheet {
  alignas(16) f32 at[3][kDown][kAcross];
  alignas(16) f32 near[3][kDown + 1][kAcross + 4], far[3][kDown + 1][kAcross + 4]; // a rim of nothing around the squares
  EQ_INLINE V3x4 corner(u32 row, u32 column) const { return {F4::load(at[0][row] + column), F4::load(at[1][row] + column), F4::load(at[2][row] + column)}; }
  EQ_INLINE void put(u32 row, u32 column, const V3x4& p) { p.x.store(at[0][row] + column), p.y.store(at[1][row] + column), p.z.store(at[2][row] + column); }
  static EQ_INLINE V3x4 load(const f32 (&n)[3][kDown + 1][kAcross + 4], u32 row, u32 column) { return {F4::load(n[0][row] + column), F4::load(n[1][row] + column), F4::load(n[2][row] + column)}; }
  static EQ_INLINE void clear(f32 (&n)[3][kDown + 1][kAcross + 4], u32 row, u32 from, u32 to) {
    for (auto& axis : n)
      for (u32 i = from; i < to; i++) axis[row][i] = 0;
  }
  // A square has the corners a b above and d c below, and is cut from a to c.
  void write(u32 columns, u32 rows, f32 side, f32* positions, f32* normals) {
    // Square (row, column) lies at row + 1, column + 1.
    for (u32 c = 0; c < columns + 5; c += 4)
      for (auto* n : {&near, &far})
        for (auto& axis : *n) F4::zero().store(axis[0] + c), F4::zero().store(axis[rows + 1] + c);
    const F4 s(side);
    for (u32 r = 0; r < rows; r++) {
      for (u32 c = 0; c < columns; c += 4) {
        const V3x4 a = corner(r, c), b = corner(r, c + 1), d = corner(r + 1, c), e = corner(r + 1, c + 1);
        const V3x4 one = cross(e - b, a - b) * s, two = cross(a - d, e - d) * s;
        one.x.store(near[0][r + 1] + c + 1), one.y.store(near[1][r + 1] + c + 1), one.z.store(near[2][r + 1] + c + 1);
        two.x.store(far[0][r + 1] + c + 1), two.y.store(far[1][r + 1] + c + 1), two.z.store(far[2][r + 1] + c + 1);
      }
      clear(near, r + 1, 0, 1), clear(far, r + 1, 0, 1), clear(near, r + 1, columns + 1, columns + 5), clear(far, r + 1, columns + 1, columns + 5);
    }
    for (u32 r = 0; r <= rows; r++)
      for (u32 c = 0; c <= columns; c += 4) {
        // Of the square above and to the left a corner is c, of the one below and to the right a, and so on.
        const V3x4 n = load(near, r, c) + load(far, r, c) + load(near, r + 1, c + 1) + load(far, r + 1, c + 1) + load(near, r + 1, c) + load(far, r, c + 1);
        const F4 long_ = sqrt(n.x * n.x + n.y * n.y + n.z * n.z);
        const V3x4 unit = n * (F4(1.f) / select(long_ == F4::zero(), F4(1.f), long_)), p = corner(r, c);
        const u32 k = 3 * (r * (columns + 1) + c), lanes = min(4u, columns + 1 - c);
        for (u32 i = 0; i < lanes; i++) {
          positions[k + 3 * i] = p.x[int(i)], positions[k + 3 * i + 1] = p.y[int(i)], positions[k + 3 * i + 2] = p.z[int(i)];
          normals[k + 3 * i] = unit.x[int(i)], normals[k + 3 * i + 1] = unit.y[int(i)], normals[k + 3 * i + 2] = unit.z[int(i)];
        }
      }
  }
};

// Ten folds along the fly, however many squares it has: a flag with fewer cuts through them.
// One breeze over the open stands. A slower gust turns the whole row, and the free corners twist out of step.
void pennant(const Cloth& f, u32 columns, u32 rows, f64 seconds, Sheet& g) {
  const f64 phase = f.phase;
  const f32 own = sin(f.phase), gust = .15f * sin(turned(1.51 * seconds)) + .067f * cos(turned(2.3 * seconds + .4 * f64(own))), strength = .5f + .5f * sin(turned(1.92 * seconds + .73 * f64(own)));
  const f64 roll0 = -5.9 * seconds + phase + .26 * f64(sin(turned(3.1 * seconds + phase)));
  const F4 rolling(turned(roll0)), twice(turned(roll0 * 2.14)), scale(f.width / kFlyLength);
  constexpr u32 folds = 10;
  constexpr f32 wide = 1.f / folds, step = kFlyLength * wide;
  for (u32 r = 0; r <= rows; r += 4) {
    const F4 v = from(r) / f32(rows);
    F4 x = F4::zero(), y = F4(kHoist) * v, z = F4::zero();
    const u32 lanes = min(4u, rows + 1 - r);
    // Corners up to the fold that ends here.
    u32 next = 0;
    V3x4 was = {x, y, z};
    for (u32 c = 0;; c++) {
      for (; next <= columns && next * folds <= c * columns; next++) {
        const F4 part(f32(next * folds) / f32(columns) - f32(c) + 1.f);
        const V3x4 now = {x, y, z}, p = next * folds == c * columns ? now : was + (now - was) * part;
        const F4 X = F4(f.at[0]) + p.x * scale, Y = F4(f.at[1]) + p.y * scale, Z = F4(f.at[2]) + p.z * scale;
        for (u32 i = 0; i < lanes; i++) g.at[0][r + i][next] = X[int(i)], g.at[1][r + i][next] = Y[int(i)], g.at[2][r + i][next] = Z[int(i)];
      }
      if (c == folds) break;
      was = {x, y, z};
      const f32 t = (f32(c) + .5f) * wide;
      const F4 roll = F4(7.46f * t) + rolling + F4(.56f) * v, second = F4(7.46f * 2.14f * t) + twice + F4(.56f * 2.14f + 1.f) * v;
      const SinCos4 yaw = sincos(F4(1.01f + gust) + F4(.19f + .36f * t) * sin(roll) + F4(.16f * t) * sin(second));
      const SinCos4 pitch = sincos(F4(-.045f - (.4f - .25f * strength) * t) + F4(.11f * t) * cos(roll - F4(1.6f) * v));
      const F4 run = F4(step) * pitch.cos;
      x += run * yaw.cos, y += F4(step) * pitch.sin, z += run * yaw.sin;
    }
  }
}

// Down a strip from the fixed spar. One gust travels along the ridge and breaks into shorter waves.
void standard(const Cloth& f, u32 columns, u32 rows, f64 seconds, Sheet& g) {
  const f64 wave = seconds * 3.7 - .42 * f64(f.phase);
  const f32 gust = .5f + .5f * sin(turned(seconds * 1.73 - .24 * f64(f.phase))), step = 4.72f / f32(rows);
  const F4 first(turned(-wave + .37 * f64(sin(f.phase)))), second(turned(-1.48 * wave));
  for (u32 c = 0; c <= columns; c += 4) {
    const F4 u = from(c) / f32(columns), X = F4(f.at[0]) + u * F4(f.width);
    F4 x = F4::zero(), y = F4::zero(), z = F4::zero();
    for (u32 r = 0;; r++) {
      g.put(rows - r, c, {X + x, F4(f.at[1]) + y, F4(f.at[2]) + z});
      if (r == rows) break;
      const f32 q = (f32(r) + .5f) / f32(rows);
      const F4 a = F4(6.9f * q) + first;
      const SinCos4 pitch = sincos(F4(.046f + .108f * gust) + F4(.038f + .094f * q) * sin(a));
      const SinCos4 curl = sincos(F4(.085f + .38f * q) * cos(a + F4(.47f) * u) + F4(.085f) * sin(F4(11.f * q) + second + F4(2.4f) * u));
      const F4 down = F4(step) * pitch.cos;
      x += F4(step) * pitch.sin, y -= down * curl.cos, z += down * curl.sin;
    }
  }
}

// Tied back at its corners: it fills between the four pins, and the upper seam sags.
void tied(const Cloth& f, u32 columns, u32 rows, f64 seconds, Sheet& g) {
  const F4 slow(turned(seconds * 2.35 + f64(f.phase))), back(turned(-seconds * 2.35 + f64(f.phase))), phase(f.phase), one(1.f), s(f.sin), c(f.cos);
  const bool loose = f.use < .13f, spared = f.use > .93f, folded = f.use > .13f && f.use < .21f, left = f.lot < .5f;
  const f32 dent = f.lot > .86f ? .055f : 0.f;
  for (u32 r = 0; r <= rows; r++) {
    const f32 v = f32(r) / f32(rows), low = (v - .45f) / .28f;
    for (u32 i = 0; i <= columns; i += 4) {
      const F4 u = from(i) / f32(columns), across = u * (one - u) * F4(4.f), weight = across * F4(v * (1 - v) * 4);
      const F4 crease = F4(.018f) * sin(u * F4(47.f) + F4(1.8f * v) + phase) + F4(.012f) * cos(F4(71.f) * u - F4(4 * v));
      const F4 sag = across * F4(.032f + .036f * (1 - v)) + weight * F4(.013f) * sin(slow + u * F4(8.f));
      F4 z = weight * (F4(.043f) + F4(.024f) * sin(F4(10.f) * u + back) + crease) + F4(.015f) * across, h = F4(f.at[1] + kStripHeight * v) - sag, along = u;
      // One hangs a hand lower where a tie has gone, one has lost its corner, one was hit by a hoof.
      if (loose) h -= F4(.045f) * (left ? u : one - u);
      if (spared) h -= F4(.022f);
      if (dent > 0) {
        const F4 d = (u - F4(f.use)) * F4(f.width / .42f);
        z -= F4(dent) * exp(-(d * d) - F4(low * low));
      }
      if (folded && r == rows) {
        const F4 there = select(u == F4(left ? 0.f : 1.f), one, F4::zero());
        z += F4(.10f) * there, h -= F4(.17f) * there, along += there * (F4(.5f) - u) * F4(.05f);
      }
      const F4 w = F4(f.width) * along;
      g.put(r, i, {F4(f.at[0]) + w * c + s * z, h, F4(f.at[2]) + c * z - w * s});
    }
  }
}

// Laid over the front rail and tied. Below the bar a breeze lifts the loose hem.
void rail(const Cloth& f, u32 columns, u32 rows, f64 seconds, Sheet& g) {
  const F4 gusty(turned(3.93 * seconds + f64(f.phase))), phase(f.phase), side(f.sin), x(f.at[0]), width(f.width);
  const f32 slack = .7f + .044f * sin(f.phase), slope = .027f * cos(turned(5. * f64(f.phase)));
  for (u32 r = 0; r <= rows; r++)
    for (u32 i = 0; i <= columns; i += 4) {
      const F4 u = from(i) / f32(columns);
      F4 y(2.549f), z(r ? -3.189f : -3.264f);
      if (r > 1) {
        const f32 v = f32(r - 2) / f32(rows - 2);
        const F4 pleat = sin(F4(22.f) * u + phase + F4(.86f * v)) + F4(.52f) * cos(F4(41.f) * u - phase - F4(v));
        const F4 gust = F4(.5f) + F4(.5f) * sin(gusty + F4(4.f) * u - F4(2 * v));
        const F4 curl = F4(v * v) * gust * (F4(.6f) + F4(.4f) * cos(F4(8.f) * u + phase));
        y = F4(2.546f) - F4(v) * (F4(slack) + F4(slope) * (u - F4(.5f))) + F4(.012f * v) * pleat + F4(.026f) * curl;
        z = F4(-3.189f) + F4(v) * (F4(.032f) + F4(.019f) * pleat) + F4(.068f) * curl;
      }
      g.put(r, i, {side * (z - F4(45.f)), y, -side * (x + (u - F4(.5f)) * width)});
    }
}
}  // namespace

void hang(Span<const Cloth> cloths, u32 columns, u32 rows, f64 seconds, const f32 sun[3], Span<f32> positions, Span<f32> normals, Span<f32> tint) {
  EQ_PROFILE("cloths");
  EQ_CHECK(columns && rows > 1 && columns <= kMostClothColumns && rows <= kMostClothRows);
  const u32 corners = (columns + 1) * (rows + 1);
  EQ_CHECK(positions.count == cloths.count * corners * 3 && normals.count == positions.count && (!tint.count || tint.count == positions.count));
  Sheet g;
  for (usize i = 0; i < cloths.count; i++) {
    const Cloth& f = cloths[i];
    f32 *at = positions.data + 3 * corners * i, *normal = normals.data + 3 * corners * i;
    switch (f.kind) {
      case ClothKind::Pennant: pennant(f, columns, rows, seconds, g); break;
      case ClothKind::Standard: standard(f, columns, rows, seconds, g); break;
      case ClothKind::Tied: tied(f, columns, rows, seconds, g); break;
      case ClothKind::Rail: rail(f, columns, rows, seconds, g); break;
    }
    g.write(columns, rows, f.kind == ClothKind::Rail ? -1.f : 1.f, at, normal);
    // A pale woven panel lets some of the sun behind it through to the face that is seen.
    if (tint.count && f.kind == ClothKind::Standard)
      for (u32 k = 0; k < 3 * corners; k += 3) {
        const f32 through = max(0.f, -(sun[0] * normal[k] + sun[1] * normal[k + 1] + sun[2] * normal[k + 2])), gain = 1.86f * through / (.36f + through);
        f32* c = tint.data + 3 * corners * i + k;
        c[0] = 1 + 1.23f * gain, c[1] = 1 + gain, c[2] = 1 + .77f * gain;
      }
  }
}
}  // namespace eq::stage
