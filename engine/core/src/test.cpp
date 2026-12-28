#include "core/test.h"
#include "core/jobs.h"
#include "core/os.h"
#include <cstdio>

namespace eq::test {
static Case *first = nullptr, *newest = nullptr;
static std::atomic<u32> wrong{0};
static const char *now = "", *sameFile = nullptr;
Case::Case(const char* n, void (*f)()) : name(n), fn(f) {
  if (newest) newest->next = this;
  else first = this;
  newest = this;
}
void failed(const char* file, int line, const char* what) {
  if (wrong.fetch_add(1) < 20) std::printf("  %s:%d: %s: %s\n", file, line, now, what);
}
bool near(f64 a, f64 b, f64 by, const char* file, int line, const char* what) {
  if (__builtin_fabs(a - b) <= by) return true;
  char text[512];
  std::snprintf(text, sizeof text, "%s (%.9g and %.9g, %.3g apart)", what, a, b, a - b);
  failed(file, line, text);
  return false;
}
void sameBits(const char* name, u64 value) {
  if (!sameFile) return;
  if (FILE* f = std::fopen(sameFile, "ab")) {
    std::fprintf(f, "%s.%s %016llx\n", now, name, static_cast<unsigned long long>(value));
    std::fclose(f);
  }
}
f64 measure(FunctionRef<void()> work, u32 rounds) {
  u64 best = ~u64(0);
  for (u32 i = 0; i < rounds; i++) {
    const u64 t = os::now();
    work();
    best = min(best, os::now() - t);
  }
  return f64(best) * 1e-6;
}
int runAll(int argc, char** argv) {
  // A name on the command line picks the tests that have it in theirs.
  const char* only = nullptr;
  for (int i = 1; i < argc; i++) {
    if (!std::strncmp(argv[i], "--same=", 7)) sameFile = argv[i] + 7;
    else only = argv[i];
  }
  jobs::init();
  u32 count = 0, bad = 0;
  const u64 from = os::now();
  for (Case* c = first; c; c = c->next) {
    if (only && !std::strstr(c->name, only)) continue;
    now = c->name;
    const u32 before = wrong.load();
    c->fn();
    count++;
    if (wrong.load() != before) bad++, std::printf("FAILED %s\n", c->name);
  }
  jobs::shutdown();
  std::printf("%u of %u tests passed, %u threads, %.0f ms\n", count - bad, count, EQ_THREADS ? os::coreCount() : 1, f64(os::now() - from) * 1e-6);
  std::fflush(stdout);
  return bad ? 1 : 0;
}
}  // namespace eq::test
