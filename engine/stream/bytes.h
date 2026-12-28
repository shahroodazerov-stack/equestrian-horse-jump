// Numbers in files. Files are little-endian, and so is every machine the game runs on. Read
// through memcpy: nothing in a file has to lie on an even address.
#pragma once
#include "core/base.h"

namespace eq::stream {
template <class T>
EQ_INLINE T load(const u8* p) {
  T v;
  std::memcpy(&v, p, sizeof v);
  return v;
}
template <class T>
EQ_INLINE void store(u8* p, T v) {
  std::memcpy(p, &v, sizeof v);
}
}  // namespace eq::stream
