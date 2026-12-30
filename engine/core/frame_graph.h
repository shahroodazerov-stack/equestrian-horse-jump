// Two-wave per-frame task graph built on eq::jobs's Chase-Lev work-stealing pool.
//
//   Wave 1 (Sim):  Simulation, animation, kinematics, soft-body, crowd, soil & water.
//   Wave 2 (Cull): Software Hi-Z raster + pyramid, BVH frustum+Hi-Z culling, batch
//                  Pieces LOD selection, surface strip culling, instance compaction.
//
// Tasks and parallel loops submitted into a wave start executing across worker threads
// immediately and share a single wave synchronization barrier, with zero per-frame heap
// allocations and zero-overhead inline fallback on single-core builds (EQ_THREADS=0).
#pragma once
#include "core/jobs.h"

namespace eq::jobs {

enum class Wave : u8 { Sim = 0, Cull = 1, Count = 2 };

struct WaveStats {
  u64 simNs = 0;      // last completed Wave 1 duration in nanoseconds
  u64 cullNs = 0;     // last completed Wave 2 duration in nanoseconds
  u32 simTasks = 0;   // tasks + parallel loops submitted in last Wave 1
  u32 cullTasks = 0;  // tasks + parallel loops submitted in last Wave 2
  u32 workers = 0;    // active worker threads beside main thread
  u32 frame = 0;      // monotonic frame counter
};

using LoopFn = void (*)(void* what, u32 begin, u32 end, u32 chunk);

class FrameGraph {
 public:
  static constexpr u32 kMaxLoops = 32;
  static constexpr u32 kMaxFunctors = 64;
  static constexpr usize kFunctorBytes = 128;

  FrameGraph() = default;
  ~FrameGraph() {
    sync(Wave::Sim);
    sync(Wave::Cull);
  }
  FrameGraph(const FrameGraph&) = delete;
  FrameGraph& operator=(const FrameGraph&) = delete;

  // Starts a wave. If the same wave is still open from an earlier call, waits for it first.
  void begin(Wave w);

  // Submits a raw function + pointer task into wave `w`. Starts immediately on workers.
  void submit(Wave w, Fn fn, void* data);

  // Submits a small plain functor/lambda by value (copied into wave-owned storage so
  // stack captures remain valid until sync()).
  template <class F> void submit(Wave w, F&& f) {
    using G = std::remove_cvref_t<F>;
    static_assert(Plain<G> && sizeof(G) <= kFunctorBytes && alignof(G) <= 16, "wave functor must be plain and <= 128 bytes");
    State& s = state_[u8(w)];
    if (!s.open) begin(w);
    if (!workers()) {
      f();
      s.tasks++;
      return;
    }
    if (s.functorCount >= kMaxFunctors) {
      f();
      s.tasks++;
      return;
    }
    FunctorSlot& slot = s.functors[s.functorCount++];
    new (slot.bytes) G(f);
    slot.call = [](void* p) { (*static_cast<G*>(p))(); };
    s.tasks++;
    run(s.counter, [](void* p) { auto* sl = static_cast<FunctorSlot*>(p); sl->call(sl->bytes); }, &slot);
  }

  // Submits a parallel-for loop into wave `w`. When workers > 0, all chunks are scheduled
  // onto the wave counter without blocking so multiple loops overlap concurrently.
  void parallelFor(Wave w, u32 count, u32 grain, LoopFn body, void* what);

  // Waits for all tasks and parallel loops in wave `w` to finish (main thread steals work).
  void sync(Wave w);

  // Advances frame counter (also safe to call automatically from begin(Wave::Sim)).
  void nextFrame();

  bool active(Wave w) const { return state_[u8(w)].open; }
  WaveStats stats() const;

 private:
  struct alignas(16) FunctorSlot {
    void (*call)(void*) = nullptr;
    alignas(16) u8 bytes[kFunctorBytes];
  };
  struct State {
    Counter counter;
    detail::Loop loops[kMaxLoops];
    FunctorSlot functors[kMaxFunctors];
    u32 loopCount = 0;
    u32 functorCount = 0;
    u32 tasks = 0;
    u32 lastTasks = 0;
    u64 startNs = 0;
    u64 lastNs = 0;
    bool open = false;
  };
  State state_[u8(Wave::Count)];
  u32 frame_ = 0;
};

// Shared global frame graph for the engine (used by Wave 1/2 C++ and WASM hooks).
FrameGraph& frameGraph();

// Wave 1 (Simulation & Animation) convenience hooks.
inline void wave1Begin() { frameGraph().begin(Wave::Sim); }
inline void wave1Submit(Fn fn, void* data) { frameGraph().submit(Wave::Sim, fn, data); }
template <class F> inline void wave1Submit(F&& f) { frameGraph().submit(Wave::Sim, static_cast<F&&>(f)); }
inline void wave1ParallelFor(u32 count, u32 grain, LoopFn body, void* what) {
  frameGraph().parallelFor(Wave::Sim, count, grain, body, what);
}
inline void wave1Sync() { frameGraph().sync(Wave::Sim); }

// Wave 2 (Visibility, Culling & Batching) convenience hooks.
inline void wave2Begin() { frameGraph().begin(Wave::Cull); }
inline void wave2Submit(Fn fn, void* data) { frameGraph().submit(Wave::Cull, fn, data); }
template <class F> inline void wave2Submit(F&& f) { frameGraph().submit(Wave::Cull, static_cast<F&&>(f)); }
inline void wave2ParallelFor(u32 count, u32 grain, LoopFn body, void* what) {
  frameGraph().parallelFor(Wave::Cull, count, grain, body, what);
}
inline void wave2Sync() { frameGraph().sync(Wave::Cull); }

inline void waveNextFrame() { frameGraph().nextFrame(); }
inline WaveStats waveStats() { return frameGraph().stats(); }

}  // namespace eq::jobs
