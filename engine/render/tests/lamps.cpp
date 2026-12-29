#include "render/lamps.h"
#include "test.h"
using namespace eq;
using namespace eq::render;
namespace {
struct Dice { u32 s; f32 operator()() { s = s * 1664525u + 1013904223u; return f32(s >> 8) / 16777216.f; } };
const Aabb ring{{-45, 0, -65}, {45, 14, 65}};
struct Built {
  std::vector<u8> store, scratch; LampField field; LampReport report;
  Built(const LampLayout& l, const std::vector<Lamp>& lamps, const Rays* things = nullptr) : store(l.bytes()), scratch(LampField::scratchFor(l, u32(lamps.size()))), field(l, store.data()) {
    report = field.build({lamps.data(), u32(lamps.size())}, ring, scratch.data(), scratch.size(), things);
  }
};
// Six trusses across the ring with twenty fittings each, as over the final in Geneva.
std::vector<Lamp> hall() {
  std::vector<Lamp> out;
  for (int z = 0; z < 6; z++) for (int x = 0; x < 20; x++) {
    Lamp l; l.at = {-38.f + 4.f * f32(x), 15, -50.f + 20.f * f32(z)}; l.to = normalize(Vec3{x % 3 ? .1f : -.25f, -1, z % 2 ? .3f : -.3f});
    l.light = Vec3{1, .97f, .92f} * 160.f; l.inner = .92f; l.outer = .55f; l.spill = .03f; l.range = 45; l.size = .25f; out.push_back(l);
  }
  return out;
}
// Four masts with twenty lamps each.
std::vector<Lamp> night() {
  std::vector<Lamp> out; Dice dice{7};
  for (int m = 0; m < 4; m++) for (int i = 0; i < 20; i++) {
    Lamp l; f32 sx = m & 1 ? 1.f : -1.f, sz = m & 2 ? 1.f : -1.f;
    l.at = {sx * 58 + .8f * f32(i % 5), 27 + .8f * f32(i / 5), sz * 60}; l.to = normalize(Vec3{-sx * 50 * dice(), 0, -sz * 60 * dice()} - Vec3{0, 27, 0});
    l.light = Vec3{.97f, 1, 1.04f} * 2600.f; l.inner = .98f; l.outer = .85f; l.spill = .02f; l.range = 170; l.size = .3f; out.push_back(l);
  }
  return out;
}
Vec3 truth(const std::vector<Lamp>& lamps, Vec3 p, Vec3 n) {
  Vec3 sum; for (const Lamp& l : lamps) { Arrival a = arrives(l, p); sum += a.light * max(0.f, dot(n, a.way)); } return sum;
}
void near(const char* name, const LampLayout& layout, const std::vector<Lamp>& lamps, f32 floorMean, f32 allMean) {
  Built b(layout, lamps); Dice dice{11}, even{5};
  f32 usual = 0; for (int i = 0; i < 2000; i++) usual += luminance(truth(lamps, {ring.lo.x + 90 * even(), 0, ring.lo.z + 130 * even()}, {0, 1, 0})) / 2000;
  f32 floor = 0, all = 0, worst = 0, bias = 0; int n = 0;
  for (int i = 0; i < 4000; i++) {
    Vec3 p{ring.lo.x + 90 * dice(), 3 * dice() * dice(), ring.lo.z + 130 * dice()};
    f32 y = i & 1 ? 1.f : 2 * dice() - .7f, a = 2 * kPi * dice(), r = eq::sqrt(max(0.f, 1 - y * y));
    Vec3 to = normalize(i & 1 ? Vec3{0, 1, 0} : Vec3{r * eq::cos(a), y, r * eq::sin(a)});
    auto lit = b.field.irradiance(p, to); f32 got = luminance(lit.alone + lit.soft), want = luminance(truth(lamps, p, to));
    f32 off = eq::abs(got - want) / usual;
    if (i & 1) { floor += off; bias += (got - want) / usual; worst = max(worst, off); } else all += off;
    n++;
  }
  floor /= f32(n / 2); all /= f32(n / 2); bias /= f32(n / 2);
  std::printf("  %-14s %3u lamps, %2u alone, most %u, mean %.1f, %2u rounds. Off, of the usual light, on the floor %.1f%% (mean %+.1f%%, worst %.0f%%), all ways %.1f%%\n", name, b.report.lamps, b.report.alone, b.report.most, b.report.mean, b.report.rounds, 100 * floor, 100 * bias, 100 * worst, 100 * all);
  SEE(b.report.most <= layout.perCell);
  SEE(b.report.rounds < 64);
  SEE(floor < floorMean, "%f", floor); SEE(all < allMean, "%f", all); SEE(eq::abs(bias) < .04f, "%f", bias);
}
}
TEST(lamps_as_bright_as_asking_each) {
  near("hall", wideLayout, hall(), .16f, .11f); near("night", wideLayout, night(), .05f, .125f);
  near("hall, small", smallLayout, hall(), .29f, .17f); near("night, small", smallLayout, night(), .08f, .12f);
}
TEST(lamps_leave_no_edge) {
  // Along a line over the sand no step may be larger than the lamps themselves make.
  for (auto& lamps : {hall(), night()}) {
    Built b(wideLayout, lamps); f32 was = 0, wasTrue = 0, worst = 0;
    for (int i = 0; i < 90000; i++) {
      Vec3 p{-44.9f + .001f * f32(i), .4f, 13.7f + .0003f * f32(i)}, n = normalize(Vec3{.3f, .8f, -.2f});
      auto lit = b.field.irradiance(p, n); f32 got = luminance(lit.alone + lit.soft), want = luminance(truth(lamps, p, n));
      if (i) worst = max(worst, eq::abs(got - was) / got - eq::abs(want - wasTrue) / want);
      was = got; wasTrue = want;
    }
    SEE(worst < .002f, "%f in a millimetre", worst);
  }
}
TEST(lamps_nobody_missing_in_a_cell) {
  // Whoever is over the threshold at a point is in the list of its cell.
  auto lamps = night(); Built b(wideLayout, lamps); Dice dice{3};
  for (int i = 0; i < 20000; i++) {
    Vec3 p{ring.lo.x + 90 * dice(), 14 * dice(), ring.lo.z + 130 * dice()}; f32 limit = b.field.limitAt(p); u32 over = 0;
    for (const Lamp& l : lamps) if (luminance(arrives(l, p).light) > limit * 1.0001f) over++;
    MUST(over <= b.field.lampsIn(b.field.cellAt(p)).count, "%u over, %zu listed", over, b.field.lampsIn(b.field.cellAt(p)).count);
  }
}
TEST(lamps_that_move_and_dim) {
  Built b(wideLayout, {}); Vec3 p{3, 0, 4}, up{0, 1, 0};
  SEE(luminance(b.field.irradiance(p, up).alone) == 0);
  Lamp spot; spot.at = {3, 10, 4}; spot.light = {500, 500, 500}; spot.inner = .99f; spot.outer = .97f; spot.range = 100; spot.size = .1f;
  b.field.move(1, &spot); f32 lit = luminance(b.field.irradiance(p, up).alone);
  SEE(eq::abs(lit - 5) < .05f, "%f", lit); SEE(luminance(b.field.irradiance({8, 0, 4}, up).alone) < 1e-4f);
  b.field.move(1, nullptr); SEE(luminance(b.field.irradiance(p, up).alone) == 0);
  Built h(wideLayout, hall()); auto a = h.field.irradiance(p, up); h.field.dim(.25f); auto c = h.field.irradiance(p, up);
  SEE(eq::abs(luminance(c.alone + c.soft) / luminance(a.alone + a.soft) - .25f) < 1e-4f);
}
TEST(lamps_tube_like_many_points) {
  Lamp tube; tube.at = {0, 6, 0}; tube.tube = {4, 0, 0}; tube.light = {100, 100, 100}; tube.range = 1000; tube.size = .05f;
  for (Vec3 p : {Vec3{0, 0, 0}, Vec3{3, 1, 2}, Vec3{7, 0, 1}, Vec3{-12, 0, 5}}) {
    f32 sum = 0; for (int i = 0; i < 400; i++) { Vec3 w = tube.at + tube.tube * ((f32(i) + .5f) / 200 - 1) - p; Arrival a = arrives(tube, p); sum += .25f * max(0.f, dot(a.way, normalize(w))) / dot(w, w); }
    // On a surface that looks at it.
    f32 got = arrives(tube, p).light.x; SEE(eq::abs(got / sum - 1) < .01f, "%f for %f", got, sum);
  }
}

