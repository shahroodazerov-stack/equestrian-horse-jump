// FINISHED WORK, FOUND BY WHAT IT WAS MADE FROM. A vault is one file that answers "has this been
// done before?": the key is that of everything the work depends on, the answer is its result.
// First guest: the shaders. Windows gives the text of each to a compiler that takes up to half a
// minute for one, on the player's machine. The answer never depends on that machine, so it is worked
// out once on ours, and the player's program looks it up (windows/compiler.cpp).
//
// The file is laid out so that it is used as it lies on the disk, mapped into memory: opening costs
// nothing, a question reads one line of the table and one block, and what nobody asks for is never
// read. A damaged block is an answer that is not there; the work is then done again.
//
//   head    64 bytes: see Head
//   blocks  one after the other, each packed with lz() or as it is
//   table   one Row for each, in the order of their keys
#pragma once
#include "stream/key.h"
namespace eq::stream {
struct VaultHead {
  static constexpr u32 sign = 0x4c565145, now = 1;  // "EQVL"
  u32 magic, version, count, rows;
  u64 table, size;  // where the table starts, and how long the whole file is
  Key seal;         // of the table: a file that was cut off or half written is not opened
  u64 reserved[2];
};
struct VaultRow {
  Key key;
  u64 at;               // from the start of the file
  u32 packed, whole;    // equal: the block lies there as it is
  u32 check;            // the first bits of the key of the unpacked block
  u32 stride;           // above 1: the block was laid out in planes before it was packed, see lay()
};
static_assert(sizeof(VaultHead) == 64 && sizeof(VaultRow) == 40);
// Numbers of four bytes hardly ever repeat as a whole, but their first bytes do, and their last ones are all
// noise. Laid out in planes, first all first bytes, then all second ones, they become a quarter to a third smaller.
enum class Form : u32 { Bytes = 1, Numbers = 4 };
void lay(const u8* from, usize size, u32 stride, u8* to);    // into planes
void unlay(const u8* from, usize size, u32 stride, u8* to);  // and back
class Vault {
 public:
  // `data` stays where it is as long as the vault is asked. False if it is no whole vault.
  bool open(const void* data, usize size);
  // Nothing if nobody has done it yet.
  const VaultRow* find(const Key&) const;
  // Into `to`, which has row.whole bytes. False if the block is damaged.
  bool read(const VaultRow&, void* to) const;
  u32 count() const { return rows; }
  const VaultRow& row(u32 i) const { return table[i]; }

 private:
  const u8* base = nullptr;
  const VaultRow* table = nullptr;
  usize length = 0;
  u32 rows = 0;
};
// Puts a vault together. For our own tools, not for the game.
class VaultMaker {
 public:
  // How hard to look for repetitions, see lz(). 2 for what the player's own machine puts away.
  explicit VaultMaker(u32 effort = 96) : effort(effort) {}
  VaultMaker(const VaultMaker&) = delete;
  VaultMaker& operator=(const VaultMaker&) = delete;
  ~VaultMaker();
  // The bytes are copied. The first answer to a key stays. False if there is no memory.
  bool add(const Key&, const void* data, usize size, Form form = Form::Bytes);
  u32 count() const { return rows; }
  // The finished file; it belongs to the maker until the next call. The same content gives the same
  // file, in whatever order it was added. Nothing if there is no memory.
  const u8* finish(usize& size);

 private:
  struct Item {
    Key key;
    u8* data;
    u32 size;
    Form form;
  };
  u32 effort;
  Item* items = nullptr;
  u32 rows = 0, room = 0;
  u8* made = nullptr;
};
}  // namespace eq::stream
