#include "core/jobs.h"
#include "core/lock.h"
#include "core/os.h"
#include "core/profile.h"
#include <cstdio>

// Every thread has a list of its own. It adds and takes at one end, others
// steal at the other: Chase and Lev, "Dynamic circular work-stealing deque",
// SPAA 2005, with the memory orders of Lê, Pop, Cohen and Zappa Nardelli, PPoPP
// 2013. Jobs from foreign threads and background jobs go through a common list.
namespace eq::jobs {
namespace {
struct Job {
  Fn fn = nullptr;
  void* data = nullptr;
  Counter* counter = nullptr;
};

class Deque {
 public:
  static constexpr u32 kRoom = 4096;
  bool push(const Job& j) { // only the owner
    const i64 b = bottom_.load(std::memory_order_relaxed), t = top_.load(std::memory_order_acquire);
    if (b - t >= i64(kRoom)) return false;
    put(b, j);
    bottom_.store(b + 1, std::memory_order_release);
    return true;
  }
  bool pop(Job& j) { // only the owner
    const i64 b = bottom_.load(std::memory_order_relaxed) - 1;
    bottom_.store(b, std::memory_order_seq_cst);
    i64 t = top_.load(std::memory_order_seq_cst);
    if (t > b) {
      bottom_.store(b + 1, std::memory_order_relaxed);
      return false;
    }
    get(b, j);
    if (t != b) return true;
    const bool won = top_.compare_exchange_strong(t, t + 1, std::memory_order_seq_cst, std::memory_order_relaxed);
    bottom_.store(b + 1, std::memory_order_relaxed);
    return won;
  }
  bool steal(Job& j) { // anybody
    i64 t = top_.load(std::memory_order_seq_cst);
    const i64 b = bottom_.load(std::memory_order_seq_cst);
    if (t >= b) return false;
    get(t, j);
    return top_.compare_exchange_strong(t, t + 1, std::memory_order_seq_cst, std::memory_order_relaxed);
  }

 private:
  // A thief may read a slot that is being written, and then finds out that he came too late. So each word is atomic.
  struct Slot {
    std::atomic<Fn> fn;
    std::atomic<void*> data;
    std::atomic<Counter*> counter;
  };
  void put(i64 i, const Job& j) {
    Slot& s = slots_[u64(i) & (kRoom - 1)];
    s.fn.store(j.fn, std::memory_order_relaxed), s.data.store(j.data, std::memory_order_relaxed), s.counter.store(j.counter, std::memory_order_relaxed);
  }
  void get(i64 i, Job& j) const {
    const Slot& s = slots_[u64(i) & (kRoom - 1)];
    j = {s.fn.load(std::memory_order_relaxed), s.data.load(std::memory_order_relaxed), s.counter.load(std::memory_order_relaxed)};
  }
  alignas(64) std::atomic<i64> top_{0};
  alignas(64) std::atomic<i64> bottom_{0};
  alignas(64) Slot slots_[kRoom];
};

// For jobs that no thread of ours made, and for those that can wait.
class Common {
 public:
  bool push(const Job& j) {
    LockScope hold(lock_);
    if (count_.load(std::memory_order_relaxed) == kRoom) return false;
    jobs_[(first_ + count_.load(std::memory_order_relaxed)) % kRoom] = j;
    count_.fetch_add(1, std::memory_order_release);
    return true;
  }
  bool pop(Job& j) {
    if (!count_.load(std::memory_order_acquire)) return false;
    LockScope hold(lock_);
    if (!count_.load(std::memory_order_relaxed)) return false;
    j = jobs_[first_];
    first_ = (first_ + 1) % kRoom;
    count_.fetch_sub(1, std::memory_order_relaxed);
    return true;
  }

