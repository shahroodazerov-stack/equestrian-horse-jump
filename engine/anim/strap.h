// A flat strap of leather as the graphics card draws it: two broad faces and two narrow edges with normals of their own,
// a little rounded towards the edges. An ellipse with smooth normals took the light like a hose. Ring by ring from one
// end to the other; the corners are those of web/horse/rein-strap.ts, whose shader keeps both widths at about a pixel.
#pragma once
#include "anim/keeper.h"
#include "anim/wide.h"

namespace eq::anim {
struct Strap {
  static constexpr int sides = 10;
  int rings = 0;
  f32 *position = nullptr, *normal = nullptr, *core = nullptr, *face = nullptr; // three numbers each
  f32* uv = nullptr;                                                            // metres along, metres across
  f32* trim = nullptr;                                                          // how far from the edge, sewn, one, grip
  f32 run = 0;
  Vec3 last;

  void init(Allocator& from, int rings);
  // One ring: its middle, the way of the strap, and where the broad face looks. They need not be square to each other.
  void lay(int i, Vec3 at, Vec3 along, Vec3 out, f32 width, f32 thick, f32 sewn, f32 grip);
};
} // namespace eq::anim
