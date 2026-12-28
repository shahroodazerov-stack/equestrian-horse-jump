// What cloth costs, and how well it holds together. ninja -C engine/out/wasm eq_soft_bench
#include "core/test.h"
#include "soft/cloth.h"
#include "soft/cord.h"
#include <cstdio>
namespace eq::soft {
static int bench() {
  std::printf("a flag of 1.8 by 1.2 m, 19 by 13 corners, in 8 m/s\n");
  for (int steps : {4, 8, 12, 16}) {
    Heap heap(MemTag::Soft, 1 << 20);
    Array<Vec3> at(heap);
    Array<u32> faces(heap);
    Array<u8> held(heap);
    for (int j = 0; j < 13; j++)
      for (int i = 0; i < 19; i++) at.push({.1f * f32(i), -.1f * f32(j), 0}), held.push(!i);
    for (u32 j = 0; j < 12; j++)
      for (u32 i = 0; i < 18; i++) {
        const u32 a = j * 19 + i, one[] = {a, a + 19, a + 1, a + 1, a + 19, a + 20}, other[] = {a, a + 19, a + 20, a, a + 20, a + 1};
        for (int k = 0; k < 6; k++) faces.push((i + j) & 1 ? one[k] : other[k]);
      }
    Cloth* c = Cloth::make(heap, {at.span(), faces.span(), held.span(), {}});
    Around a;
    a.wind.speed = 8;
    f32 most = 0, sum = 0;
    for (int i = 0; i < 300; i++) a.wind.seconds += 1 / 60., c->step(1 / 60.f, steps, a), most = max(most, c->stretched()), sum += c->stretched();
    const f64 ms = test::measure([&] {
      for (int i = 0; i < 20; i++) c->step(1 / 60.f, steps, a);
    });
    std::printf("%2d steps: %6.1f us a picture, threads give at most %.1f %%, usually %.1f %%\n", steps, ms * 1e3 / 20, f64(most) * 100,
                f64(sum) / 3);
    anim::destroy(heap, c);
  }
  Heap heap(MemTag::Soft, 1 << 20);
  Vec3 at[57];
  for (int i = 0; i < 57; i++) at[i] = {.04f * f32(i), 1.5f, 0};
  Cord* reins = Cord::make(heap, {at, 57}, {});
  Round bars[27];
  for (int i = 0; i < 27; i++) bars[i] = {{.1f * f32(i), 1, -.2f}, {.1f * f32(i), 1, .2f}, .1f, .12f};
  Around a;
  a.rounds = {bars, 27}, a.before = {bars, 27}, a.ground = 0;
  const f64 ms = test::measure([&] {
    for (int i = 0; i < 20; i++) reins->step(1 / 60.f, 16, a);
  });
  std::printf("reins of 57 places on 27 bars, 16 steps: %6.1f us a picture\n", ms * 1e3 / 20);
  anim::destroy(heap, reins);
  return 0;
}
} // namespace eq::soft
int main() { return eq::soft::bench(); }