 private:
  static constexpr u32 kRoom = 8192;
  Lock lock_;
  std::atomic<u32> count_{0};
  u32 first_ = 0;
  Job jobs_[kRoom];
};

constexpr u32 kMost = 16;
struct System {
  Deque own[kMost];
  Common now, background;
  os::Thread threads[kMost];
  char names[kMost][16];
  u32 workers = 0;
  std::atomic<bool> stop{false};
  // Raised whenever there is something new. Sleepers wait for it to change.
  alignas(64) std::atomic<u32> news{0};
  std::atomic<u32> sleepers{0};
};
System* sys = nullptr;
thread_local i32 self = -1; // the place in `own`, or none

void execute(const Job& j) {
  j.fn(j.data);
  // Nothing of the job may be touched after this: whoever waited may be gone already.
  if (j.counter) j.counter->left.fetch_sub(1, std::memory_order_acq_rel);
}
bool take(Job& j, bool background) {
  System& s = *sys;
  if (self >= 0 && s.own[self].pop(j)) return true;
  if (s.now.pop(j)) return true;
  const u32 n = s.workers + 1, from = self >= 0 ? u32(self) : 0;
  for (u32 k = 1; k <= n; k++) {
    const u32 v = (from + k) % n;
    if (i32(v) != self && s.own[v].steal(j)) return true;
  }
  return background && s.background.pop(j);
}
void tell(u32 many) {
  System& s = *sys;
  s.news.fetch_add(1, std::memory_order_seq_cst);
  if (s.sleepers.load(std::memory_order_seq_cst)) os::wake(reinterpret_cast<const u32*>(&s.news), many);
}
void worker(void* p) {
  self = i32(reinterpret_cast<uintptr_t>(p));
  System& s = *sys;
  Job j;
  u32 idle = 0;
  while (!s.stop.load(std::memory_order_acquire)) {
    if (take(j, true)) {
      execute(j);
      idle = 0;
      continue;
    }
    // A moment awake, because the next job of a picture usually comes at once.
    if (++idle < 200) {
      for (int k = 0; k < 8; k++) os::pause();
      continue;
    }
    const u32 seen = s.news.load(std::memory_order_seq_cst);
    s.sleepers.fetch_add(1, std::memory_order_seq_cst);
    if (take(j, true)) { // it may have come between the last look and now
      s.sleepers.fetch_sub(1, std::memory_order_seq_cst);
      execute(j);
    } else {
      if (!s.stop.load(std::memory_order_acquire)) os::waitOn(reinterpret_cast<const u32*>(&s.news), seen);
      s.sleepers.fetch_sub(1, std::memory_order_seq_cst);
    }
    idle = 0;
  }
}
}  // namespace

void init(u32 wanted) {
  EQ_CHECK(!sys, "the jobs are already running");
  void* room = memory::heap(MemTag::Core).alloc(sizeof(System), 64);
  sys = new (room) System;
  self = 0;
  const u32 n = EQ_THREADS ? min(wanted == kAutomatic ? os::coreCount() - 1 : wanted, kMost - 1) : 0;
  sys->workers = n; // before the first thread starts, which steals from all
  for (u32 i = 1; i <= n; i++) {
    std::snprintf(sys->names[i], sizeof sys->names[i], "eq worker %u", i);
    EQ_CHECK(os::start(sys->threads[i], worker, reinterpret_cast<void*>(uintptr_t(i)), sys->names[i]), "a thread did not start");
  }
}
void shutdown() {
  if (!sys) return;
  Job j;
  while (take(j, true)) execute(j);
  sys->stop.store(true, std::memory_order_seq_cst);
  tell(~u32(0));
  for (u32 i = 1; i <= sys->workers; i++) os::join(sys->threads[i]);
  while (take(j, true)) execute(j); // what the last ones left
  sys->~System();
  memory::heap(MemTag::Core).free(sys, sizeof(System));
  sys = nullptr, self = -1;
}
u32 workers() { return sys ? sys->workers : 0; }
u32 threadIndex() { return self > 0 ? u32(self) : 0; }

void run(Counter& c, Fn fn, void* data, Priority p) {
  c.left.fetch_add(1, std::memory_order_relaxed);
  const Job j{fn, data, &c};
  if (!sys || !sys->workers) return execute(j);
  const bool there = p == Priority::Background ? sys->background.push(j) : self >= 0 ? sys->own[self].push(j) : sys->now.push(j);
  if (!there) return execute(j); // the list is full, so there is enough to do for everybody
  tell(1);
}
void runBatch(Counter& c, Fn fn, void* data, u32 count, Priority p) {
  if (!count) return;
  c.left.fetch_add(count, std::memory_order_relaxed);
  const Job j{fn, data, &c};
  if (!sys || !sys->workers) {
    for (u32 i = 0; i < count; i++) execute(j);
    return;
  }
  u32 queued = 0;
  for (u32 i = 0; i < count; i++) {
    const bool there = p == Priority::Background ? sys->background.push(j) : self >= 0 ? sys->own[self].push(j) : sys->now.push(j);
    if (there) queued++;
    else execute(j);
  }
  if (queued) tell(queued);
}
void wait(Counter& c) {
  Job j;
  u64 since = 0;
  for (u32 idle = 0; !c.done();) {
    if (sys && take(j, false)) execute(j), idle = 0, since = 0;
    else if (++idle < 2000) os::pause();
    else {
      os::yield();
      if (idle % 4096) continue;
      // If a thread stopped inside of a job, nobody would ever say so here.
      EQ_CHECK(!os::failed(), "another thread has stopped, see above");
      if (!since) since = os::now();
#if EQ_WEB
      EQ_CHECK(os::now() - since < 20'000'000'000ull, "a job does not come to its end");
#endif
    }
  }
}
namespace detail {
static void share(void* p) {
  Loop& l = *static_cast<Loop*>(p);
  for (u32 c; (c = l.next.fetch_add(1, std::memory_order_relaxed)) < l.chunks;) {
    const u32 b = c * l.grain;
    l.body(l.what, b, min(l.count - b, l.grain) + b, c);
  }
}
void loop(Loop& l) {
  if (!l.chunks) return;
  const u32 helpers = sys ? min(sys->workers, l.chunks - 1) : 0;
  if (!helpers) return share(&l);
  Counter c;
  runBatch(c, share, &l, helpers);
  share(&l);
  wait(c);
}
void loopAsync(Counter& c, Loop& l) {
  if (!l.chunks) return;
  if (!sys || !sys->workers) return share(&l);
  const u32 total = min(sys->workers + 1, l.chunks);
  runBatch(c, share, &l, total);
}
}  // namespace detail
}  // namespace eq::jobs
