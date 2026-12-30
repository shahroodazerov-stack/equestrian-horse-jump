#include "core/frame_graph.h"
#include "core/os.h"
#include "core/profile.h"

namespace eq::jobs {

void FrameGraph::begin(Wave w) {
  State& s = state_[u8(w)];
  if (s.open) sync(w);
  if (w == Wave::Sim) frame_++;
  s.loopCount = 0;
  s.functorCount = 0;
  s.tasks = 0;
  s.startNs = os::now();
  s.open = true;
}

void FrameGraph::submit(Wave w, Fn fn, void* data) {
  EQ_ASSERT(fn != nullptr, "null wave task");
  State& s = state_[u8(w)];
  if (!s.open) begin(w);
  s.tasks++;
  if (!workers()) {
    fn(data);
    return;
  }
  run(s.counter, fn, data);
}

void FrameGraph::parallelFor(Wave w, u32 count, u32 grain, LoopFn body, void* what) {
  EQ_ASSERT(grain > 0 && body != nullptr, "invalid wave parallelFor");
  if (!count) return;
  State& s = state_[u8(w)];
  if (!s.open) begin(w);
  s.tasks++;
  const u32 chunks = chunksOf(count, grain);
  if (!workers() || chunks <= 1) {
    for (u32 c = 0; c < chunks; c++) {
      const u32 b = c * grain;
      body(what, b, min(count - b, grain) + b, c);
    }
    return;
  }
  if (s.loopCount >= kMaxLoops) {
    // Fallback to synchronous parallelFor if wave loop table is saturated.
    detail::Loop local;
    local.body = body;
    local.what = what;
    local.count = count;
    local.grain = grain;
    local.chunks = chunks;
    local.next.store(0, std::memory_order_relaxed);
    detail::loop(local);
    return;
  }
  detail::Loop& l = s.loops[s.loopCount++];
  l.body = body;
  l.what = what;
  l.count = count;
  l.grain = grain;
  l.chunks = chunks;
  l.next.store(0, std::memory_order_relaxed);
  detail::loopAsync(s.counter, l);
}

void FrameGraph::sync(Wave w) {
  State& s = state_[u8(w)];
  if (!s.open) return;
  if (w == Wave::Sim) {
    EQ_PROFILE("wave1.sync");
    wait(s.counter);
  } else {
    EQ_PROFILE("wave2.sync");
    wait(s.counter);
  }
  const u64 endNs = os::now();
  s.lastNs = endNs >= s.startNs ? endNs - s.startNs : 0;
  s.lastTasks = s.tasks;
  s.loopCount = 0;
  s.functorCount = 0;
  s.open = false;
}

void FrameGraph::nextFrame() {
  sync(Wave::Sim);
  sync(Wave::Cull);
  frame_++;
}

WaveStats FrameGraph::stats() const {
  WaveStats out;
  out.simNs = state_[u8(Wave::Sim)].lastNs;
  out.cullNs = state_[u8(Wave::Cull)].lastNs;
  out.simTasks = state_[u8(Wave::Sim)].lastTasks;
  out.cullTasks = state_[u8(Wave::Cull)].lastTasks;
  out.workers = workers();
  out.frame = frame_;
  return out;
}

FrameGraph& frameGraph() {
  static FrameGraph* g = [] {
    void* mem = memory::heap(MemTag::Core).alloc(sizeof(FrameGraph), 64);
    return new (mem) FrameGraph;
  }();
  return *g;
}

}  // namespace eq::jobs
