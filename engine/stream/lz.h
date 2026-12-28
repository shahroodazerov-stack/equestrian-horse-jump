// THE SMALLER FORM OF A FILE. Unpacking is what a player waits for and packing is what our own
// machine does once, so all the work is in packing: it looks for the cheapest way to write the
// whole block, and the reader only copies.
//
// A packed block is a row of steps. Each step: a byte with two lengths, then letters that are new,
// then how far back to copy from.
//
//   high four bits   how many new letters, 15: more follows, 255 at a time
//   low four bits    how many copied letters less four, 15: more follows
//   way back         two bytes, up to 32767. The top bit asks for a third byte: up to 8 MB
//
// The last step has only new letters and ends the block. The size of the whole is not in it: the
// pack that holds the block knows it, and says so to unlz.
#pragma once
#include "stream/bytes.h"
namespace eq::stream {
// What a block can become at most.
constexpr usize lzRoom(usize size) { return size + size / 255 + 16; }
// Writes into `to`, which has lzRoom(size) bytes, and returns how many it took. `effort` is how
// many earlier places are looked at for each letter. Same input, same bytes, on every machine.
// 0 if there was no memory to work in.
usize lz(const u8* from, usize size, u8* to, u32 effort = 96);
// Unpacks exactly `whole` bytes. False if the block is damaged. It never reads or writes past its ends,
// whatever is in the block.
bool unlz(const u8* from, usize size, u8* to, usize whole);
}  // namespace eq::stream
