// A skin over its bones, worked out by the processor: for whatever needs the skin itself and not only its picture, such as
// cloth that lies on it, reins against a neck, or a hand on a coat.
#pragma once
#include "anim/frame.h"
#include "anim/quat4.h"

namespace eq::anim {
// As three.js has them: places in threes, slopes and weights in fours.
struct Skin {
  int count;
  const f32* place;
  const i8* slope; // may be null
  const u8* bones;
  const u8* weights; // 255 is all of it
};
// The mean of the matrices. Exact for the picture, since the graphics card does just this.
void skinned(const Skin& s, Span<const Frame> bones, int from, int to, f32* place, i8* slope);
// The mean of the movements, L. Kavan and others, "Skinning with dual quaternions", 2007. A forearm that turns keeps its
// thickness, where the mean of matrices pinches it like a sweet paper. Bones must not be stretched.
void skinnedRound(const Skin& s, Span<const Frame> bones, int from, int to, f32* place, i8* slope);
} // namespace eq::anim
