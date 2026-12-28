// Finished work for script: web/engine/kept.ts is the other side of this.
#include "core/memory.h"
#include "stream/vault.h"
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

EQ_EXPORT VaultMaker* eq_vault_make() { return new (heap().alloc(sizeof(VaultMaker), 16)) VaultMaker; }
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
