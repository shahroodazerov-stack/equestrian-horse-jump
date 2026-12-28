// Finished work for script: web/engine/kept.ts is the other side of this.
#include "core/memory.h"
#include "stream/lz.h"
#include "stream/vault.h"
#include "stream/weld.h"
using namespace eq;
using namespace eq::stream;
static Allocator& heap() { return memory::heap(MemTag::Stream); }

// The file stays where it is until eq_vault_close. Nothing if it is no whole vault.
EQ_EXPORT Vault* eq_vault_open(const u8* file, u32 size) {
  Vault* v = new (heap().alloc(sizeof(Vault), 16)) Vault;
  if (v->open(file, size)) return v;
  heap().free(v, sizeof(Vault));
  return nullptr;
}
EQ_EXPORT void eq_vault_close(Vault* v) { heap().free(v, sizeof(Vault)); }
// By its name. Nothing if it is not in there.
EQ_EXPORT const VaultRow* eq_vault_find(const Vault* v, const char* name, u32 length) { return v->find(keyOf(name, length)); }
EQ_EXPORT u32 eq_vault_whole(const VaultRow* row) { return row->whole; }
// 0 if the block is damaged.
EQ_EXPORT u32 eq_vault_read(const Vault* v, const VaultRow* row, u8* to) { return v->read(*row, to); }

EQ_EXPORT VaultMaker* eq_vault_make(u32 effort) { return new (heap().alloc(sizeof(VaultMaker), 16)) VaultMaker(effort); }
EQ_EXPORT u32 eq_vault_add(VaultMaker* m, const char* name, u32 length, const u8* data, u32 size) {
  return m->add(keyOf(name, length), data, size, Form::Numbers);
}
// Where the file lies, and its size in `size`. It is there until the maker goes.
EQ_EXPORT const u8* eq_vault_finish(VaultMaker* m, u32* size) {
  usize n = 0;
  const u8* file = m->finish(n);
  *size = u32(n);
  return file;
}
EQ_EXPORT void eq_vault_drop(VaultMaker* m) {
  m->~VaultMaker();
  heap().free(m, sizeof(VaultMaker));
}

// What a thing is called is what is in it: the key of many pieces, one after the other.
EQ_EXPORT Keyer* eq_keyer() { return new (heap().alloc(sizeof(Keyer), 16)) Keyer; }
EQ_EXPORT void eq_keyer_add(Keyer* k, const u8* data, u32 size) { k->add(data, size); }
// Gives the 16 bytes of the key and goes.
EQ_EXPORT void eq_keyer_end(Keyer* k, Key* to) {
  *to = k->key();
  heap().free(k, sizeof(Keyer));
}

// Corners that say the same become one, see weld.h.
EQ_EXPORT u32 eq_weld_cells(u32 count) { return weldCells(count); }
EQ_EXPORT u32 eq_weld(Lane* lanes, u32 many, u32 count, u32* corners, u32* room) { return weld({lanes, many}, count, corners, room); }

// One block by itself, without a pack around it: the pictures of the packaged game (web/view/blocks.ts).
EQ_EXPORT u32 eq_lz_room(u32 size) { return u32(lzRoom(size)); }
EQ_EXPORT u32 eq_lz(const u8* from, u32 size, u8* to, u32 effort) { return u32(lz(from, size, to, effort)); }
// 0 if the block is damaged.
EQ_EXPORT u32 eq_unlz(const u8* from, u32 size, u8* to, u32 whole) { return unlz(from, size, to, whole); }
