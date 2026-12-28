#include "stream/vault.h"
#include "stream/lz.h"
#include <cstdlib>
namespace eq::stream {
void lay(const u8* from, usize size, u32 stride, u8* to) {
  for (u32 p = 0; p < stride; p++)
    for (usize i = p; i < size; i += stride) *to++ = from[i];
}
void unlay(const u8* from, usize size, u32 stride, u8* to) {
  if (stride == 4) {
    // The usual one, all four at once.
    const usize n = size / 4, more = size % 4;
    const u8 *a = from, *b = a + n + (more > 0), *c = b + n + (more > 1), *d = c + n + (more > 2);
    for (usize i = 0; i < n; i++) store<u32>(to + 4 * i, u32(a[i]) | u32(b[i]) << 8 | u32(c[i]) << 16 | u32(d[i]) << 24);
    if (more > 0) to[4 * n] = a[n];
    if (more > 1) to[4 * n + 1] = b[n];
    if (more > 2) to[4 * n + 2] = c[n];
    return;
  }
  for (u32 p = 0; p < stride; p++)
    for (usize i = p; i < size; i += stride) to[i] = *from++;
}
bool Vault::open(const void* data, usize size) {
  base = nullptr;
  table = nullptr;
  rows = 0;
  length = 0;
  if (!data || size < sizeof(VaultHead)) return false;
  const u8* p = static_cast<const u8*>(data);
  const VaultHead h = load<VaultHead>(p);
  if (h.magic != VaultHead::sign || h.version != VaultHead::now || h.size != size || h.table < sizeof h || h.table > size || h.table % 8 ||
      h.count != (size - h.table) / sizeof(VaultRow) || (size - h.table) % sizeof(VaultRow))
    return false;
  if (!(keyOf(p + h.table, usize(size - h.table)) == h.seal)) return false;
  base = p;
  table = reinterpret_cast<const VaultRow*>(p + h.table);
  rows = h.count;
  length = usize(h.table);
  return true;
}
const VaultRow* Vault::find(const Key& k) const {
  u32 from = 0, to = rows;
  while (from < to) {
    const u32 mid = from + (to - from) / 2;
    if (table[mid].key < k) from = mid + 1;
    else to = mid;
  }
  return from < rows && table[from].key == k ? table + from : nullptr;
}
bool Vault::read(const VaultRow& r, void* to) const {
  if (r.at > length || r.packed > length - r.at || r.stride > 16) return false;
  const u8* p = base + r.at;
  if (r.packed == r.whole) {
    if (r.whole) std::memcpy(to, p, r.whole);
  } else if (r.stride > 1) {
    u8* planes = static_cast<u8*>(std::malloc(r.whole));
    const bool good = planes && unlz(p, r.packed, planes, r.whole);
    if (good) unlay(planes, r.whole, r.stride, static_cast<u8*>(to));
    std::free(planes);
    if (!good) return false;
  }
  else if (!unlz(p, r.packed, static_cast<u8*>(to), r.whole)) return false;
  return u32(keyOf(to, r.whole).a) == r.check;
}
VaultMaker::~VaultMaker() {
  for (u32 i = 0; i < rows; i++) std::free(items[i].data);
  std::free(items);
  std::free(made);
}
bool VaultMaker::add(const Key& k, const void* data, usize size, Form form) {
  if (size > 0xffffffffu) return false;
  u32 from = 0, to = rows;
  while (from < to) {
    const u32 mid = from + (to - from) / 2;
    if (items[mid].key < k) from = mid + 1;
    else to = mid;
  }
  if (from < rows && items[from].key == k) return true;
  if (rows == room) {
    const u32 more = room ? room * 2 : 256;
    void* p = std::realloc(items, sizeof(Item) * more);
    if (!p) return false;
    items = static_cast<Item*>(p);
    room = more;
  }
  u8* copy = static_cast<u8*>(std::malloc(size ? size : 1));
  if (!copy) return false;
  if (size) std::memcpy(copy, data, size);
  std::memmove(items + from + 1, items + from, sizeof(Item) * (rows - from));
  items[from] = {k, copy, u32(size), form};
  rows++;
  return true;
}
const u8* VaultMaker::finish(usize& size) {
  usize most = sizeof(VaultHead) + 8 + sizeof(VaultRow) * usize(rows);
  for (u32 i = 0; i < rows; i++) most += lzRoom(items[i].size);
  std::free(made);
  made = static_cast<u8*>(std::malloc(most));
  VaultRow* table = static_cast<VaultRow*>(std::malloc(sizeof(VaultRow) * (rows ? rows : 1)));
  if (!made || !table) {
    std::free(table);
    std::free(made);
    made = nullptr;
    return nullptr;
  }
  usize at = sizeof(VaultHead);
  for (u32 i = 0; i < rows; i++) {
    const Item& it = items[i];
    usize n = 0;
    if (it.form == Form::Bytes) n = lz(it.data, it.size, made + at, effort);
    else if (u8* planes = static_cast<u8*>(std::malloc(it.size ? it.size : 1))) {
      // Looking longer finds next to nothing more in planes.
      lay(it.data, it.size, u32(it.form), planes);
      n = lz(planes, it.size, made + at, effort < 12 ? effort : 12);
      std::free(planes);
    }
    // What gets no smaller lies there as it is.
    if (!n || n >= it.size) {
      if (it.size) std::memcpy(made + at, it.data, it.size);
      n = it.size;
    }
    table[i] = {it.key, at, u32(n), it.size, u32(keyOf(it.data, it.size).a), u32(it.form)};
    at += n;
  }
  while (at % 8) made[at++] = 0;
  std::memcpy(made + at, table, sizeof(VaultRow) * rows);
  std::free(table);
  size = at + sizeof(VaultRow) * rows;
  VaultHead h{VaultHead::sign, VaultHead::now, rows, 0, at, size, keyOf(made + at, size - at), {0, 0}};
  std::memcpy(made, &h, sizeof h);
  return made;
}
}  // namespace eq::stream
