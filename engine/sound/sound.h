// Recordings that wait for the moment they are played. A block of 512 samples says how each follows from the ones before it, and
// what is left over takes only as many bits as it needs. Without a loss every sample comes back bit for bit. With one, what is
// left over is rounded, and the noise of that stays so many decibels below the quietest stretch of the block.
#pragma once
#include "core/base.h"

namespace eq::sound {
constexpr u32 kBlock = 512;
constexpr usize kMostOfBlock = 2080; // bytes, whatever the samples are
struct Past { // the last samples, from one call to the next. Begin with noughts
  i32 back[4];
};
// pcm: whole blocks, only the last call of a recording may end inside one. steps: what 1.0 is in whole numbers, so that all
// samples fit into 16 bits. quiet: decibels, or 0 for no loss at all. Answers with the bytes written.
usize pack(Span<const f32> pcm, f32 steps, f32 quiet, Past& past, Span<u8> to);
// Answers with the bytes read. scale: 1 / steps.
usize unpack(Span<const u8> from, f32 scale, Past& past, Span<f32> pcm);
}  // namespace eq::sound
