// web/sound/pack.ts is the other side of this.
#include "sound/sound.h"
using namespace eq;

EQ_EXPORT u32 eq_sound_pack(const f32* pcm, u32 count, f32 steps, f32 quiet, sound::Past* past, u8* to, u32 room) {
  return u32(sound::pack({pcm, count}, steps, quiet, *past, {to, room}));
}
EQ_EXPORT u32 eq_sound_unpack(const u8* from, u32 bytes, f32 scale, sound::Past* past, f32* pcm, u32 count) {
  return u32(sound::unpack({from, bytes}, scale, *past, {pcm, count}));
}
