// A lock of four bytes. Waits a moment in place and then sleeps. Not for the
// main thread of a browser for long: it cannot sleep there and turns in place.
#pragma once
#include "core/os.h"
#include <atomic>

namespace eq {
class Lock {
 public:
  void lock() {
    u32 seen = 0;
    if (EQ_LIKELY(state_.compare_exchange_strong(seen, 1, std::memory_order_acquire))) return;
    slow();
  }
  bool tryLock() {
    u32 seen = 0;
    return state_.compare_exchange_strong(seen, 1, std::memory_order_acquire);
  }
  void unlock() {
    if (state_.exchange(0, std::memory_order_release) == 2) os::wake(reinterpret_cast<const u32*>(&state_), 1);
  }

 private:
  void slow() {
    for (int i = 0; i < 64; i++) {
      os::pause();
      if (state_.load(std::memory_order_relaxed) == 0 && tryLock()) return;
    }
    while (state_.exchange(2, std::memory_order_acquire) != 0) os::waitOn(reinterpret_cast<const u32*>(&state_), 2);
  }
  std::atomic<u32> state_{0}; // 1 held, 2 held and somebody sleeps
};
static_assert(sizeof(std::atomic<u32>) == 4);
struct LockScope {
  explicit LockScope(Lock& l) : lock(l) { lock.lock(); }
  ~LockScope() { lock.unlock(); }
  LockScope(const LockScope&) = delete;
  LockScope& operator=(const LockScope&) = delete;
  Lock& lock;
};
}  // namespace eq
