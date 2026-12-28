// A recorded or drawn movement, packed. Most joints of most movements hardly do anything, and a hand may be a millimetre off
// where nobody sees half of one, so each track is kept with just the bits that the whole figure needs to stay within a
// tolerance that is given in metres on the skin. The way there is known from N. Frechette's Animation Compression Library:
// a track that rests is one value, a track that moves has a range and a number of bits.
//
// A clip is one piece of memory without addresses in it. It can be written into a file and used from where it was loaded.
#pragma once
#include "anim/skeleton.h"

namespace eq::anim {
// A moment that means something: a hoof comes down, the hands let go. Kept in seconds from the start.
struct Mark {
  u32 name;
  f32 at;
};
struct Clip {
  static constexpr u32 kMagic = 0x504c4351; // "QCLP"
  u32 magic, bytes;                         // of all of it
  u32 frames, joints;
  f32 seconds; // a loop comes back to its first frame at the end of them
  u32 loops, marks;
  u32 frameBits;    // of everything that moves in one frame
  u32 tracks, bits; // where they lie, counted from the start of the clip
  u32 marked;
  f32 off;          // the greatest distance from the original anywhere on the figure, in metres
  Transform travel; // how far one loop goes. The root of the clip runs on the spot
};
struct ClipFrom {
  Span<const Transform> joints; // frame by frame, each joint as seen from its parent
  f32 rate = 30;                // frames a second
  bool loops = false;           // then the last frame is the first one again
  Span<const Mark> marks;
  Transform travel;
};
// How exact. reach: how far from a joint its skin lies. There the error is measured, because a turn that is off moves
// what is far from the joint and not the joint.
struct Exact {
  f32 metres = .0005f;
  f32 reach = .05f;
};
// Null when the numbers do not fit the skeleton.
Clip* pack(Allocator& to, const Skeleton& s, const ClipFrom& from, Exact exact = {});
inline void unpack(Allocator& from, Clip* c) { from.free(c, c->bytes); }
// Whether these bytes are a clip for that skeleton. For whatever comes from a file.
bool isClip(Span<const u8> bytes, const Skeleton& s);

// The pose at this moment. Beyond its end a clip stands still, or begins again if it loops.
void sample(const Clip& c, f32 seconds, Pose to);
// Which marks lie after `from` and up to `to`, where to may lie beyond the end of a loop. Gives how many there are of the first `most`.
int marksBetween(const Clip& c, f32 from, f32 to, Span<Mark> found);
} // namespace eq::anim
