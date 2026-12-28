// What a figure costs. BENCH=1 ONLY=anim bash engine/build.sh native | wasm
#include "../tests/kit.h"
#include "anim/blend.h"
#include "anim/clip.h"
#include "anim/ik.h"
#include "anim/skin.h"
#include <cstdio>
namespace eq::anim {
template <class F>
static void row(const char* name, int count, F&& f) {
  const f64 ms = test::measure(f);
  std::printf("%-46s %9.2f us each\n", name, ms * 1e3 / count);
}
static int bench() {
  kit::Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose a = poseIn(scratch, s), b = poseIn(scratch, s), c = poseIn(scratch, s);
  kit::any(a, s, f.r), kit::any(b, s, f.r);
  Frame at[17];
  Frame4 four[17];
  constexpr int many = 1000;
  row("17 joints: blend two poses", many, [&] {
    for (int i = 0; i < many; i++) blend(c, a, b, f32(i) / many);
  });
  row("17 joints: down the tree", many, [&] {
    for (int i = 0; i < many; i++) toFigure(s, c, at);
  });
  Joint4 lanes[17];
  for (int j = 0; j < 17; j++)
    for (int k = 0; k < 4; k++) setLane(lanes[j], k, a.get(j));
  row("four figures down the tree, each figure", 4 * many, [&] {
    for (int i = 0; i < many; i++) toFigures(s, lanes, four);
  });
  Span<Transform> all = scratch.make<Transform>(61 * 17);
  for (int k = 0; k < 61; k++) {
    kit::any(c, s, f.r, .3f);
    for (int j = 0; j < 17; j++) all[usize(k * 17 + j)] = c.get(j);
  }
  Clip* clip = pack(f.heap, s, {all, 30, true, {}, {}});
  row("17 joints: a moment of a packed clip", many, [&] {
    for (int i = 0; i < many; i++) sample(*clip, f32(i) * .01f, c);
  });
  Inertia in;
  in.init(f.heap, s), in.begin(a, b, .016f, c, 1e9f);
  row("17 joints: into another movement", many, [&] {
    for (int i = 0; i < many; i++) in.onto(c, 1e-6f);
  });
  const Limb leg{14, 15, 16};
  toFigure(s, a, at);
  row("a leg that reaches", many, [&] {
    for (int i = 0; i < many; i++) reach(s, a, at, leg, {{.1f, .2f, .1f}, {}, 1, 0});
  });
  constexpr int n = 20000;
  Span<f32> place = scratch.make<f32>(3 * n), out = scratch.make<f32>(3 * n);
  Span<i8> slope = scratch.make<i8>(4 * n), turned = scratch.make<i8>(4 * n);
  Span<u8> bones = scratch.make<u8>(4 * n), weights = scratch.make<u8>(4 * n);
  for (usize i = 0; i < 3 * n; i++) place[i] = f.r.between(-1, 1);
  for (usize i = 0; i < 4 * n; i++) slope[i] = i8(i % 100), bones[i] = u8(i * 7 % 17), weights[i] = 63;
  const Skin skin{n, place.data, slope.data, bones.data, weights.data};
  row("20,000 corners of skin", 1, [&] { skinned(skin, {at, 17}, 0, n, out.data, turned.data); });
  row("20,000 corners of skin, round", 1, [&] { skinnedRound(skin, {at, 17}, 0, n, out.data, turned.data); });
  return 0;
}
} // namespace eq::anim
int main() { return eq::anim::bench(); }
