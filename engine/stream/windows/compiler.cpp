// THE SHADERS COME FINISHED. ANGLE, through which the game draws on Windows, loads the file
// d3dcompiler_47.dll that lies beside the program and gives it the text of every shader. This is that
// file. It looks the text up in shaders.vault, which lies there too, and hands out what Microsoft's
// compiler made of it on our own machine. Whatever is not in the vault goes to that compiler, which now
// lies beside it as d3dcompiler_ms.dll. So a shader that nobody foresaw costs what it always did,
// and never fails.
//
// The process that draws is locked in soon after it starts, and then opens no file any more. So all
// files are opened while this one is loaded: the vault is mapped, and the compiler is bound at
// load time and not with LoadLibrary.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <d3dcompiler.h>
#include "stream/vault.h"
#include "take.h"
using namespace eq;
using namespace eq::stream;
extern "C" __declspec(dllimport) HRESULT WINAPI MsCompile(LPCVOID, SIZE_T, LPCSTR, const D3D_SHADER_MACRO*, ID3DInclude*, LPCSTR, LPCSTR,
                                                          UINT, UINT, ID3DBlob**, ID3DBlob**);
extern "C" __declspec(dllimport) HRESULT WINAPI MsCreateBlob(SIZE_T, ID3DBlob**);
namespace {
Vault vault;
bool ready = false;
// With SHOWJUMPER_SHADER_LOG=FILE each question is written down: found or not, and how long it took.
// Only for our own runs. The sandbox of a player would not let it write.
// With SHOWJUMPER_SHADER_TAKE=FOLDER the text of each one that was missing is kept, and is finished the next time.
HANDLE book = INVALID_HANDLE_VALUE;
wchar_t folder[700];
double now() {
  LARGE_INTEGER t, s;
  QueryPerformanceCounter(&t);
  QueryPerformanceFrequency(&s);
  return double(t.QuadPart) * 1000 / double(s.QuadPart);
}
void note(const char* what, const Key& k, LPCSTR target, SIZE_T size, double from) {
  if (book == INVALID_HANDLE_VALUE) return;
  char line[160];
  const int n = std::snprintf(line, sizeof line, "%s %016llx%016llx %s %llu %.2f %lu\n", what, (unsigned long long)k.a,
                              (unsigned long long)k.b, target ? target : "?", (unsigned long long)size, now() - from, GetTickCount());
  DWORD done;
  WriteFile(book, line, DWORD(n), &done, nullptr);
}
void openAll(HMODULE self) {
  wchar_t path[1024];
  DWORD n = GetModuleFileNameW(self, path, 1000);
  while (n && path[n - 1] != L'\\' && path[n - 1] != L'/') n--;
  if (n && n < 980) {
    lstrcpyW(path + n, L"shaders.vault");
    const HANDLE file = CreateFileW(path, GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr);
    if (file != INVALID_HANDLE_VALUE) {
      LARGE_INTEGER size;
      if (GetFileSizeEx(file, &size) && size.QuadPart > 0)
        if (const HANDLE map = CreateFileMappingW(file, nullptr, PAGE_READONLY, 0, 0, nullptr)) {
          if (const void* p = MapViewOfFile(map, FILE_MAP_READ, 0, 0, 0)) ready = vault.open(p, usize(size.QuadPart));
          CloseHandle(map);
        }
      CloseHandle(file);
    }
  }
  if (!GetEnvironmentVariableW(L"SHOWJUMPER_SHADER_TAKE", folder, 690)) folder[0] = 0;
  if (GetEnvironmentVariableW(L"SHOWJUMPER_SHADER_LOG", path, 1000))
    book = CreateFileW(path, FILE_APPEND_DATA, FILE_SHARE_READ | FILE_SHARE_WRITE, nullptr, OPEN_ALWAYS, 0, nullptr);
  if (book != INVALID_HANDLE_VALUE) {
    char line[60];
    DWORD done;
    WriteFile(book, line, DWORD(std::snprintf(line, sizeof line, "open %u\n", vault.count())), &done, nullptr);
  }
}
}  // namespace
extern "C" HRESULT WINAPI OurCompile(LPCVOID text, SIZE_T size, LPCSTR name, const D3D_SHADER_MACRO* macros, ID3DInclude* include,
                                     LPCSTR entry, LPCSTR target, UINT flags, UINT effect, ID3DBlob** code, ID3DBlob** said) {
  const double from = book == INVALID_HANDLE_VALUE ? 0 : now();
  Key k;
  // Whoever reads other files along the way is not described by his text alone.
  if (ready && text && code && !include) {
    k = shaderKey(text, size, macros, entry, target, flags, effect);
    if (const VaultRow* row = vault.find(k)) {
      ID3DBlob* blob = nullptr;
      if (SUCCEEDED(MsCreateBlob(row->whole, &blob))) {
        if (vault.read(*row, blob->GetBufferPointer())) {
          *code = blob;
          if (said) *said = nullptr;
          note("found", k, target, size, from);
          return S_OK;
        }
        blob->Release();
      }
    }
  }
  if (folder[0] && ready && text && !include) take(folder, k, text, size, entry, target, flags, effect, macros);
  const HRESULT h = MsCompile(text, size, name, macros, include, entry, target, flags, effect, code, said);
  note(SUCCEEDED(h) ? "built" : "wrong", k, target, size, from);
  return h;
}
BOOL WINAPI DllMain(HINSTANCE self, DWORD why, LPVOID) {
  if (why == DLL_PROCESS_ATTACH) {
    DisableThreadLibraryCalls(self);
    openAll(self);
  }
  return TRUE;
}
