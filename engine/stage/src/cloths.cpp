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
  // The two tangents at each corner, taken over both neighbours. A sheet that keeps its lengths needs no more, and the light
  // on it does not lean to one diagonal of the weave.
  void writeEven(u32 columns, u32 rows, f32* positions, f32* normals) {
    for (auto& axis : at)
      for (u32 r = 0; r <= rows; r++) axis[r][columns + 1] = axis[r][columns];
    for (u32 r = 0; r <= rows; r++)
      for (u32 c = 0; c <= columns; c += 4) {
        const V3x4 p = corner(r, c);
        const auto before = [&](const f32* row) { return c ? F4::load(row + c - 1) : F4(row[0], row[0], row[1], row[2]); };
        const V3x4 along = corner(r, c + 1) - V3x4{before(at[0][r]), before(at[1][r]), before(at[2][r])};
        const V3x4 n = cross(along, corner(r ? r - 1 : 0, c) - corner(min(r + 1, rows), c));
        store(p, n * (F4(1.f) / sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), r * (columns + 1) + c, min(4u, columns + 1 - c), positions, normals);
      }
  }
  static EQ_INLINE void store(const V3x4& p, const V3x4& unit, u32 corner, u32 lanes, f32* positions, f32* normals) {
    const u32 k = 3 * corner;
    for (u32 i = 0; i < lanes; i++) {
      positions[k + 3 * i] = p.x[int(i)], positions[k + 3 * i + 1] = p.y[int(i)], positions[k + 3 * i + 2] = p.z[int(i)];
      normals[k + 3 * i] = unit.x[int(i)], normals[k + 3 * i + 1] = unit.y[int(i)], normals[k + 3 * i + 2] = unit.z[int(i)];
    }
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
        store(p, unit, r * (columns + 1) + c, min(4u, columns + 1 - c), positions, normals);
      }
  }
};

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

// Free from its rod down. The cut lengths hold across and down: where the folds get deeper, the sheet gets narrower.
void hung(const Cloth& f, u32 columns, u32 rows, f64 seconds, Sheet& g) {
  constexpr f32 kPi = 3.14159265f;
  alignas(16) f32 fold[3][kAcross], wave[kAcross], across[kAcross];
  for (u32 i = 0; i <= columns; i += 4) {
    const F4 u = from(i) / f32(columns), main = u * F4(5.3f * kPi) + F4(f.phase);
    (F4(.096f) * sin(main) + F4(.024f) * sin(u * F4(13.41f * kPi) + F4(1.79f * f.phase))).store(fold[0] + i);
    (F4(.052f) * cos(main)).store(fold[1] + i), (F4(.052f) * sin(u * F4(8.78f) + F4(f.phase))).store(fold[2] + i);
  }
  const f32 dx = f.width / f32(columns), dy = f.use / f32(rows);
  const f32 flutter = sin(turned(1.052 * seconds + f64(f.phase))), roll = sin(turned(.853 * seconds + 1.12 * f64(f.phase)));
  for (u32 r = 0; r <= rows; r++) {
    const f32 v = f32(r) / f32(rows), belly = 1 - exp(-5.6f * v), left = .101f * flutter * v * v;
    const f32 billow = .183f * roll * v * v + .089f * sin(v * kPi);
    const f32 a = belly * (.9f + .187f * sin(4.91f * v + f.phase)), b = belly * sin(v * 4 + f.phase + .31f * flutter), c = belly * cos(2 * v + f.phase + .44f * roll);
    for (u32 i = 0; i <= columns; i += 4)
      (F4(billow) + F4(a) * F4::load(fold[0] + i) + F4(b) * F4::load(fold[1] + i) + F4(c) * F4::load(fold[2] + i)).store(wave + i);
    across[0] = 0;
    for (u32 i = 1; i <= columns; i++) {
      const f32 gap = wave[i] - wave[i - 1];
      across[i] = across[i - 1] + sqrt(dx * dx - gap * gap);
    }
    const F4 middle(f.at[0] + left - .5f * across[columns]);
    for (u32 i = 0; i <= columns; i += 4) {
      const F4 u = middle + F4::load(across + i), d = F4(f.at[2]) + F4::load(wave + i);
      V3x4 p{F4(f.cos) * u + F4(f.sin) * d, F4(f.at[1]), F4(f.cos) * d - F4(f.sin) * u};
      if (r) {
        const V3x4 over = g.corner(r - 1, i);
        const F4 x = p.x - over.x, z = p.z - over.z;
        p.y = over.y - sqrt(F4(dy * dy) - x * x - z * z);
      }
      g.put(r, i, p);
    }
  }
}
}  // namespace

void hang(Span<const Cloth> cloths, u32 columns, u32 rows, f64 seconds, Span<f32> positions, Span<f32> normals) {
  EQ_PROFILE("cloths");
  EQ_CHECK(columns && rows > 1 && columns <= kMostClothColumns && rows <= kMostClothRows);
  const u32 corners = (columns + 1) * (rows + 1);
  EQ_CHECK(positions.count == cloths.count * corners * 3 && normals.count == positions.count);
  Sheet g;
  for (usize i = 0; i < cloths.count; i++) {
    const Cloth& f = cloths[i];
    f32 *at = positions.data + 3 * corners * i, *normal = normals.data + 3 * corners * i;
    switch (f.kind) {
      case ClothKind::Tied: tied(f, columns, rows, seconds, g); break;
      case ClothKind::Hung: hung(f, columns, rows, seconds, g); break;
      case ClothKind::Rail: rail(f, columns, rows, seconds, g); break;
    }
    if (f.kind == ClothKind::Hung) g.writeEven(columns, rows, at, normal);
    else g.write(columns, rows, f.kind == ClothKind::Rail ? -1.f : 1.f, at, normal);
  }
}
}  // namespace eq::stage
