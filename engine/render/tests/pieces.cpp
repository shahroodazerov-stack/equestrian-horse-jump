#include "render/pieces.h"
#include "test.h"
#include "shapes.h"
#include <chrono>
using namespace eq;
using namespace eq::render;
struct Built { std::vector<Four> pieces; std::vector<u32> all, points; PieceReport report; };
static Built build(const Shape& s, PieceOptions o = {}) { Built b; b.report = makePieces(s.view(), s.indices, o, b.pieces, b.all); weld(s.view(), b.points); return b; }
static std::vector<u32> drawn(const Built& b, const Look& l, Cut* cut = nullptr) {
  std::vector<i32> starts(b.pieces.size() * 4), counts(b.pieces.size() * 4); const Cut c = choose({b.pieces.data(), b.pieces.size()}, l, 4, starts.data(), counts.data());
  std::vector<u32> t; for (u32 i = 0; i < c.ranges; i++) t.insert(t.end(), b.all.begin() + starts[i] / 4, b.all.begin() + starts[i] / 4 + counts[i]);
  if (cut) *cut = c;
  return t;
}
static Look from(Vec3 eye, f32 fine) { Look l; l.eye = eye, l.planeCount = 0, l.fine = fine, l.backs = true; return l; }
TEST(pieces_the_finest_is_the_mesh_itself) {
  Shape s = ball(64); Built b = build(s);
  SEE(b.report.levels >= 5, "%u levels", b.report.levels); SEE(b.report.coarsest < 400, "%u at the end", b.report.coarsest);
  auto t = drawn(b, from({0, 0, 3}, 0)); SEE(t.size() == s.indices.size(), "%zu of %zu", t.size(), s.indices.size()); SEE(closed(b.points, t));
  std::printf("  %zu triangles, %u pieces, %u levels, %.2f times the indices, %u at the end\n", s.indices.size() / 3, b.report.pieces, b.report.levels, f64(b.all.size()) / f64(s.indices.size()), b.report.coarsest);
}
TEST(pieces_no_crack_from_anywhere) {
  Shape s = ball(96); Built b = build(s); u32 last = ~0u;
  for (f32 fine : {.0002f, .001f, .004f, .02f}) for (Vec3 eye : {Vec3{0, 0, 1.05f}, Vec3{.7f, .8f, .1f}, Vec3{0, 3, 0}, Vec3{-20, 4, 7}}) {
    auto t = drawn(b, from(eye, fine)); MUST(closed(b.points, t), "open from %f %f %f with %f", eye.x, eye.y, eye.z, fine);
    // Nothing lies further from the ball than the picture allows.
    for (usize i = 0; i < t.size(); i += 3) { const Vec3 m = (s.view().at(t[i]) + s.view().at(t[i + 1]) + s.view().at(t[i + 2])) * (1 / 3.f); MUST(1 - length(m) < 2 * fine * (distance(m, eye) + .3f) + 1e-3f, "%f at %f", 1 - length(m), distance(m, eye)); }
    if (eye.z == 1.05f) { SEE(t.size() < last, "%zu", t.size()); last = u32(t.size()); }
  }
}
TEST(pieces_only_what_can_be_seen) {
  Shape s = ball(96); Built b = build(s); Look l = from({0, 0, 4}, 0); Cut all, front, half; drawn(b, l, &all);
  l.backs = false; auto t = drawn(b, l, &front); SEE(f32(front.triangles) < f32(all.triangles) * .62f, "%u of %u", front.triangles, all.triangles);
  // Every triangle that looks at the lens is still there.
  u32 facing = 0, kept = 0; auto looks = [&](const std::vector<u32>& q) { u32 n = 0; for (usize i = 0; i < q.size(); i += 3) { const Vec3 a = s.view().at(q[i]); n += dot(cross(s.view().at(q[i + 1]) - a, s.view().at(q[i + 2]) - a), l.eye - a) > 0; } return n; };
  facing = looks(s.indices), kept = looks(t); SEE(facing == kept, "%u and %u", facing, kept);
  l.planes[0] = {1, 0, 0, 0}, l.planeCount = 1, l.backs = true; drawn(b, l, &half); SEE(f32(half.triangles) < f32(all.triangles) * .6f && half.triangles > all.triangles / 2, "%u of %u", half.triangles, all.triangles);
}
TEST(pieces_of_many_loose_things) {
  Shape s; const Shape one = ball(6); for (int i = 0; i < 400; i++) s.add(one, .05f, {f32(i % 20), 0, f32(i / 20)});
  Built b = build(s); Cut near, far; drawn(b, from({10, 1, 10}, .0005f), &near); drawn(b, from({10, 1, 300}, .002f), &far);
  SEE(far.triangles < near.triangles / 4, "%u and %u", far.triangles, near.triangles);
  PieceOptions o; o.prune = false; Built leaves = build(s, o); drawn(leaves, from({10, 1, 3000}, 1), &far); SEE(far.triangles >= 400 * 2, "%u: all of them have to be there", far.triangles);
}
TEST(pieces_speed) {
  Shape s = sheet(320, [](f32 x, f32 z) { return .1f * eq::sin(x * 7) * eq::cos(z * 9); }); auto t0 = std::chrono::steady_clock::now(); Built b = build(s); auto t1 = std::chrono::steady_clock::now();
  std::vector<i32> starts(b.pieces.size() * 4), counts(b.pieces.size() * 4); const Look l = from({.5f, .2f, 1.3f}, .001f); Cut c;
  const f64 ms = test::measure([&] { c = choose({b.pieces.data(), b.pieces.size()}, l, 4, starts.data(), counts.data()); });
  std::printf("  %zu triangles into %u pieces in %.0f ms. Choosing takes %.4f ms: %u triangles in %u ranges, %u pieces\n", s.indices.size() / 3, b.report.pieces, std::chrono::duration<f64, std::milli>(t1 - t0).count(), ms, c.triangles, c.ranges, c.seen);
}