TEST(lamps_shaded_by_a_balcony_and_a_cube) {
  // A balcony seven metres up along one side, fourteen metres deep, and the cube with the screens over the middle.
  std::vector<f32> soup;
  auto box = [&](Vec3 lo, Vec3 hi) {
    for (u32 a = 0; a < 3; a++) for (u32 side = 0; side < 2; side++) {
      const u32 b = (a + 1) % 3, c = (a + 2) % 3; Vec3 p[4];
      for (u32 k = 0; k < 4; k++) { p[k][a] = side ? hi[a] : lo[a]; p[k][b] = (k == 1 || k == 2) ? hi[b] : lo[b]; p[k][c] = k > 1 ? hi[c] : lo[c]; }
      const u32 way[2][6] = {{0, 2, 1, 0, 3, 2}, {0, 1, 2, 0, 2, 3}};
      for (u32 k : way[side]) soup.insert(soup.end(), {p[k].x, p[k].y, p[k].z});
    }
  };
  box({31, 7, -65}, {45, 7.6f, 65}); box({-4, 9, -4}, {4, 13, 4});
  Rays things; things.build(soup.data(), u32(soup.size() / 9));
  SEE(things.inside({40, 7.3f, 10}) && things.inside({0, 11, 0}) && !things.inside({40, 4, 10}));
  const auto lamps = hall(); Built open(wideLayout, lamps), b(wideLayout, lamps, &things);
  auto real = [&](Vec3 p, Vec3 n) { Vec3 sum; for (const Lamp& l : lamps) if (!things.blocked(p, l.at, .03f, .3f)) { Arrival a = arrives(l, p); sum += a.light * max(0.f, dot(n, a.way)); } return luminance(sum); };
  auto says = [&](const Built& q, Vec3 p) { auto lit = q.field.irradiance(p, {0, 1, 0}); return luminance(lit.alone + lit.soft); };
  // As a mean over strips along the ring: in the open as before, deep under the balcony dark, and it falls between them.
  f32 truthAt[9] = {}, saidAt[9] = {}, freeAt[9] = {}; Dice dice{3};
  for (int i = 0; i < 9 * 900; i++) { const int k = i % 9; const Vec3 p{-45 + 10 * (f32(k) + dice()), .12f, -60 + 120 * dice()}; truthAt[k] += real(p, {0, 1, 0}) / 900; saidAt[k] += says(b, p) / 900; freeAt[k] += says(open, p) / 900; }
  for (int k = 0; k < 9; k++) std::printf("  x %3d: %.2f in truth, %.2f said, %.2f with nothing in the way\n", -40 + 10 * k, truthAt[k], saidAt[k], freeAt[k]);
  std::printf("  %.0f%% of the light arrives, %u of the lamps alone\n", b.report.open * 100, b.report.alone);
  for (int k = 0; k < 6; k++) SEE(eq::abs(saidAt[k] / truthAt[k] - 1) < .12f);
  SEE(saidAt[8] < freeAt[8] * .55f); SEE(saidAt[8] < saidAt[7] && saidAt[7] < saidAt[6]);
  // Nothing jumps on the way under it.
  f32 last = says(b, {20, .12f, 7}), worst = 0; for (int i = 1; i <= 500; i++) { const f32 v = says(b, {20 + .05f * f32(i), .12f, 7}); worst = max(worst, eq::abs(v - last)); last = v; }
  SEE(worst < .03f * freeAt[4]);
}
