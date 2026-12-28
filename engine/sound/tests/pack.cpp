#include "core/hash.h"
#include "core/memory.h"
#include "core/random.h"
#include "core/scalar.h"
#include "core/test.h"
#include "sound/sound.h"
namespace eq::sound {
// A tone, a hiss, a knock, silence and a full-scale square, one after the other.
static f32 sampleAt(u32 i, Random& r) {
  const f32 t = f32(i);
  switch (i / 3000 % 5) {
    case 0: return .4f * sin(t * .05f) + .1f * sin(t * .31f);
    case 1: return .05f * (r.unit() - .5f);
    case 2: return (r.unit() - .5f) * exp(-f32(i % 3000) * .004f);
    case 3: return 0;
    default: return i / 40 % 2 ? 32767 / 32768.f : -1.f;
  }
}
EQ_TEST(sound_comes_back_bit_for_bit) {
  ScratchScope s;
  Random r(11);
  constexpr u32 count = 15000 * 2 + 77;
  Span<f32> pcm = s.make<f32>(count), back = s.make<f32>(count);
  for (u32 i = 0; i < count; i++) pcm[i] = floor(sampleAt(i, r) * 32768 + .5f) / 32768;
  Span<u8> packed = s.make<u8>((count / kBlock + 1) * kMostOfBlock);
  // In pieces, as script does it, and read in other pieces.
  Past to{}, from{};
  usize bytes = 0, read = 0;
  for (u32 at = 0; at < count; at += 8 * kBlock) bytes += pack({&pcm[at], min(8 * kBlock, count - at)}, 32768, 0, to, {&packed[bytes], packed.count - bytes});
  for (u32 at = 0; at < count; at += 3 * kBlock) read += unpack({&packed[read], bytes - read}, 1 / 32768.f, from, {&back[at], min(3 * kBlock, count - at)});
  EXPECT(read == bytes);
  EXPECT(bytes < 2 * count * 7 / 10);
  for (u32 i = 0; i < count; i++) EXPECT(pcm[i] == back[i]);
  SAME_BITS("sound.pack", hash64(packed.data, bytes));
}
EQ_TEST(sound_with_a_loss_stays_as_quiet_as_asked) {
  ScratchScope s;
  Random r(5);
  constexpr u32 count = 60 * kBlock;
  Span<f32> pcm = s.make<f32>(count), back = s.make<f32>(count);
  for (u32 i = 0; i < count; i++) pcm[i] = .2f * (r.unit() - .5f) * (1 + .9f * sin(f32(i) * .0007f)) + .2f * sin(f32(i) * .02f);
  Span<u8> packed = s.make<u8>(60 * kMostOfBlock);
  usize before = ~usize(0);
  for (const f32 quiet : {60.f, 50.f, 40.f}) {
    Past to{}, from{};
    const usize bytes = pack(pcm, 32768, quiet, to, packed);
    EXPECT(bytes < before);
    before = bytes;
    EXPECT(unpack({packed.data, bytes}, 1 / 32768.f, from, back) == bytes);
    for (u32 b = 0; b < count; b += kBlock) {
      f64 sound = 0, noise = 0;
      for (u32 i = b; i < b + kBlock; i++) sound += f64(pcm[i]) * pcm[i], noise += (f64(pcm[i]) - f64(back[i])) * (f64(pcm[i]) - f64(back[i]));
      EXPECT(noise * f64(exp(quiet * .2302585f)) < sound * 1.35);
    }
  }
}
}  // namespace eq::sound
