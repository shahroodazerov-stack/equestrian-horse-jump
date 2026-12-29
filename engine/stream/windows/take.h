// Writes the text of a shader to FOLDER\KEY.hlsl, with what else the compiler was told in the first line.
#pragma once
#include <windows.h>
#include "shader-key.h"
#include <cstdio>
#include <cwchar>
namespace eq::stream {
inline void take(const wchar_t* folder, const Key& k, const void* text, SIZE_T size, LPCSTR entry, LPCSTR target, UINT flags, UINT effect,
          const D3D_SHADER_MACRO* macros) {
  wchar_t path[800], part[820];
  swprintf(path, 800, L"%ls\\%016llx%016llx.hlsl", folder, (unsigned long long)k.a, (unsigned long long)k.b);
  if (GetFileAttributesW(path) != INVALID_FILE_ATTRIBUTES) return;
  swprintf(part, 820, L"%ls.%lu", path, GetCurrentThreadId());
  const HANDLE f = CreateFileW(part, GENERIC_WRITE, 0, nullptr, CREATE_ALWAYS, 0, nullptr);
  if (f == INVALID_HANDLE_VALUE) return;
  char head[1000];
  DWORD done;
  int n = std::snprintf(head, 300, "//%s %s %u %u", target, entry, flags, effect);
  // ANGLE sets one name, and only to 1. A longer list would not fit and is not taken.
  if (macros)
    for (; macros->Name; macros++) {
      n += std::snprintf(head + n, sizeof head - usize(n), " %s=%s", macros->Name, macros->Definition ? macros->Definition : "");
      if (n >= int(sizeof head) - 2) {
        CloseHandle(f);
        DeleteFileW(part);
        return;
      }
    }
  head[n++] = '\n';
  WriteFile(f, head, DWORD(n), &done, nullptr);
  WriteFile(f, text, DWORD(size), &done, nullptr);
  CloseHandle(f);
  MoveFileExW(part, path, MOVEFILE_REPLACE_EXISTING);
}
}  // namespace eq::stream
