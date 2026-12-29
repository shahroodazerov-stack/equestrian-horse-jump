// Puts finished work into one vault, and looks into one.
//   vault pack OUT.vault DIR...     every KEY.dxbc of the folders, KEY as 32 hexadecimal letters
//   vault list FILE.vault
#include "stream/vault.h"
#include <algorithm>
#include <cstdio>
#include <filesystem>
#include <string>
#include <vector>
using namespace eq;
using namespace eq::stream;
namespace fs = std::filesystem;
static bool keyIn(const std::string& s, Key& k) {
  if (s.size() != 32 || s.find_first_not_of("0123456789abcdef") != std::string::npos) return false;
  k.a = std::stoull(s.substr(0, 16), nullptr, 16);
  k.b = std::stoull(s.substr(16), nullptr, 16);
  return true;
}
static bool read(const fs::path& p, std::vector<u8>& out) {
  std::error_code bad;
  const auto size = fs::file_size(p, bad);
  FILE* f = bad ? nullptr : std::fopen(p.string().c_str(), "rb");
  if (!f) return false;
  out.resize(size);
  const bool good = std::fread(out.data(), 1, out.size(), f) == out.size();
  std::fclose(f);
  return good;
}
int main(int n, char** v) {
  const std::string what = n > 1 ? v[1] : "";
  if (what == "pack" && n > 3) {
    VaultMaker maker;
    u64 before = 0;
    std::vector<u8> data;
    for (int i = 3; i < n; i++)
      for (const auto& e : fs::directory_iterator(v[i])) {
        Key k;
        if (e.path().extension() != ".dxbc" || !keyIn(e.path().stem().string(), k)) continue;
        if (!read(e.path(), data) || !maker.add(k, data.data(), data.size())) {
          std::fprintf(stderr, "Cannot take %s\n", e.path().string().c_str());
          return 1;
        }
        before += data.size();
      }
    usize size = 0;
    const u8* all = maker.finish(size);
    Vault back;
    if (!all || !back.open(all, size)) return 1;
    for (u32 i = 0; i < back.count(); i++) {
      data.resize(back.row(i).whole);
      if (!back.read(back.row(i), data.data())) {
        std::fprintf(stderr, "Block %u does not come back\n", i);
        return 1;
      }
    }
    FILE* f = std::fopen(v[2], "wb");
    if (!f || std::fwrite(all, 1, size, f) != size || std::fclose(f)) {
      std::fprintf(stderr, "Cannot write %s\n", v[2]);
      return 1;
    }
    std::printf("%u entries, %llu bytes, before %llu\n", back.count(), (unsigned long long)size, (unsigned long long)before);
    return 0;
  }
  if (what == "list" && n == 3) {
    std::vector<u8> all;
    Vault one;
    if (!read(v[2], all) || !one.open(all.data(), all.size())) {
      std::fprintf(stderr, "No whole vault\n");
      return 1;
    }
    for (u32 i = 0; i < one.count(); i++) {
      const VaultRow& r = one.row(i);
      std::printf("%016llx%016llx %u %u\n", (unsigned long long)r.key.a, (unsigned long long)r.key.b, r.packed, r.whole);
    }
    return 0;
  }
  std::fprintf(stderr, "vault pack OUT.vault DIR...\nvault list FILE.vault\n");
  return 2;
}
