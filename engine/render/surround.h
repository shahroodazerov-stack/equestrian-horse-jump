// WHAT LIGHT COMES TO A PLACE FROM THE SIDES AND FROM ABOVE. A picture of all directions was taken in the
// middle of the ring. Its walls stand where the ring ends, so whoever stands near one gets more of it, and
// the sky behind it is far away. Out come nine harmonics as three.js counts them.
#pragma once
#include "render/base.h"

namespace eq::render {
struct Surround {
  static constexpr u32 wide = 48, tall = 24, rays = wide * tall / 2; // the rays go up only
  // Red, green, blue and how much is covered, by direction: the room, and the sky without it.
  alignas(16) f32 room[wide * tall][4], sky[wide * tall][4];
};
// `eye` is where the picture was taken, `half` half the size of the room and its height.
void lightAt(const Surround& s, Vec3 eye, Vec3 half, Vec3 at, Vec3 (&out)[9]);
} // namespace eq::render
