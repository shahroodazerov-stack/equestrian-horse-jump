#include "core/hash.h"
#include "core/memory.h"
#include "core/random.h"
#include "core/scalar.h"
#include "core/test.h"
#include "stage/stage.h"
namespace eq::stage {
static f32 apart(const f32* a, const f32* b) { return sqrt(square(a[0] - b[0]) + square(a[1] - b[1]) + square(a[2] - b[2])); }
EQ_TEST(cloth_keeps_its_length_and_its_seams) {
  ScratchScope s;
  Flag f[2] = {{{3, 2, -5}, 1.7f, sin(.4f), cos(.4f), .464f, .299f, .5f, 14, 5, 0}, {{9, 4, 7}, 3.1f, sin(2.f), cos(2.f), .8f, .4f, .2f, 18, 6, 288}};
  Banner b[3];
  u32 first = 288 + 8 + 4 * 18 * 6;
  for (u32 i = 0; i < 3; i++) {
    b[i] = {{0, 2, 0}, {1.1f, 2.1f, .1f}, {.55f, .05f}, .8f, sin(.1f), cos(.1f), .5f, i == 2 ? 48u : 37u, i == 2 ? 30u : 28u, first, BannerKind(i)};
    first += 4 * b[i].width * b[i].rows;
  }
  Span<f32> p = s.make<f32>(3 * first), n = s.make<f32>(3 * first);
  const auto corner = [&](u32 from, u32 rows, u32 x, u32 y, u32 k) { return &p[3 * (from + 4 * (x * rows + y) + k)]; };
  u64 h = kHashStart;
  for (const f64 seconds : {0., 3.7, 61.25, 5000.}) {
    wave(f, b, seconds, 0, p, n);
    for (const Flag& q : f) {
      for (u32 k = 0; k < 8; k++) EXPECT_NEAR(apart(&p[3 * (q.first + k)], q.grip), k % 4 < 2 ? .0907 : .8601, 1e-3);
      const u32 from = q.first + 8;
      for (u32 x = 0; x < q.width; x++)
        for (u32 y = 0; y < q.rows; y++) {
          EXPECT_NEAR(apart(corner(from, q.rows, x, y, 0), corner(from, q.rows, x, y, 1)), q.span / f32(q.width), 3e-6);
          if (x + 1 < q.width) EXPECT(apart(corner(from, q.rows, x, y, 1), corner(from, q.rows, x + 1, y, 0)) == 0 && apart(corner(from, q.rows, x, y, 3), corner(from, q.rows, x + 1, y, 2)) == 0);
          if (y + 1 < q.rows) EXPECT(apart(corner(from, q.rows, x, y, 2), corner(from, q.rows, x, y + 1, 0)) == 0);
        }
    }
    for (const Banner& q : b) {
      EXPECT(apart(corner(q.first, q.rows, 0, 0, 0), q.a) < 1e-6f && apart(corner(q.first, q.rows, q.width - 1, 0, 1), q.b) < 1e-5f);
      for (u32 x = 0; x < q.width; x++)
        for (u32 y = 0; y < q.rows; y++) EXPECT_NEAR(apart(corner(q.first, q.rows, x, y, 0), corner(q.first, q.rows, x, y, 2)), q.depth / f32(q.rows), 1e-5);
    }
    const f32 zero[3] = {};
    for (u32 k = 0; k < first; k++) EXPECT_NEAR(apart(&n[3 * k], zero), 1, 1e-5);
    h = hash64(p.data, p.bytes(), h), h = hash64(n.data, n.bytes(), h);
  }
  SAME_BITS("stage.cloth", h);
}
EQ_TEST(prints_meet_at_the_edges_of_tiles) {
  ScratchScope s;
  Random r(5);
  Print prints[24];
  for (Print& m : prints) {
    const f32 a = r.between(-3, 3), x = r.between(-.35f, .35f), v = r.between(-.15f, .15f);
    m = {x, v, sin(a), cos(a), .8f, r.between(.2f, 1.3f), r.between(0, .017f), r.chance(.5f) ? r.unit() : 0.f, r.between(-.4f, .4f), r.chance(.5f) ? 1.f : 0.f};
  }
  u64 h = kHashStart;
  for (const u32 segments : {14u, 24u}) {
    const u32 n = segments + 3, width = segments + 1;
    const f64 step = .4 / segments;
    // Two neighbours with their edge at x = 0.
    const Tile a{step, 40, 40, i32(99 * segments), i32(100 * segments), segments}, b{step, 40, 40, i32(100 * segments), i32(100 * segments), segments};
    Span<f32> ha = s.make<f32>(n * n), hb = s.make<f32>(n * n), tint = s.make<f32>(width * width);
    for (f32& t : tint) t = 1;
    press(a, prints, ha), press(b, prints, hb);
    f32 low = 0, high = 0;
    for (u32 j = 0; j < n; j++)
      for (u32 i = 0; i < 3; i++) EXPECT(ha[j * n + segments + i] == hb[j * n + i]);
    for (const f32 y : ha) low = min(low, y), high = max(high, y);
    EXPECT(low < -.012f && low >= -.018f && high > .005f && high <= .0105f);
    Span<f32> out[2][3];
    for (auto& o : out)
      for (auto& q : o) q = s.make<f32>(3 * width * width);
    cover(a, ha, {.3f, .1f, 1.2f, false}, 4, tint, out[0][0], out[0][1], out[0][2]);
    cover(b, hb, {.3f, .1f, 1.2f, false}, 4, tint, out[1][0], out[1][1], out[1][2]);
    for (u32 j = 0; j < width; j++)
      for (u32 what = 0; what < 3; what++)
        for (u32 k = 0; k < 3; k++) EXPECT(out[0][what][3 * (j * width + segments) + k] == out[1][what][3 * j * width + k]);
    h = hash64(out[1][0].data, out[1][0].bytes(), h), h = hash64(out[1][1].data, out[1][1].bytes(), h), h = hash64(out[1][2].data, out[1][2].bytes(), h);
  }
  SAME_BITS("stage.sand", h);
}
EQ_TEST(light_of_an_even_room) {
  ScratchScope s;
  constexpr u32 all = kAround * kUp;
  Span<f32> rays = s.make<f32>(2 * all), room = s.make<f32>(4 * all), sky = s.make<f32>(4 * all);
  for (u32 j = 0; j < kUp / 2; j++)
    for (u32 i = 0; i < kAround; i++) {
      const SinCos up = sincos((f32(j) + .5f) / f32(kUp) * kPi), a = sincos(((f32(i) + .5f) / f32(kAround) - .5f) * kTwoPi);
      const f32 ray[4] = {up.cos * a.cos, up.sin, up.cos * a.sin, up.cos * (kTwoPi / f32(kAround)) * (kPi / f32(kUp))};
      std::memcpy(&rays[4 * (j * kAround + i)], ray, 16);
    }
  // Half covered by grey walls, and a sky of another colour behind them.
  for (u32 i = 0; i < all; i++) room[4 * i] = room[4 * i + 1] = room[4 * i + 2] = .25f, room[4 * i + 3] = .5f, sky[4 * i] = .2f, sky[4 * i + 1] = .4f, sky[4 * i + 2] = 1;
  f32 out[27];
  lightAround({{50, 40, 64}, {0, 1.6f, 0}, {12, 1.3f, -31}}, rays, room, sky, out);
  // Half of the sphere with .35, .45 and .75.
  EXPECT_NEAR(out[0], .282095 * 6.2832 * .35, 2e-3);
  EXPECT_NEAR(out[1], .282095 * 6.2832 * .45, 2e-3);
  EXPECT_NEAR(out[5], .488603 * 3.1416 * .75, 4e-3);
  for (const u32 k : {2u, 3u, 4u, 5u, 7u, 8u}) EXPECT_NEAR(out[3 * k], 0, 1.5e-3);
  u64 h = kHashStart;
  h = hash64(out, sizeof out, h);
  SAME_BITS("stage.light", h);
}
EQ_TEST(only_the_wing_that_was_hit_moves) {
  constexpr u32 count = 400;
  Random r(9);
  f32 built[3 * count], out[3 * count];
  u8 which[count];
  // Around a fence 3.6 m wide and 1.2 m long. The horse goes along minus z.
  for (u32 i = 0; i < count; i++) built[3 * i] = r.between(-3.2f, 3.2f), built[3 * i + 1] = r.between(0, 2), built[3 * i + 2] = r.between(-1.6f, .4f);
  const f32 same[16] = {1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1};
  EXPECT(findWings(built, same, {3.6f, 1.2f, 1.6f}, which) == 15);
  u32 of[kWings] = {};
  for (u32 i = 0; i < count; i++) {
    const f32 *p = built + 3 * i, beside = abs(p[0]) - 1.8f;
    if (which[i] == kNoWing) {
      EXPECT(beside <= -.011f || beside >= 1.249f || p[1] < .005f || p[1] > 1.679f);
      continue;
    }
    of[which[i]]++;
    EXPECT((which[i] & 1) == (p[0] > 0) && (which[i] >> 1) == (p[2] < -.6f));
  }
  for (const u32 n : of) EXPECT(n > 10);
  // A lean of .08 about x: a turn, so no length changes.
  const SinCos a = sincos(.08f);
  f32 moves[kWings][16];
  for (auto& m : moves) std::memcpy(m, same, sizeof same);
  moves[1][5] = moves[1][10] = a.cos, moves[1][6] = -a.sin, moves[1][9] = a.sin, moves[1][13] = .3f * a.sin, moves[1][14] = .3f * (a.cos - 1);
  turnWings(built, which, moves, 2, out);
  for (u32 i = 0; i < count; i++) {
    const f32 *p = built + 3 * i, *q = out + 3 * i;
    if (which[i] != 1) {
      EXPECT(std::memcmp(p, q, 12) == 0);
      continue;
    }
    EXPECT_NEAR(q[0], p[0], 1e-6);
    EXPECT_NEAR(q[1] * q[1] + (q[2] + .3f) * (q[2] + .3f), p[1] * p[1] + (p[2] + .3f) * (p[2] + .3f), 1e-5);
    EXPECT(p[1] < .1f || q[2] < p[2]);
  }
  SAME_BITS("stage.wings", hash64(out, sizeof out, kHashStart));
  // The whole of a shape, in its own place, and back again.
  f32 whole[3 * count];
  std::memcpy(whole, built, sizeof built);
  turnWings(whole, {}, moves + 1, 1, whole);
  for (u32 i = 0; i < count; i++)
    if (which[i] == 1) EXPECT(std::memcmp(whole + 3 * i, out + 3 * i, 12) == 0);
  turnWings(built, {}, moves + 1, 0, whole);
  EXPECT(std::memcmp(whole, built, sizeof built) == 0);
}
EQ_TEST(grass_grows_beside_the_way_and_not_on_it) {
  ScratchScope s;
  constexpr u32 roots = 300, nx = 41, nz = 41;
  Random r(12);
  Span<f32> pattern = s.make<f32>(4 * roots), metres = s.make<f32>(nx * nz), out = s.make<f32>(4 * 4000);
  for (u32 i = 0; i < roots; i++) pattern[4 * i] = r.between(0, 4), pattern[4 * i + 1] = r.between(0, 4), pattern[4 * i + 2] = f32(i) / roots, pattern[4 * i + 3] = r.unit();
  // The way runs along x = 50.
  for (u32 j = 0; j < nz; j++)
    for (u32 i = 0; i < nx; i++) metres[j * nx + i] = abs(f32(i) * 2.5f - 50);
  const WayMap way{metres.data, nx, nz, 0, 0, 2.5f};
  const GrassSquare squares[] = {{48, 40, 1, .3f, 0, roots, 1, 2}, {48, 80, 1, .3f, 0, roots, 1, 2}, {12, 80, .5f, .9f, 100, 200, 0, 2}};
  Span<f32> ends = s.make<f32>(roots);
  for (f32& e : ends) e = 60;
  // A lens that sees everything, and later one that looks to the left of x = 14 and one for which every other root is too far.
  GrassLook look{};
  look.x = 50, look.z = 42, look.size = 4;
  for (u32 k = 0; k < 6; k++) look.sides[4 * k + 3] = 100;
  const u32 n = growGrass(look, squares, pattern, ends, way, out);
  u32 near = 0, far = 0, beside = 0;
  for (u32 i = 0; i < n; i++) {
    const f32 *p = &out[4 * i];
    EXPECT(p[3] >= 0 && p[3] < 1);
    if (p[0] < 20) {
      beside++;
      EXPECT(p[2] < .5f);
    } else if (p[1] < 60)
      near++;
    else
      far++;
  }
  // All of them around the camera, none that the hooves have trodden far away: the square lies within 3 m of the way.
  EXPECT(near == roots && far == 0 && beside == 50);
  EXPECT(growGrass(look, squares, pattern, ends, way, Span<f32>{out.data, 28}) == 7);
  SAME_BITS("stage.grass", hash64(out.data, 16 * usize(n), kHashStart));
  for (u32 i = 0; i < roots; i += 2) ends[i] = 1;
  const u32 half = growGrass(look, squares, pattern, ends, way, out);
  look.slack = 60;
  EXPECT(half < n && half >= n / 2 && growGrass(look, squares, pattern, ends, way, out) > n);
  // x < 14, and the width by which a square was allowed to stand beside the picture.
  look.slack = 0, look.sides[0] = -1, look.sides[3] = 14 + 4 * .71 - kGrassBeside;
  for (f32& e : ends) e = 60;
  const u32 left = growGrass(look, squares, pattern, ends, way, out);
  EXPECT(left > 0 && left < beside);
  for (u32 i = 0; i < left; i++) EXPECT(out[4 * i] <= 14);
}
EQ_TEST(cloths_hang_by_their_seams) {
  ScratchScope s;
  constexpr u32 columns = 10, rows = 6, corners = (columns + 1) * (rows + 1), count = 4;
  Cloth cloths[count] = {{{5, .1f, 8}, .6f, .8f, 3, 4.4f, .16f, .3f, ClothKind::Tied}, {{-12, 0, 0}, 1, 0, 1.4f, 3.f, 0, 0, ClothKind::Rail}, {{5, .1f, 8}, 0, 1, 3, 4.4f, .5f, .95f, ClothKind::Tied}, {{7, 0, 0}, -1, 0, 1.2f, 1.f, 0, 0, ClothKind::Rail}};
  Span<f32> at = s.make<f32>(count * corners * 3), normal = s.make<f32>(count * corners * 3), again = s.make<f32>(count * corners * 3);
  u64 all = kHashStart;
  for (const f64 seconds : {0., 17.3, 1804.77}) {
    hang(cloths, columns, rows, seconds, at, normal);
    const auto corner = [&](u32 cloth, u32 row, u32 column) { return at.data + 3 * (cloth * corners + row * (columns + 1) + column); };
    // The pins of a tied panel stay where they are, and the middle fills with air but never by more than a hand.
    const f32 *left = corner(2, 0, 0), *right = corner(2, rows, columns);
    EXPECT(abs(left[0] - 5) < 1e-6f && abs(left[1] - .1f) < 1e-6f && abs(left[2] - 8) < .06f && abs(right[0] - 8) < 1e-5f && abs(right[1] - .1f - kStripHeight) < 1e-5f);
    for (u32 i = 0; i < corners; i++) EXPECT(abs(corner(2, 0, 0)[3 * i + 2] - 8) < .2f);
    // Over the rail they do not move, below it they do, and each lies on its own side of the ring.
    for (u32 c = 0; c <= columns; c++) EXPECT(corner(1, 0, c)[1] == 2.549f && corner(1, 1, c)[1] == 2.549f && corner(1, rows, c)[1] < 2.f && corner(1, 0, c)[0] < -48 && corner(3, 0, c)[0] > 48);
    for (u32 i = 0; i < count * corners; i++) EXPECT(abs(normal[3 * i] * normal[3 * i] + normal[3 * i + 1] * normal[3 * i + 1] + normal[3 * i + 2] * normal[3 * i + 2] - 1) < 1e-5f);
    all = hash64(at.data, 4 * at.count, hash64(normal.data, 4 * normal.count, all));
  }
  // The same cloths once more, one after the other: none leaves anything behind for the next.
  for (u32 i = 0; i < count; i++) hang({cloths + i, 1}, columns, rows, 1804.77, {again.data + 3 * corners * i, 3 * corners}, {normal.data + 3 * corners * i, 3 * corners});
  for (u32 i = 0; i < at.count; i++) EXPECT(at[i] == again[i]);
  // A sheet that hangs free is as wide and as long as it was cut, however it blows.
  constexpr u32 wide = 24, tall = 29;
  const Cloth sheet{{17.2f, 20.22f, -47}, 1, 0, 3.46f, 4.9f, 8.04f, 0, ClothKind::Hung};
  Span<f32> hung = s.make<f32>((wide + 1) * (tall + 1) * 3), light = s.make<f32>(hung.count);
  for (const f64 seconds : {0., 44.4, 2399.96}) {
    hang({&sheet, 1}, wide, tall, seconds, hung, light);
    const auto apart = [&](u32 a, u32 b) { return length(Vec3{hung[3 * a], hung[3 * a + 1], hung[3 * a + 2]} - Vec3{hung[3 * b], hung[3 * b + 1], hung[3 * b + 2]}); };
    for (u32 r = 0; r <= tall; r++)
      for (u32 c = 0; c <= wide; c++) {
        const u32 k = r * (wide + 1) + c;
        if (r) EXPECT(abs(apart(k, k - wide - 1) - 8.04f / tall) < 1e-5f);
        else EXPECT(hung[3 * k + 1] == 20.22f);
        if (c) EXPECT(abs(apart(k, k - 1) - 3.46f / wide) < .004f);
        EXPECT(light[3 * k] > .5f);
      }
    all = hash64(hung.data, 4 * hung.count, hash64(light.data, 4 * light.count, all));
  }
  SAME_BITS("stage.cloths", all);
}
EQ_TEST(water_stands_still_at_the_boards_and_rings_run_out) {
  ScratchScope s;
  constexpr u32 wide = 21, deep = 13, count = wide * deep, room = (count + 3) & ~3u;
  Span<f32> rest = s.make<f32>(4 * room), at = s.make<f32>(3 * count), normal = s.make<f32>(3 * count), colour = s.make<f32>(4 * count);
  for (u32 i = 0; i < count; i++) {
    const f32 x = f32(i % wide) * .1f - 1, z = f32(i / wide) * .1f - .6f;
    rest[i] = x, rest[room + i] = z, rest[2 * room + i] = .052f, rest[3 * room + i] = i % wide == 0 || i % wide == wide - 1 ? 0.f : 1.f;
    colour[4 * i] = 5;
  }
  const Splash hits[2] = {{.2f, .1f, .3f}, {-.5f, 0, 1.7f}};
  EXPECT(!ripple(rest, {hits, 0}, 812.5, count, at, normal, colour));
  f32 plain = 0;
  for (u32 i = 0; i < count; i++) plain = max(plain, abs(at[3 * i + 1] - .052f));
  EXPECT(plain > .003f && plain < .0101f);
  EXPECT(ripple(rest, hits, 812.5, count, at, normal, colour));
  f32 high = 0;
  for (u32 i = 0; i < count; i++) {
    const f32* n = &normal[3 * i];
    EXPECT_NEAR(n[0] * n[0] + n[1] * n[1] + n[2] * n[2], 1, 1e-5);
    EXPECT(colour[4 * i] == 5 && colour[4 * i + 3] >= 0 && colour[4 * i + 3] <= 1);
    if (i % wide == 0) EXPECT(at[3 * i + 1] == .052f && n[1] == 1 && colour[4 * i + 3] == 0);
    high = max(high, at[3 * i + 1] - .052f);
  }
  EXPECT(high > plain + .003f);
  // The second hoof was too long ago to be seen, so it leaves nothing.
  Span<f32> again = s.make<f32>(3 * count);
  ripple(rest, {hits, 1}, 812.5, count, again, normal, colour);
  for (u32 i = 0; i < count; i++) EXPECT(again[3 * i + 1] == at[3 * i + 1]);
}
EQ_TEST(grass_squares_from_near_to_far_and_asked_for_once) {
  ScratchScope s;
  constexpr u32 all = kGrassAcross * kGrassAcross;
  Span<GrassPatch> known = s.make<GrassPatch>(all);
  for (GrassPatch& q : known) q = {};
  Span<u32> cells = s.make<u32>(128);
  for (u32 i = 0; i < 64; i++) cells[2 * i] = 10 * i, cells[2 * i + 1] = 10;
  Span<GrassSquare> out = s.make<GrassSquare>(900);
  Span<i32> missing = s.make<i32>(2 * 500);
  GrassLook look{};
  look.x = -31.3, look.z = 802.9, look.size = 3.5, look.reach = 36, look.full = 12;
  // Looks along x, a right angle wide, and nothing limits it above, below or far away.
  const f64 h = .7071067811865476, more = look.size * .71 + .5, planes[6][4] = {{h, 0, h, more - h * (look.x + look.z)}, {h, 0, -h, more - h * (look.x - look.z)}, {0, 1, 0, 50}, {0, -1, 0, 50}, {1, 0, 0, 1000}, {-1, 0, 0, 1000}};
  for (u32 k = 0; k < 24; k++) look.sides[k] = planes[k / 4][k % 4];
  u32 told = 0, turns = 0;
  i32 n = 0;
  while ((n = findGrass(look, known, cells, out, missing)) < 0 && turns++ < 9)
    for (i32 i = 0; i < -n; i++) {
      const i32 a = missing[2 * i], b = missing[2 * i + 1];
      known[(u32(b) & 63) * 64 + (u32(a) & 63)] = {a, b, 1.f, abs(f32(b - 229)), .5f, (a + b) % 9 == 0 ? kGrassWet : kGrassDry};
      told++;
    }
  EXPECT(n > 60 && turns == 1 && told > 350);
  f64 last = 0;
  for (i32 i = 0; i < n; i++) {
    const f64 X = out[i].x + 1.75, Z = out[i].z + 1.75, u = max(0., abs(X - look.x) - 1.75), v = max(0., abs(Z - look.z) - 1.75), d = sqrt(u * u + v * v);
    EXPECT(d >= last - 1e-4 && d < look.reach && X - look.x > abs(Z - look.z) - 2 * more);
    EXPECT(out[i].keep >= 0 && out[i].keep <= 1.18f && out[i].count == 10 && out[i].trodden == 0);
    last = d;
  }
  // None of those that lie under water, and beside the way only once it stands there.
  for (i32 i = 0; i < n; i++) EXPECT((i32(floor(out[i].x / 3.5f + .5f)) + i32(floor(out[i].z / 3.5f + .5f))) % 9 != 0);
  look.stalks = 1;
  const i32 fewer = findGrass(look, known, cells, out, missing);
  EXPECT(fewer < n && fewer > 0);
  look.stalks = 0, look.sinks = 1;
  EXPECT(findGrass(look, known, cells, out, missing) == n);
  u32 trodden = 0;
  for (i32 i = 0; i < n; i++) trodden += out[i].trodden;
  EXPECT(trodden > 0 && trodden < u32(n));
  // Less room than it takes: the first ones, and no more.
  EXPECT(findGrass(look, known, cells, Span<GrassSquare>{out.data, 7}, missing) == 7);
  EXPECT(findGrass(look, known, cells, out, missing) == n);
  SAME_BITS("stage.grass_squares", hash64(out.data, sizeof(GrassSquare) * usize(n), kHashStart));
}
EQ_TEST(rows_in_sight_like_one_after_the_other) {
  Random r(77);
  u32 missing = 0, counted = 0;
  for (u32 turn = 0; turn < 400; turn++) {
    f32 balls[4 * 37];
    const u32 count = 1 + r.below(37), front = r.below(count + 2);
    for (u32 i = 0; i < count; i++) balls[4 * i] = r.between(-60, 60), balls[4 * i + 1] = r.between(0, 5), balls[4 * i + 2] = r.between(-60, 60), balls[4 * i + 3] = r.between(.1f, 3);
    RowView v;
    // Walls of a box around some place, turned about y.
    const SinCos a = sincos(r.between(0, 6));
    const f32 n[6][3] = {{a.cos, 0, a.sin}, {-a.cos, 0, -a.sin}, {-a.sin, 0, a.cos}, {a.sin, 0, -a.cos}, {0, 1, 0}, {0, -1, 0}};
    for (u32 k = 0; k < 6; k++) {
      for (u32 c = 0; c < 3; c++) v.planes[4 * k + c] = n[k][c];
      v.planes[4 * k + 3] = r.between(2, 45), v.reach[k] = turn % 2 ? r.between(0, .8f) : 0.f;
    }
    u32 near = 0;
    bool lost = false;
    for (u32 i = 0; i < count; i++) {
      const f32* b = balls + 4 * i;
      f32 least = 1e30f;
      for (u32 k = 0; k < 6; k++) {
        const f32* p = v.planes + 4 * k;
        least = min(least, p[0] * b[0] + p[1] * b[1] + (p[2] * b[2] + p[3]) + (2 * b[3] + 3) * v.reach[k]);
      }
      const f32 depth = least + b[3];
      lost |= depth > 0 && i >= front;
      near += depth > -1.2f;
    }
    const u32 got = rowsInSight({balls, 4 * usize(count)}, front, v, 1.2f);
    EXPECT(got == (lost ? kRowMissing : near));
    lost ? missing++ : counted++;
  }
  EXPECT(missing > 30 && counted > 30);
}
EQ_TEST(balls_of_rows_hold_their_shapes) {
  Random r(31);
  const f32 shape[4] = {.2f, .9f, -.1f, 1.1f};
  f32 world[16] = {}, rows[16 * 20] = {}, balls[4 * 20];
  const SinCos w = sincos(.7f);
  world[0] = w.cos, world[2] = -w.sin, world[5] = 1, world[8] = w.sin, world[10] = w.cos, world[12] = 40, world[14] = -7, world[15] = 1;
  for (u32 i = 0; i < 20; i++) {
    f32* m = rows + 16 * i;
    const SinCos a = sincos(r.between(0, 6));
    const f32 k = r.between(.5f, 2), tall = r.between(.5f, 2);
    m[0] = k * a.cos, m[2] = -k * a.sin, m[5] = tall, m[8] = k * a.sin, m[10] = k * a.cos, m[12] = r.between(-9, 9), m[13] = r.between(0, 2), m[14] = r.between(-9, 9), m[15] = 1;
  }
  ballsOfRows(rows, world, shape, .35f, balls);
  const auto through = [](const f32* m, const f32* p, f32* out) {
    for (u32 c = 0; c < 3; c++) out[c] = m[c] * p[0] + m[4 + c] * p[1] + m[8 + c] * p[2] + m[12 + c];
  };
  for (u32 i = 0; i < 20; i++)
    for (u32 k = 0; k < 50; k++) {
      // Any point of the shape's ball lies in the ball of its row.
      f32 d[3] = {r.between(-1, 1), r.between(-1, 1), r.between(-1, 1)}, a[3], b[3];
      const f32 l = shape[3] / sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 1e-9f);
      for (u32 c = 0; c < 3; c++) d[c] = shape[c] + d[c] * l;
      through(rows + 16 * i, d, a), through(world, a, b);
      const f32 *q = balls + 4 * i, x = b[0] - q[0], y = b[1] - q[1], z = b[2] - q[2];
      EXPECT(sqrt(x * x + y * y + z * z) <= q[3] - .35f + 1e-4f);
    }
  SAME_BITS("stage.balls", hash64(balls, sizeof balls, kHashStart));
}
EQ_TEST(sand_from_a_hoof_flies_and_lies_down_again) {
  constexpr u32 room = 600;
  static f32 at[16 * room], dye[3 * room], fewer[16 * room];
  const f32 grain[3] = {.5f, .45f, .4f};
  Plume p[2] = {{748391, 121, .08f, .72f, .9f, 0, 12, -30, sin(.4f), cos(.4f), 0}, {754294, 97, .05f, .6f, .9f, .4f, 12, -30, sin(.5f), cos(.5f), 1}};
  const u32 n = spray(p, .3f, grain, at, dye);
  EXPECT(n > 180 && n <= 218);
  for (u32 i = 0; i < n; i++) {
    const f32 *m = at + 16 * i, x = m[12] - 12, z = m[14] + 30;
    EXPECT(m[13] >= .007f && m[13] < .4f && x * x + z * z < 1);
    EXPECT_NEAR(m[0] * m[4] + m[1] * m[5], 0, 1e-6);
    EXPECT(m[10] > 0 && m[15] == 1 && dye[3 * i] > dye[3 * i + 2]);
  }
  SAME_BITS("stage.spray", combine(hash64(at, 64 * n, kHashStart), hash64(dye, 12 * n, kHashStart)));
  // With less room the first ones are the same.
  EXPECT(spray(p, .3f, grain, {fewer, 16 * 50}, dye) == 50 && std::memcmp(fewer, at, 64 * 50) == 0);
  p[0].age = p[1].age = .6f;
  EXPECT(spray(p, .3f, grain, at, dye) == 0);
}
}  // namespace eq::stage
