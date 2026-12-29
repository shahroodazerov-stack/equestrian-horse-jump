// WHAT A PLACE WORKS OUT WHILE IT LOADS, ON EVERY CORE. How much sky somebody under a roof sees, where a stand throws its
// shadow on itself, how the light of the ring comes back from its walls, how the air lights up between
// its beams, what the feet of a fence hide from each other, and whether anything stands between a camera
// and the horse. Script did each of these after the other on the one core that also has to
// answer the player; the sums are those of script (web/people/crowd-light.ts, gallery-shade.ts,
// gallery-bounce.ts, riding-light.ts, airlight.ts, fence-depth.ts and view/flank.ts), which stay for a browser without the engine.
//
// Every answer is the same with one core and with sixteen: cells are only ever filled or raised to the larger value,
// and whatever is written belongs to one chunk.
#pragma once
#include "core/memory.h"
namespace eq::stream {
// A shape as script has it: three numbers to a point, three points to a triangle.
struct Shape {
  const f32* points;
  u32 count;
  const u32* corners;
  u32 many;  // corners, three for each triangle
};

// --- The sky over a head ---------------------------------------------------------
// Everything solid above four metres is entered in a grid of 1.6 metre cells round the middle of the ring.
class Sky {
 public:
  static constexpr i32 kWide = 170, kHigh = 20;
  static constexpr f64 kCell = 1.6;
  // `roofed` also keeps the highest thing above every spot, for the rain.
  Sky(Allocator& from, bool roofed);
  ~Sky();
  Sky(const Sky&) = delete;
  Sky& operator=(const Sky&) = delete;
  void add(const Shape& s, const f32 matrix[16]);
  // The share of the sky that is seen 1.2 metres above each place, by its light. `sided`: the low sky that a roof leaves
  // free towards the ring counts too.
  void count(const f32* places, u32 many, bool sided, f32* open) const;
  u32 solid() const;
  const f32* top() const { return top_; }  // kWide * kWide, or nothing

 private:
  Allocator& from_;
  u8* grid_;
  f32* top_ = nullptr;
};

// --- Sun and shade on a stand ----------------------------------------------------
// Points of several shapes that share their corners: a pool. A part is a list of triangles in one of them.
struct Corners {
  const f32 *points, *normals;
  f32* colours;
  u32 count;
  u32 pad;
};
struct Part {
  u32 pool;
  const u32* corners;
  u32 many;
};
// The view of the sun: `size` cells each way over 256 metres. u and v lie across its rays, n points to it.
struct Sunward {
  f64 u[3], v[3], n[3];
  u32 size;
  u32 night;
};
struct Shaded {
  u32 triangles, vertices, sheltered;
};
// Fills depth[size * size] with the nearest wall to the sun, and darkens the colours behind it.
Shaded shade(const Sunward& s, Span<const Corners> pools, Span<const Part> parts, u16* depth);
// 0 in the sun, 1 behind something.
f64 covered(const Sunward& s, const u16* depth, f64 x, f64 y, f64 z);

// --- What the walls give back -------------------------------------------------------
struct Bounce {
  Sunward sun;
  f64 to[3];       // to the sun, length 1
  f64 sky[3];      // colour of the light
  f64 ground[3];   // light that the floor sends up
  u32 row;         // cells of a metre each way
  u32 rays;        // from every wall
  u32 soft;
  u32 footing;     // whether `tiles` are there: the light on the floor for the rider, less 1
};
struct Bounced {
  u32 faces, occupied, vertices, probes;
};
constexpr u32 kRidingX = 47, kRidingY = 3, kRidingZ = 63, kRidingBytes = kRidingX * kRidingY * 6 * kRidingZ * 4;
// tiles: row * row. riding: kRidingBytes. Both only with `footing`.
Bounced bounce(const Bounce& b, const u16* depth, Span<const Corners> pools, Span<const Part> parts, const f32* tiles, u8* riding);

// --- The air between the beams ------------------------------------------------------
constexpr u32 kAirX = 160, kAirY = 36, kAirZ = 192, kAirBytes = kAirX * kAirY * kAirZ * 2;
struct Crown {
  f64 x, y, z, w, height, r, h, a;
};
void air(const Sunward& s, const u16* depth, const f64 sun[3], Span<const Crown> crowns, u8* out);

// --- The feet of a fence --------------------------------------------------------------
// Darkens the colours where posts, rails and boards stand close together. `feet` gets the lowest thing in every column near
// the ground, three numbers each, as many as `room` allows. Gives how many there are.
u32 fenceDepth(const Shape& s, const f32* normals, f32* colours, f32* feet, u32 room);

// --- The way of a camera beside the horse --------------------------------------------
// bits: for each quarter of a metre of the ring, which quarters of a metre above it are filled.
struct Passing {
  const u32* bits;
  const f64* line;   // for each metre x, z, yaw, lift, lead, round
  const f64* ways;   // for each way to go: away, up, lead
  u32 metres, ways_;
  f64 ahead, high, half, north, south, skin, room, clear;
  f64 beside[3];
};
// out[metre * ways + way]: how much of the pair is hidden. Ways besides the first are only asked for near something.
void passing(const Passing& p, f32* out);
}  // namespace eq::stream
