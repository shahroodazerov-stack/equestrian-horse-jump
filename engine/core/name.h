// A name that is compared as a number. "saddle"_name is worked out while the
// program is built. A name that came through internName keeps its text, so that
// a tool or a log can still say it: nameText(n).
#pragma once
#include "core/hash.h"

namespace eq {
struct Name {
  u64 id = 0;
  constexpr Name() = default;
  constexpr explicit Name(u64 i) : id(i) {}
  constexpr Name(const char* s, usize n) : id(n ? hashText(s, n) : 0) {}
  template <usize N> consteval Name(const char (&s)[N]) : Name(s, N - 1) {}
  constexpr explicit operator bool() const { return id != 0; }
  friend constexpr bool operator==(Name, Name) = default;
  friend constexpr bool operator<(Name a, Name b) { return a.id < b.id; }
};
consteval Name operator""_name(const char* s, usize n) { return Name(s, n); }

// Names that come from a file. Two texts with the same number stop the program.
Name internName(const char* s, usize n);
Name internName(const char* s);
const char* nameText(Name n); // what was interned, or "?"
}  // namespace eq
