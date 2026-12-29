// PICTURES AS THE GRAPHICS CARD KEEPS THEM. A picture that a page has drawn or unpacked takes four bytes a point on the
// card, and every time it is looked at four bytes have to be fetched. In blocks of BC7 it takes one, on every card since
// 2009. The picture stays as wide and as high as it was. What a block cannot hold is measured while it is made,
// so whoever asks can say how much may go astray and keep the plain picture otherwise (web/view/squeeze.ts).
//
// The format is that of the Khronos Data Format Specification 1.3, chapter 20. Of its eight ways to write a block
// five are used: 6 for one run of colours, 1 and 3 for two that lie side by side, 5 where the cover goes its own way,
// 7 for two runs with cover. The other three only win where three colours meet in sixteen points.
#pragma once
#include "core/base.h"
namespace eq::stream {
struct Loss {
  f64 colour = 0, cover = 0;  // sums of the squares of what is off, in steps of 1/255. Colour counts as far as it covers
  u64 points = 0;
  u32 blocks = 0, rough = 0;  // how many blocks are off by more than 8 steps on average
};
constexpr u32 blocksBytes(u32 wide, u32 high) { return ((wide + 3) / 4) * ((high + 3) / 4) * 16; }
// rgba: wide * high * 4 bytes, row by row. out: blocksBytes. A picture may be handed over in bands of whole blocks.
// `holes`: where the fourth number is nothing the other three may be anything, as in a painted canvas.
// `care` looks further and takes several times as long, for small levels: a letter of a board is a point wide there.
void squeeze(const u8* rgba, u32 wide, u32 high, u8* out, Loss& loss, bool care = false, bool holes = false);
// The next smaller level, as Direct3D makes it. `light`: the numbers are colours for the eye, and light is what is added up.
// `holes`: a point adds as much colour as it covers. Without it the black of a hole darkens the edge beside it.
void halve(const u8* rgba, u32 wide, u32 high, bool light, u8* out, bool holes = false);
// Upside down, where it stands.
void turnOver(u8* rgba, u32 wide, u32 high);
// One block back into 16 points. Only for blocks of the ways above. False for others.
bool unsqueeze(const u8 block[16], u8 rgba[64]);
}  // namespace eq::stream
