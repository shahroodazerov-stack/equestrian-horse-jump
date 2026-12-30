#include "core/frame_graph.h"
#include "core/hash.h"
#include "core/random.h"
#include "core/scalar.h"
#include "core/test.h"

namespace eq {

EQ_TEST(frame_graph_two_waves_deterministic_and_race_free) {
  constexpr u32 kN = 8192;
  ScratchScope sc;
  Span<f32> a = sc.make<f32>(kN);
  Span<f32> b = sc.make<f32>(kN);
  Span<f32> c = sc.make<f32>(kN);

  auto runPass = [&](jobs::FrameGraph& fg) -> u64 {
    Random rng(42);
    for (u32 i = 0; i < kN; i++) {
      a[i] = rng.between(-5.f, 5.f);
      b[i] = rng.between(-5.f, 5.f);
      c[i] = 0.f;
    }

    struct Work {
      f32* dst;
      const f32* src;
      f32 scale;
    };
    Work w1{a.data, b.data, 1.25f};
    Work w2{b.data, a.data, 0.75f};
    f32 scalarTaskOut = 0.f;
    struct ScalarWork {
      f32* out;
      f32 seed;
    } sw{&scalarTaskOut, 3.5f};

    // Wave 1: independent parallel loops + scalar task + functor task running concurrently.
    fg.begin(jobs::Wave::Sim);
    fg.parallelFor(
        jobs::Wave::Sim, kN, 256,
        [](void* p, u32 begin, u32 end, u32) {
          auto* w = static_cast<Work*>(p);
          for (u32 i = begin; i < end; i++) w->dst[i] = sin(w->dst[i] * w->scale) + 0.5f;
        },
        &w1);
    fg.parallelFor(
        jobs::Wave::Sim, kN, 256,
        [](void* p, u32 begin, u32 end, u32) {
          auto* w = static_cast<Work*>(p);
          for (u32 i = begin; i < end; i++) w->dst[i] = cos(w->dst[i] * w->scale) - 0.25f;
        },
        &w2);
    fg.submit(
        jobs::Wave::Sim,
        [](void* p) {
          auto* s = static_cast<ScalarWork*>(p);
          *s->out = sqrt(s->seed * s->seed + 1.f);
        },
        &sw);
    f32 functorOut = 0.f;
    f32* functorPtr = &functorOut;
    fg.submit(jobs::Wave::Sim, [functorPtr]() { *functorPtr = 7.25f; });
    fg.sync(jobs::Wave::Sim);

    EXPECT(scalarTaskOut > 3.6f && functorOut == 7.25f);

    // Wave 2: reads Wave 1 outputs a[] and b[], writes c[] in parallel.
    struct Combine {
      const f32* a;
      const f32* b;
      f32* c;
      f32 bias;
    } comb{a.data, b.data, c.data, scalarTaskOut + functorOut};

    fg.begin(jobs::Wave::Cull);
    fg.parallelFor(
        jobs::Wave::Cull, kN, 256,
        [](void* p, u32 begin, u32 end, u32) {
          auto* x = static_cast<Combine*>(p);
          for (u32 i = begin; i < end; i++) x->c[i] = x->a[i] * x->b[i] + x->bias;
        },
        &comb);
    fg.sync(jobs::Wave::Cull);

    const jobs::WaveStats st = fg.stats();
    EXPECT(st.simTasks == 4 && st.cullTasks == 1 && st.frame >= 1);
    return hash64(c.data, c.bytes());
  };

  jobs::FrameGraph fg;
  const u64 multiHash = runPass(fg);
  // Repeat across multiple frames to stress wake/sync cycles.
  for (u32 f = 0; f < 40; f++) EXPECT(runPass(fg) == multiHash);

  // Single-core inline fallback must match bit-for-bit.
  jobs::shutdown();
  EXPECT(jobs::workers() == 0);
  EXPECT(runPass(fg) == multiHash);

  // 1 worker and automatic workers must match bit-for-bit.
  jobs::init(1);
  EXPECT(runPass(fg) == multiHash);
  jobs::shutdown();
  jobs::init();
  EXPECT(runPass(fg) == multiHash);

  SAME_BITS("frame_graph_waves", multiHash);
}

}  // namespace eq
