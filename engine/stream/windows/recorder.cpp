// WRITES DOWN WHICH SHADERS THE GAME ASKS WINDOWS FOR. Lies in place of d3dcompiler_47.dll while
// tools/windows/shader-tour.mjs walks the real Windows program through every place. Each text goes to a file
// SHOWJUMPER_SHADER_TAKE\KEY.hlsl, with what else the compiler was told in the first line. The
// answers are made later (bake.cpp), many at a time.
//
// The walk must not wait for half a minute at each shader. So a fragment shader gets an answer
// that means nothing, a single colour, and because of that nothing is ever drawn: the calls that
// draw are taken out of Direct3D. All before them still happens, and that matters, because ANGLE
// writes another text for a target of another kind, and only finds out when something is drawn.
#define WIN32_LEAN_AND_MEAN
#define COBJMACROS
#include <windows.h>
#include <d3d11.h>
#include <d3dcompiler.h>
#include "shader-key.h"
#include <cstdio>
#include <cstdlib>
using namespace eq;
using namespace eq::stream;
extern "C" __declspec(dllimport) HRESULT WINAPI MsCompile(LPCVOID, SIZE_T, LPCSTR, const D3D_SHADER_MACRO*, ID3DInclude*, LPCSTR, LPCSTR,
                                                          UINT, UINT, ID3DBlob**, ID3DBlob**);
namespace {
wchar_t folder[700];
void WINAPI noDraw(ID3D11DeviceContext*, UINT, UINT) {}
void WINAPI noDrawIndexed(ID3D11DeviceContext*, UINT, UINT, INT) {}
void WINAPI noDrawMany(ID3D11DeviceContext*, UINT, UINT, UINT, UINT) {}
void WINAPI noDrawIndexedMany(ID3D11DeviceContext*, UINT, UINT, UINT, INT, UINT) {}
INIT_ONCE once = INIT_ONCE_STATIC_INIT;
// All contexts of one kind share their list of functions, so it is enough to change it on one of ours.
BOOL CALLBACK still(PINIT_ONCE, PVOID, PVOID*) {
  const HMODULE d3d = GetModuleHandleW(L"d3d11.dll");
  if (!d3d) return FALSE;
  const auto create = reinterpret_cast<PFN_D3D11_CREATE_DEVICE>(reinterpret_cast<void*>(GetProcAddress(d3d, "D3D11CreateDevice")));
  ID3D11Device* device = nullptr;
  ID3D11DeviceContext* context = nullptr;
  if (!create || FAILED(create(nullptr, D3D_DRIVER_TYPE_HARDWARE, nullptr, 0, nullptr, 0, D3D11_SDK_VERSION, &device, nullptr, &context)))
    return FALSE;
  void** list = *reinterpret_cast<void***>(context);
  const struct {
    int at;
    void* with;
  } all[] = {{12, reinterpret_cast<void*>(noDrawIndexed)},
             {13, reinterpret_cast<void*>(noDraw)},
             {20, reinterpret_cast<void*>(noDrawIndexedMany)},
             {21, reinterpret_cast<void*>(noDrawMany)}};
  for (const auto& one : all) {
    DWORD was;
    if (VirtualProtect(list + one.at, sizeof(void*), PAGE_READWRITE, &was)) {
      list[one.at] = one.with;
      VirtualProtect(list + one.at, sizeof(void*), was, &was);
    }
  }
  context->Release();
  device->Release();
  return TRUE;
}
void take(const Key& k, const void* text, SIZE_T size, LPCSTR entry, LPCSTR target, UINT flags, UINT effect,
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
}  // namespace
extern "C" HRESULT WINAPI OurCompile(LPCVOID text, SIZE_T size, LPCSTR name, const D3D_SHADER_MACRO* macros, ID3DInclude* include,
                                     LPCSTR entry, LPCSTR target, UINT flags, UINT effect, ID3DBlob** code, ID3DBlob** said) {
  if (folder[0] && !include) {
    InitOnceExecuteOnce(&once, still, nullptr, nullptr);
    take(shaderKey(text, size, macros, entry, target, flags, effect), text, size, entry, target, flags, effect, macros);
    static const char any[] = "float4 main():SV_Target{return 1;}";
    if (target && target[0] == 'p')
      return MsCompile(any, sizeof any - 1, nullptr, nullptr, nullptr, "main", target, flags, effect, code, said);
  }
  return MsCompile(text, size, name, macros, include, entry, target, flags, effect, code, said);
}
BOOL WINAPI DllMain(HINSTANCE self, DWORD why, LPVOID) {
  if (why == DLL_PROCESS_ATTACH) {
    DisableThreadLibraryCalls(self);
    if (!GetEnvironmentVariableW(L"SHOWJUMPER_SHADER_TAKE", folder, 690)) folder[0] = 0;
  }
  return TRUE;
}
