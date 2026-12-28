#include "core/archive.h"
#include <cstdio>

namespace eq {
void Difference::index(u32 i) {
  char s[16];
  std::snprintf(s, sizeof s, "[%u]", i);
  text(s);
}
}  // namespace eq
