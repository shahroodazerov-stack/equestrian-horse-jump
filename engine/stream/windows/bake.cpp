// Gives every text that the recorder took to Microsoft's compiler, on all cores.
//   bake.exe TAKEN DONE [SLICE]
// SLICE names first digits of keys, such as 01a, for one of several machines.
// TAKEN\KEY.hlsl becomes DONE\KEY.dxbc. What is already there is not made again, so a walk through a
// new version of the game costs only the shaders that changed. One line for each: key, milliseconds, bytes.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <d3dcompiler.h>
#include "stream/bytes.h"
#include <algorithm>
#include <atomic>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cwchar>
#include <string>
#include <vector>
using namespace eq;
extern "C" __declspec(dllimport) HRESULT WINAPI MsCompile(LPCVOID, SIZE_T, LPCSTR, const D3D_SHADER_MACRO*, ID3DInclude*, LPCSTR, LPCSTR,
                                                          UINT, UINT, ID3DBlob**, ID3DBlob**);
namespace {
struct Job {
  std::wstring key;
  u64 size;
};
std::vector<Job> jobs;
std::wstring from, to;
std::atomic<u32> next{0}, failed{0};
std::string read(const std::wstring& path) {
  std::string s;
  FILE* f = _wfopen(path.c_str(), L"rb");
  if (!f) return s;
  std::fseek(f, 0, SEEK_END);
  s.resize(usize(std::ftell(f)));
  std::rewind(f);
  s.resize(std::fread(s.data(), 1, s.size(), f));
  std::fclose(f);
  return s;
}
DWORD WINAPI work(LPVOID) {
  for (u32 i; (i = next++) < jobs.size();) {
    const std::string s = read(from + L"\\" + jobs[i].key + L".hlsl");
    const usize line = s.find('\n');
    char target[20] = "", entry[60] = "";
    unsigned flags = 0, effect = 0;
    int told = 0;
    if (line == std::string::npos || std::sscanf(s.c_str(), "//%19s %59s %u %u%n", target, entry, &flags, &effect, &told) != 4) {
      failed++;
      std::printf("%ls 0 0 UNREADABLE\n", jobs[i].key.c_str());
      continue;
    }
    // Behind them the names that were set, NAME=VALUE.
    std::vector<std::string> words;
    std::vector<D3D_SHADER_MACRO> macros;
    for (usize at = usize(told); at < line;) {
      const usize end = s.find(' ', at + 1), stop = end < line ? end : line;
      if (stop > at + 1) {
        const std::string w = s.substr(at + 1, stop - at - 1);
        const usize is = w.find('=');
        words.push_back(w.substr(0, is));
        words.push_back(is == std::string::npos ? "" : w.substr(is + 1));
      }
      at = stop;
    }
    for (usize w = 0; w < words.size(); w += 2) macros.push_back({words[w].c_str(), words[w + 1].c_str()});
    if (!macros.empty()) macros.push_back({nullptr, nullptr});
    LARGE_INTEGER a, b, q;
    QueryPerformanceFrequency(&q);
    QueryPerformanceCounter(&a);
    ID3DBlob *code = nullptr, *said = nullptr;
    const HRESULT h = MsCompile(s.data() + line + 1, s.size() - line - 1, nullptr, macros.empty() ? nullptr : macros.data(), nullptr, entry,
                                target, flags, effect, &code, &said);
    QueryPerformanceCounter(&b);
    if (SUCCEEDED(h) && code) {
      const std::wstring part = to + L"\\" + jobs[i].key + L".part", whole = to + L"\\" + jobs[i].key + L".dxbc";
      FILE* f = _wfopen(part.c_str(), L"wb");
      bool good = f && std::fwrite(code->GetBufferPointer(), 1, code->GetBufferSize(), f) == code->GetBufferSize();
      if (f) good = !std::fclose(f) && good;
      if (!good || !MoveFileExW(part.c_str(), whole.c_str(), MOVEFILE_REPLACE_EXISTING)) {
        failed++;
        std::printf("%ls 0 0 NOT WRITTEN\n", jobs[i].key.c_str());
      } else
        std::printf("%ls %.0f %llu %s\n", jobs[i].key.c_str(), double(b.QuadPart - a.QuadPart) * 1000 / double(q.QuadPart),
                    (unsigned long long)code->GetBufferSize(), target);
    } else {
      // ANGLE itself tries again with other flags when the first ones fail, and each try was taken down.
      std::printf("%ls %.0f 0 REFUSED %.300s\n", jobs[i].key.c_str(), double(b.QuadPart - a.QuadPart) * 1000 / double(q.QuadPart),
                  said ? static_cast<const char*>(said->GetBufferPointer()) : "");
    }
    std::fflush(stdout);
    if (code) code->Release();
    if (said) said->Release();
  }
  return 0;
}
}  // namespace
int wmain(int n, wchar_t** v) {
  if (n < 3) {
    std::fprintf(stderr, "bake.exe TAKEN DONE [SLICE]\n");
    return 2;
  }
  from = v[1];
  to = v[2];
  CreateDirectoryW(to.c_str(), nullptr);
  WIN32_FIND_DATAW f;
  const HANDLE all = FindFirstFileW((from + L"\\*.hlsl").c_str(), &f);
  if (all != INVALID_HANDLE_VALUE) {
    do {
      std::wstring k = f.cFileName;
      k.resize(k.size() - 5);
      if (n > 3 && !wcschr(v[3], k[0])) continue;
      if (GetFileAttributesW((to + L"\\" + k + L".dxbc").c_str()) == INVALID_FILE_ATTRIBUTES)
        jobs.push_back({k, u64(f.nFileSizeHigh) << 32 | f.nFileSizeLow});
    } while (FindNextFileW(all, &f));
    FindClose(all);
  }
  // The longest texts first, so that no core sits alone over a large one at the end.
  std::sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) { return a.size != b.size ? a.size > b.size : a.key < b.key; });
  SYSTEM_INFO about;
  GetSystemInfo(&about);
  const u32 many = about.dwNumberOfProcessors < 64 ? u32(about.dwNumberOfProcessors) : 64;
  std::vector<HANDLE> hands;
  for (u32 i = 0; i < many; i++)
    if (const HANDLE t = CreateThread(nullptr, 16u << 20, work, nullptr, 0, nullptr)) hands.push_back(t);
  if (hands.empty()) work(nullptr);
  else WaitForMultipleObjects(DWORD(hands.size()), hands.data(), TRUE, INFINITE);
  return failed ? 1 : 0;
}
