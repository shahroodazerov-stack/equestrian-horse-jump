#include "core/profile.h"
#include "core/lock.h"
#include <atomic>
#include <cstdio>

namespace eq::profile {
namespace detail {
bool on = false;
}
namespace {
constexpr u32 kRing = EQ_WEB ? 1u << 13 : 1u << 16, kDeep = 64, kThreads = 32, kNames = 512;
struct Event {
  const char* name;
  u64 from, to;
  u32 picture;
};
struct Tally { // of one name in one picture, on one thread
  const char* name;
  u64 whole, own;
  i64 count;
  u32 calls;
};
// The owner writes. nextPicture() and writeTrace() read what is finished, and
// they take the lock of the thread for it, which the owner takes only when a
// picture is closed for him.
struct Thread {
  Lock lock;
  u32 id = 0, depth = 0, tallies = 0;
  struct {
    const char* name;
    u64 from, inside;
  } open[kDeep];
  Tally tally[kNames];
  u32 written = 0;
  Event ring[kRing];
};
std::atomic<Thread*> threads[kThreads];
std::atomic<u32> threadsMade{0};
std::atomic<u32> pictureNow{0};
Lock closing;
Tally last[kNames];
u32 lastCount = 0;

Thread* mine() {
  thread_local Thread* t = nullptr;
  if (EQ_LIKELY(t != nullptr)) return t;
  const u32 i = threadsMade.fetch_add(1);
  if (i >= kThreads) return nullptr;
  t = new (memory::heap(MemTag::Tools).alloc(sizeof(Thread), 64)) Thread;
  t->id = os::threadId();
  threads[i].store(t, std::memory_order_release);
  return t;
}
Tally* of(Tally* list, u32& n, const char* name) {
  for (u32 i = 0; i < n; i++)
    if (list[i].name == name || !std::strcmp(list[i].name, name)) return list + i;
  if (n == kNames) return nullptr;
  list[n] = {name, 0, 0, 0, 0};
  return list + n++;
}
template <class F> void eachThread(F&& f) {
  for (auto& a : threads)
    if (Thread* t = a.load(std::memory_order_acquire)) f(*t);
}
}  // namespace

namespace detail {
void begin(const char* name) {
  Thread* t = mine();
  if (!t) return;
  if (t->depth < kDeep) t->open[t->depth] = {name, os::now(), 0};
  t->depth++;
}
void end() {
  Thread* t = mine();
  if (!t || !t->depth) return;
  if (--t->depth >= kDeep) return;
  const auto o = t->open[t->depth];
  const u64 to = os::now(), whole = to - o.from;
  if (t->depth) t->open[t->depth - 1].inside += whole;
  LockScope hold(t->lock);
  if (Tally* a = of(t->tally, t->tallies, o.name)) a->whole += whole, a->own += whole - min(whole, o.inside), a->calls++;
  t->ring[t->written++ & (kRing - 1)] = {o.name, o.from, to, pictureNow.load(std::memory_order_relaxed)};
}
void count(const char* name, i64 n) {
  Thread* t = mine();
  if (!t) return;
  LockScope hold(t->lock);
  if (Tally* a = of(t->tally, t->tallies, name)) a->count += n;
}
}  // namespace detail

void enable(bool on) { detail::on = on; }
bool enabled() { return detail::on; }
u64 picture() { return pictureNow.load(); }
void nextPicture() {
  LockScope hold(closing);
  lastCount = 0;
  eachThread([](Thread& t) {
    LockScope inner(t.lock);
    for (u32 i = 0; i < t.tallies; i++)
      if (Tally* a = of(last, lastCount, t.tally[i].name)) a->whole += t.tally[i].whole, a->own += t.tally[i].own, a->count += t.tally[i].count, a->calls += t.tally[i].calls;
    t.tallies = 0;
  });
  pictureNow.fetch_add(1);
}
u32 rows(Span<Row> out) {
  LockScope hold(closing);
  u32 n = 0;
  for (u32 i = 0; i < lastCount; i++) {
    const Tally& a = last[i];
    if (!a.calls) continue;
    if (n < out.count) out[n] = {a.name, a.calls, f32(f64(a.whole) * 1e-6), f32(f64(a.own) * 1e-6)};
    n++;
  }
  sort(Span<Row>(out.data, min<usize>(n, out.count)), [](const Row& a, const Row& b) { return a.own != b.own ? a.own > b.own : std::strcmp(a.name, b.name) < 0; });
  return n;
}
u32 counts(Span<Sum> out) {
  LockScope hold(closing);
  u32 n = 0;
  for (u32 i = 0; i < lastCount; i++) {
    if (last[i].calls) continue;
    if (n < out.count) out[n] = {last[i].name, last[i].count};
    n++;
  }
  return n;
}
void writeTrace(Array<char>& out) {
  const auto put = [&](const char* text, int n) { out.append({text, usize(n)}); };
  char line[256];
  put("{\"traceEvents\":[", 16);
  bool first = true;
  eachThread([&](Thread& t) {
    LockScope hold(t.lock);
    const u32 n = min(t.written, kRing);
    for (u32 i = t.written - n; i != t.written; i++) {
      const Event& e = t.ring[i & (kRing - 1)];
      const int k = std::snprintf(line, sizeof line, "%s\n{\"name\":\"%.120s\",\"ph\":\"X\",\"pid\":1,\"tid\":%u,\"ts\":%.3f,\"dur\":%.3f,\"args\":{\"picture\":%u}}",
                                  first ? "" : ",", e.name, t.id, f64(e.from) * 1e-3, f64(e.to - e.from) * 1e-3, e.picture);
      put(line, min(k, int(sizeof line) - 1));
      first = false;
    }
  });
  put("\n]}\n", 4);
}
void clear() {
  LockScope hold(closing);
  lastCount = 0;
  eachThread([](Thread& t) {
    LockScope inner(t.lock);
    t.written = t.tallies = 0;
  });
}
}  // namespace eq::profile
