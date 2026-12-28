#include "core/containers.h"
#include "core/lock.h"
#include "core/name.h"

namespace eq {
template <class T, class Key> static void radix(Span<T> items, Span<T> spare, Key key, u32 bytes) {
  const usize n = items.count;
  EQ_ASSERT(spare.count >= n, "too little room");
  if (n < 2) return;
  if (n < 48) {
    sorting::insertion(items.data, n, *[] {
      static auto before = [](const T& a, const T& b) { return a.key < b.key; };
      return &before;
    }());
    return;
  }
  u32 counts[8][256];
  std::memset(counts, 0, sizeof(u32) * 256 * bytes);
  for (const T& t : items)
    for (u32 b = 0; b < bytes; b++) counts[b][key(t) >> (b * 8) & 255]++;
  T *from = items.data, *to = spare.data;
  for (u32 b = 0; b < bytes; b++) {
    u32* c = counts[b];
    if (c[key(from[0]) >> (b * 8) & 255] == n) continue; // the same in all of them
    u32 sum = 0;
    for (u32 i = 0; i < 256; i++) {
      const u32 k = c[i];
      c[i] = sum, sum += k;
    }
    for (usize i = 0; i < n; i++) to[c[key(from[i]) >> (b * 8) & 255]++] = from[i];
    std::swap(from, to);
  }
  if (from != items.data) std::memcpy(static_cast<void*>(items.data), from, n * sizeof(T));
}
void radixSort(Span<Keyed> items, Span<Keyed> spare) {
  radix(items, spare, [](const Keyed& k) { return k.key; }, 4);
}
void radixSort(Span<Keyed64> items, Span<Keyed64> spare) {
  radix(items, spare, [](const Keyed64& k) { return k.key; }, 8);
}

namespace {
struct Names {
  Lock lock;
  Arena texts;
  HashMap<u64, const char*> map;
  Names() {
    texts.init(MemTag::Core, EQ_WEB ? 256 << 10 : 16 << 20);
    map.init(memory::heap(MemTag::Core), 256);
  }
};
Names& names() {
  alignas(Names) static u8 room[sizeof(Names)];
  static Names* n = new (room) Names; // never taken down
  return *n;
}
}  // namespace
Name internName(const char* s, usize n) {
  const Name name(s, n);
  if (!n) return name;
  Names& all = names();
  LockScope hold(all.lock);
  if (const char** had = all.map.find(name.id)) {
    EQ_CHECK(std::strlen(*had) == n && !std::memcmp(*had, s, n), "two names with the same number");
    return name;
  }
  char* text = static_cast<char*>(all.texts.alloc(n + 1, 1));
  std::memcpy(text, s, n), text[n] = 0;
  all.map.set(name.id, text);
  return name;
}
Name internName(const char* s) { return internName(s, std::strlen(s)); }
const char* nameText(Name n) {
  Names& all = names();
  LockScope hold(all.lock);
  const char** had = all.map.find(n.id);
  return had ? *had : "?";
}
}  // namespace eq
