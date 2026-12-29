// Where the time goes. EQ_PROFILE("physics.solve") measures until the end of
// the block, EQ_COUNT("contacts", n) adds to a number of this picture. Threads
// write into rings of their own, without locks. The names are literals: they
// are compared by address and never copied.
//
// chrome://tracing and ui.perfetto.dev open what writeTrace gives.
#pragma once
#include "core/containers.h"
#include "core/os.h"
#ifndef EQ_PROFILING
#define EQ_PROFILING 1
#endif

namespace eq::profile {
void enable(bool on); // off at the start. Off, a scope costs one look at a number
bool enabled();
void nextPicture();   // closes the numbers of the one before
u64 picture();

struct Row { // of the last closed picture, over all threads
  const char* name;
  u32 calls;
  f32 ms, own; // with and without what was measured inside it
};
// The most expensive first. Returns how many there are.
u32 rows(Span<Row> out);
struct Sum {
  const char* name;
  i64 value;
};
u32 counts(Span<Sum> out);
// Everything that is still in the rings, as a JSON of Chrome's trace format.
void writeTrace(Array<char>& out);
void clear();

namespace detail {
extern bool on;
struct Open {
  const char* name;
  u64 from;
};
void begin(const char* name);
void end();
void count(const char* name, i64 n);
struct Scope {
  bool live;
  explicit Scope(const char* name) : live(on) {
    if (EQ_UNLIKELY(live)) begin(name);
  }
  ~Scope() {
    if (EQ_UNLIKELY(live)) end();
  }
  Scope(const Scope&) = delete;
  Scope& operator=(const Scope&) = delete;
};
}  // namespace detail
}  // namespace eq::profile
#if EQ_PROFILING
#define EQ_PROFILE(name) ::eq::profile::detail::Scope EQ_JOIN(profile_, __LINE__)("" name)
#define EQ_COUNT(name, n) (EQ_UNLIKELY(::eq::profile::detail::on) ? ::eq::profile::detail::count("" name, ::eq::i64(n)) : (void)0)
#else
#define EQ_PROFILE(name) ((void)0)
#define EQ_COUNT(name, n) ((void)sizeof(n))
#endif
