// Work on several cores. A job is a function and one pointer. A counter knows
// how many are still to do, and whoever waits for it does other jobs meanwhile,
// so nothing stands still and no thread is ever blocked on another one's work.
//
// The one promise that everything rests on: how work is cut into chunks depends
// on the amount of work and never on the number of threads. Each chunk writes to
// its own place, and sums are joined in the order of the chunks. Then one core
// and sixteen give the same bits.
#pragma once
#include "core/memory.h"
#include <atomic>

namespace eq::jobs {
// Threads beside the calling one. With 0, and in a build without threads,
// everything runs at once on the caller, in order. Automatic is one less than
// the cores, at most 15.
constexpr u32 kAutomatic = ~u32(0);
void init(u32 workers = kAutomatic);
void shutdown();
u32 workers();        // beside the main thread
u32 threadIndex();    // 0 for the thread that called init, 1 to workers() for the others, 0 elsewhere
inline u32 threadCount() { return workers() + 1; }

enum class Priority : u8 {
  Now,        // somebody waits for it in this picture
  Background  // whenever there is room: loading, packing. A waiting thread never takes one of these
};

class Counter {
 public:
  Counter() = default;
  ~Counter() { EQ_ASSERT(done(), "jobs are still on the way"); }
  Counter(const Counter&) = delete;
  Counter& operator=(const Counter&) = delete;
  bool done() const { return left.load(std::memory_order_acquire) == 0; }
  std::atomic<u32> left{0};
};
using Fn = void (*)(void* data);
// `data` has to live until the counter says that it is done.
void run(Counter& c, Fn fn, void* data, Priority p = Priority::Now);
// Pushes `count` copies of the same job and wakes sleepers once, cutting futex overhead on parallel waves.
void runBatch(Counter& c, Fn fn, void* data, u32 count, Priority p = Priority::Now);
void wait(Counter& c);

// Work that is begun now and asked for later in the same picture, so that the
// thread that begins it can go on. What it needs is copied here. One at a time:
// a second begin() waits for the first.
class Errand {
 public:
  static constexpr usize kRoom = 176;
  ~Errand() { end(); }
  template <class F> void begin(F&& f) {
    using G = std::remove_cvref_t<F>;
    static_assert(Plain<G> && sizeof(G) <= kRoom && alignof(G) <= 16);
    end();
    new (room_) G(f);
    call_ = [](void* w) { (*static_cast<G*>(w))(); };
    run(counter_, [](void* w) { static_cast<Errand*>(w)->call_(static_cast<Errand*>(w)->room_); }, this);
  }
  void end() { wait(counter_); }

 private:
  Counter counter_;
  void (*call_)(void*) = nullptr;
  alignas(16) u8 room_[kRoom];
};

namespace detail {
struct Loop {
  void (*body)(void* what, u32 begin, u32 end, u32 chunk) = nullptr;
  void* what = nullptr;
  u32 count = 0, grain = 0, chunks = 0;
  std::atomic<u32> next{0};
};
void loop(Loop& l);
// Schedules all chunks onto `c` without blocking; `l` must stay alive until `wait(c)`.
// With zero workers, executes all chunks inline immediately.
void loopAsync(Counter& c, Loop& l);
}  // namespace detail

inline u32 chunksOf(u32 count, u32 grain) { return grain ? count / grain + (count % grain != 0) : 0; }

// f(begin, end, chunk) for each chunk of `grain` things. Returns when all are
// done. Choose the grain so that a chunk takes at least some 20 microseconds.
template <class F> void parallelFor(u32 count, u32 grain, F&& f) {
  EQ_ASSERT(grain > 0, "a chunk of nothing");
  if (!count) return;
  using G = std::remove_reference_t<F>;
  detail::Loop l;
  l.body = [](void* w, u32 b, u32 e, u32 c) { (*static_cast<G*>(w))(b, e, c); };
  l.what = const_cast<void*>(static_cast<const void*>(&f));
  l.count = count, l.grain = grain, l.chunks = chunksOf(count, grain);
  detail::loop(l);
}

// map(begin, end) gives a part, join(a, b) puts two together, always from the first chunk to the last.
template <class T, class Map, class Join> T parallelReduce(u32 count, u32 grain, T zero, Map&& map, Join&& join) {
  static_assert(Plain<T>);
  if (!count) return zero;
  ScratchScope s;
  Span<T> parts = s.make<T>(chunksOf(count, grain));
  parallelFor(count, grain, [&](u32 b, u32 e, u32 c) { parts[c] = map(b, e); });
  T all = zero;
  for (const T& p : parts) all = join(all, p);
  return all;
}

// Several different things at once.
template <class... F> void together(F&&... f) {
  Counter c;
  (run(c, [](void* w) { (*static_cast<std::remove_reference_t<F>*>(w))(); }, const_cast<void*>(static_cast<const void*>(&f))), ...);
  wait(c);
}
}  // namespace eq::jobs
