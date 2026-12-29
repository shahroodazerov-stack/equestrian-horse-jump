// What the result of Microsoft's compiler depends on, and nothing else. The name of the source only
// stands in its messages. Player and maker both take the key from here, so they cannot drift apart.
#pragma once
#include "stream/key.h"
#include <d3dcompiler.h>
namespace eq::stream {
inline Key shaderKey(const void* text, usize size, const D3D_SHADER_MACRO* macros, const char* entry, const char* target, u32 flags,
                     u32 effect) {
  Keyer k(0x5ade);
  k.field(text, size);
  k.text(entry);
  k.text(target);
  k.value(flags);
  k.value(effect);
  if (macros)
    for (; macros->Name; macros++) {
      k.text(macros->Name);
      k.text(macros->Definition);
    }
  return k.key();
}
}  // namespace eq::stream
