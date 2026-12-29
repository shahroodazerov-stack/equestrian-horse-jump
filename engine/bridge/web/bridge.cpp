// What the script side needs of every module: memory to write into, and to see
// what everything costs. The other side is web/engine/engine.ts.
#include <cstring>
#include "core/jobs.h"
#include "core/log.h"
#include "core/memory.h"
#include "core/profile.h"
#include <cstdio>

namespace eq {
// Raised when a function that script calls changes its meaning.
constexpr u32 kVersion = 2;
static Array<char>& text() {
  static Array<char> t(memory::heap(MemTag::Tools));
  return t;
}
static void put(const char* s, int n) { text().append({s, usize(n)}); }
}  // namespace eq
using namespace eq;

EQ_EXPORT u32 eq_version() { return kVersion; }
EQ_EXPORT void eq_start(u32 workers) { jobs::init(workers); }
// Everything is nought at first. Script lends this memory to shapes and pictures that are looked at before anything was
// written, and what the last owner left there would be a corner that is no number.
EQ_EXPORT void* eq_alloc(u32 bytes, u32 tag) {
  EQ_CHECK(tag < u32(MemTag::Count), "no such part of the engine");
  void* p = memory::heap(MemTag(tag)).alloc(bytes, 16);
  std::memset(p, 0, bytes);
  return p;
}
EQ_EXPORT void eq_free(void* p, u32 bytes, u32 tag) {
  EQ_CHECK(tag < u32(MemTag::Count), "no such part of the engine");
  memory::heap(MemTag(tag)).free(p, bytes);
}
// Beside the one that script runs on.
EQ_EXPORT u32 eq_workers() { return jobs::workers(); }
// Work that goes on beside script. The function that begins it takes one of these, or none and does it at once.
EQ_EXPORT jobs::Errand* eq_errand() { return new (memory::heap(MemTag::Core).alloc(sizeof(jobs::Errand), 16)) jobs::Errand; }
EQ_EXPORT void eq_errand_end(jobs::Errand* e) { e->end(); }
EQ_EXPORT void eq_errand_free(jobs::Errand* e) {
  e->~Errand();
  memory::heap(MemTag::Core).free(e, sizeof(jobs::Errand));
}
EQ_EXPORT void eq_profile(u32 on) { profile::enable(on != 0); }
EQ_EXPORT void eq_next_picture() { profile::nextPicture(); }
// What the last picture cost and who has how much memory, as JSON that ends with a nought.
EQ_EXPORT const char* eq_report() {
  text().clear();
  char line[256];
  profile::Row rows[64];
  profile::Sum sums[64];
  put("{\"time\":[", 9);
  const u32 n = min<u32>(64, profile::rows(rows)), m = min<u32>(64, profile::counts(sums));
  for (u32 i = 0; i < n; i++) put(line, std::snprintf(line, sizeof line, "%s[\"%.80s\",%u,%.4f,%.4f]", i ? "," : "", rows[i].name, rows[i].calls, f64(rows[i].ms), f64(rows[i].own)));
  put("],\"count\":[", 11);
  for (u32 i = 0; i < m; i++) put(line, std::snprintf(line, sizeof line, "%s[\"%.80s\",%lld]", i ? "," : "", sums[i].name, static_cast<long long>(sums[i].value)));
  put("],\"memory\":[", 12);
  for (u32 i = 0; i < u32(MemTag::Count); i++) {
    const memory::Use u = memory::used(MemTag(i));
    put(line, std::snprintf(line, sizeof line, "%s[\"%s\",%u,%u]", i ? "," : "", memory::nameOf(MemTag(i)), u32(u.now), u32(u.most)));
  }
  put("]}", 3);
  return text().data();
}
EQ_EXPORT const char* eq_trace() {
  text().clear();
  profile::writeTrace(text());
  text().push(0);
  return text().data();
}
