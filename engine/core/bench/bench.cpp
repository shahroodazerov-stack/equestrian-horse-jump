// What the core costs. BENCH=1 bash engine/build.sh native | wasm | threads
#include "core/archive.h"
#include "core/jobs.h"
#include "core/os.h"
#include "core/profile.h"
#include "core/test.h"
#include "core/wide_math.h"
#include <cstdio>
namespace eq {
static volatile f32 sink;
template <class F> static void row(const char* name, u32 count, F&& f) {
  const f64 ms = test::measure(f);
  std::printf("%-44s %9.3f ms %8.2f ns each\n", name, ms, ms * 1e6 / count);
}
static int bench() {
  jobs::init();
  std::printf("%u threads\n", jobs::threadCount());
  constexpr u32 n = 1 << 16;
  ScratchScope s;
  Span<f32> x = s.make<f32>(n), y = s.make<f32>(n);
  Random r(1);
  for (f32& v : x) v = r.between(-10, 10);
  row("sin, one at a time", n, [&] { f32 t = 0; for (f32 v : x) t += sin(v); sink = t; });
  row("sin, four at a time", n, [&] { F4 t(0.f); for (u32 i = 0; i < n; i += 4) t += sin(F4::load(&x[i])); sink = hsum(t); });
  row("exp, one at a time", n, [&] { f32 t = 0; for (f32 v : x) t += exp(v); sink = t; });
  row("exp, four at a time", n, [&] { F4 t(0.f); for (u32 i = 0; i < n; i += 4) t += exp(F4::load(&x[i])); sink = hsum(t); });
  row("atan2, one at a time", n, [&] { f32 t = 0; for (u32 i = 1; i < n; i++) t += atan2(x[i], x[i - 1]); sink = t; });
  Span<Mat4> m = s.make<Mat4>(4096), o = s.make<Mat4>(4096);
  for (u32 i = 0; i < 4096; i++) m[i] = toMat4({{x[i], x[i + 1], x[i + 2]}, Quat::around({0, 1, 0}, x[i]), 1});
  row("two matrices multiplied", 4095, [&] { for (u32 i = 1; i < 4096; i++) o[i] = mul(m[i - 1], m[i]); sink = o[9].c[0].x; });
  const Frustum see = Frustum::of(mul(perspective(1, 1.7f, .1f, 50), viewOf({})));
  row("is a box in the picture", 4096, [&] { u32 c = 0; for (u32 i = 0; i < 4096; i++) c += sees(see, Aabb::around({x[i], x[i + 1], x[i + 2]}, Vec3(1))); sink = f32(c); });
  Heap h(MemTag::Tools, 1 << 20);
  Span<void*> held = s.make<void*>(1024);
  row("heap: take and give back", 1024 * 8, [&] {
    for (int k = 0; k < 8; k++) {
      for (u32 i = 0; i < 1024; i++) held[i] = h.alloc(16 + (i * 37 & 1023));
      for (u32 i = 0; i < 1024; i++) h.free(held[i * 421 & 1023], 16 + ((i * 421 & 1023) * 37 & 1023));
    }
  });
  HashMap<u32, u32> map(h);
  for (u32 i = 0; i < 10000; i++) map.set(i * 7, i);
  row("table: find", 10000, [&] { u32 t = 0; for (u32 i = 0; i < 10000; i++) t += *map.find(i * 7); sink = f32(t); });
  Span<Keyed> k = s.make<Keyed>(n), spare = s.make<Keyed>(n);
  row("sort 65,536 keys", n, [&] { for (u32 i = 0; i < n; i++) k[i] = {bitCast<u32>(x[i]) ^ i * 2654435761u, i}; radixSort(k, spare); });
  row("hash 256 KB", n * 4, [&] { sink = f32(hash64(x.data, n * 4)); });
  jobs::Counter c;
  row("an empty job", 4000, [&] { for (int i = 0; i < 4000; i++) jobs::run(c, [](void*) {}, nullptr); jobs::wait(c); });
  row("an empty parallel loop", 1000, [&] { for (int i = 0; i < 1000; i++) jobs::parallelFor(8, 1, [](u32, u32, u32) {}); });
  const auto heavy = [&](u32 b, u32 e, u32) { for (u32 i = b; i < e; i += 4) sin(exp(sin(F4::load(&x[i])))).store(&y[i]); };
  row("sin exp sin, one core", n, [&] { heavy(0, n, 0); });
  row("sin exp sin, all cores", n, [&] { jobs::parallelFor(n, 4096, heavy); });
  row("a scope of the profiler, off", 100000, [&] { for (int i = 0; i < 100000; i++) { EQ_PROFILE("bench"); sink = f32(i); } });
  profile::enable(true);
  row("a scope of the profiler, on", 100000, [&] { for (int i = 0; i < 100000; i++) { EQ_PROFILE("bench"); sink = f32(i); } });
  jobs::shutdown();
  return 0;
}
}  // namespace eq
int main() { return eq::bench(); }
