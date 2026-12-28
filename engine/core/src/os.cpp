#include "core/os.h"
#include <atomic>
#include <cstdio>
#include <cstdlib>
#if EQ_WINDOWS
#include <windows.h>
#elif EQ_WEB
#include <emscripten/threading.h>
#include <pthread.h>
#include <sched.h>
#else
#include <linux/futex.h>
#include <pthread.h>
#include <sched.h>
#include <sys/mman.h>
#include <sys/syscall.h>
#include <time.h>
#include <unistd.h>
#endif

namespace eq {
static FailHandler failHandler = nullptr;
static std::atomic<bool> stopped{false};
void setFailHandler(FailHandler h) { failHandler = h; }
void fail(const char* file, int line, const char* what) {
  stopped.store(true, std::memory_order_release);
  if (failHandler) failHandler(file, line, what);
  char text[1024];
  const int n = std::snprintf(text, sizeof text, "%s:%d: %s\n", file, line, what);
  os::write(text, usize(clamp(n, 0, int(sizeof text) - 1)), true);
  __builtin_trap();
}

namespace os {
bool failed() { return stopped.load(std::memory_order_acquire); }
static std::atomic<u32> threadsSeen{0};
u32 threadId() {
  thread_local const u32 id = threadsSeen.fetch_add(1, std::memory_order_relaxed);
  return id;
}
void write(const char* text, usize bytes, bool error) {
  std::fwrite(text, 1, bytes, error ? stderr : stdout);
  if (error) std::fflush(stderr);
}

#if EQ_WINDOWS
u64 now() {
  static const f64 scale = [] {
    LARGE_INTEGER f;
    QueryPerformanceFrequency(&f);
    return 1e9 / f64(f.QuadPart);
  }();
  LARGE_INTEGER t;
  QueryPerformanceCounter(&t);
  return u64(f64(t.QuadPart) * scale);
}
u32 coreCount() {
  DWORD_PTR ours = 0, all = 0;
  if (GetProcessAffinityMask(GetCurrentProcess(), &ours, &all) && ours) return countBits(ours);
  SYSTEM_INFO s;
  GetSystemInfo(&s);
  return max<u32>(1, u32(s.dwNumberOfProcessors));
}
void nameThread(const char* name) {
  wchar_t w[64];
  usize n = 0;
  for (; name[n] && n < 63; n++) w[n] = wchar_t(u8(name[n]));
  w[n] = 0;
  // Asked for by name, because MinGW's headers do not know it. Windows does since 1607.
  using Describe = HRESULT(WINAPI*)(HANDLE, PCWSTR);
  static const Describe describe = reinterpret_cast<Describe>(reinterpret_cast<void*>(GetProcAddress(GetModuleHandleW(L"kernelbase.dll"), "SetThreadDescription")));
  if (describe) describe(GetCurrentThread(), w);
}
usize pageSize() { return 65536; } // what VirtualAlloc hands out at once
void* reserve(usize bytes) {
  void* p = VirtualAlloc(nullptr, bytes, MEM_RESERVE, PAGE_NOACCESS);
  EQ_CHECK(p, "no address space left");
  return p;
}
void commit(void* at, usize bytes) { EQ_CHECK(!bytes || VirtualAlloc(at, bytes, MEM_COMMIT, PAGE_READWRITE), "out of memory"); }
void decommit(void* at, usize bytes) {
  if (bytes) VirtualFree(at, bytes, MEM_DECOMMIT);
}
void release(void* at, usize) { VirtualFree(at, 0, MEM_RELEASE); }
void waitOn(const u32* word, u32 expected) { WaitOnAddress(const_cast<u32*>(word), &expected, 4, INFINITE); }
void wake(const u32* word, u32 count) {
  if (count == 1) WakeByAddressSingle(const_cast<u32*>(word));
  else WakeByAddressAll(const_cast<u32*>(word));
}
void pause() { YieldProcessor(); }
void yield() { SwitchToThread(); }
struct Start {
  ThreadFn fn;
  void* data;
  const char* name;
};
static DWORD WINAPI enter(void* p) {
  const Start s = *static_cast<Start*>(p);
  std::free(p);
  nameThread(s.name);
  s.fn(s.data);
  return 0;
}
bool start(Thread& t, ThreadFn fn, void* data, const char* name, usize stackBytes) {
  Start* s = static_cast<Start*>(std::malloc(sizeof(Start)));
  *s = {fn, data, name};
  HANDLE h = CreateThread(nullptr, stackBytes, enter, s, STACK_SIZE_PARAM_IS_A_RESERVATION, nullptr);
  if (!h) return std::free(s), false;
  t.handle = u64(reinterpret_cast<uintptr_t>(h));
  return true;
}
void join(Thread& t) {
  if (!t.handle) return;
  HANDLE h = reinterpret_cast<HANDLE>(uintptr_t(t.handle));
  WaitForSingleObject(h, INFINITE);
  CloseHandle(h);
  t.handle = 0;
}
#else

#if EQ_WEB
u64 now() { return u64(emscripten_get_now() * 1e6); }
u32 coreCount() { return EQ_THREADS ? max<u32>(1, u32(emscripten_num_logical_cores())) : 1; }
void nameThread(const char*) {}
usize pageSize() { return 65536; }
void* reserve(usize bytes) {
  void* p = std::aligned_alloc(64, alignUp(bytes, 64));
  EQ_CHECK(p, "out of memory");
  return p;
}
void commit(void*, usize) {}
void decommit(void*, usize) {}
void release(void* at, usize) { std::free(at); }
void waitOn(const u32* word, u32 expected) {
#if EQ_THREADS
  emscripten_futex_wait(const_cast<u32*>(word), expected, __builtin_inf());
#endif
}
void wake(const u32* word, u32 count) {
#if EQ_THREADS
  emscripten_futex_wake(const_cast<u32*>(word), int(min<u32>(count, 0x7fffffff)));
#endif
}
void pause() {}
#else
u64 now() {
  timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return u64(t.tv_sec) * 1000000000ull + u64(t.tv_nsec);
}
u32 coreCount() {
  cpu_set_t set;
  if (sched_getaffinity(0, sizeof set, &set) == 0) return max<u32>(1, u32(CPU_COUNT(&set)));
  return max<u32>(1, u32(sysconf(_SC_NPROCESSORS_ONLN)));
}
void nameThread(const char* name) {
  char cut[16];
  std::snprintf(cut, sizeof cut, "%s", name);
  pthread_setname_np(pthread_self(), cut);
}
usize pageSize() {
  static const usize n = usize(sysconf(_SC_PAGESIZE));
  return n;
}
void* reserve(usize bytes) {
  void* p = mmap(nullptr, bytes, PROT_NONE, MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE, -1, 0);
  EQ_CHECK(p != MAP_FAILED, "no address space left");
  return p;
}
void commit(void* at, usize bytes) { EQ_CHECK(!bytes || mprotect(at, bytes, PROT_READ | PROT_WRITE) == 0, "out of memory"); }
void decommit(void* at, usize bytes) {
  if (!bytes) return;
  madvise(at, bytes, MADV_DONTNEED);
  mprotect(at, bytes, PROT_NONE);
}
void release(void* at, usize bytes) { munmap(at, bytes); }
void waitOn(const u32* word, u32 expected) { syscall(SYS_futex, word, FUTEX_WAIT_PRIVATE, expected, nullptr, nullptr, 0); }
void wake(const u32* word, u32 count) { syscall(SYS_futex, word, FUTEX_WAKE_PRIVATE, int(min<u32>(count, 0x7fffffff)), nullptr, nullptr, 0); }
void pause() {
#if defined(__x86_64__)
  __builtin_ia32_pause();
#elif defined(__aarch64__)
  asm volatile("yield");
#endif
}
#endif
void yield() { sched_yield(); }
struct Start {
  ThreadFn fn;
  void* data;
  const char* name;
};
static void* enter(void* p) {
  const Start s = *static_cast<Start*>(p);
  std::free(p);
  nameThread(s.name);
  s.fn(s.data);
  return nullptr;
}
bool start(Thread& t, ThreadFn fn, void* data, const char* name, usize stackBytes) {
#if EQ_THREADS
  Start* s = static_cast<Start*>(std::malloc(sizeof(Start)));
  *s = {fn, data, name};
  pthread_attr_t a;
  pthread_attr_init(&a);
  pthread_attr_setstacksize(&a, stackBytes);
  pthread_t h;
  const int bad = pthread_create(&h, &a, enter, s);
  pthread_attr_destroy(&a);
  if (bad) return std::free(s), false;
  t.handle = u64(h);
  return true;
#else
  (void)enter;
  return false;
#endif
}
void join(Thread& t) {
  if (!t.handle) return;
  pthread_join(pthread_t(t.handle), nullptr);
  t.handle = 0;
}
#endif
}  // namespace os
}  // namespace eq
