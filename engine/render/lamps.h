// MANY LAMPS AT ONCE. A hall is lit by a hundred fittings on its trusses and a night class by eighty
// lamps on four masts. A picture cannot ask each of them at each of its points.
//
// The answer here belongs to the place and not to the lens: a grid of cells over the ring. In each
// cell stand the few lamps that matter there, and those are worked out exactly, with their gloss. All
// the others together are one soft light that is kept at the corners of a coarser grid, as a mean and
// a direction. Which lamp is which changes from metre to metre, and a lamp that leaves the first group
// has faded into the second before it goes, so no edge of a cell can ever be seen:
//
//   the share worked out exactly   w(p) = smoothstep(T(p), 2 T(p), I(p))
//   the share in the soft light    1 - w(p)
//
// I(p) is what the lamp sends to p. T(p) is a threshold that is a smooth function of the place, kept at
// the same corners, and raised by the builder until no cell holds more than `perCell` lamps.
//
// Because the grid stands in the world, every camera reads the same one (lens, water mirror, big screen,
// the pictures that light the horse), and a place whose lamps hang still costs nothing in a picture.
// The whole is one block of numbers, no texture: the coat of the horse has none to spare.
#pragma once
#include "render/base.h"
#include "render/rays.h"

namespace eq::render {

struct Lamp {
  Vec3 at;                  // metres
  Vec3 to{0, -1, 0};        // where it looks, of length one
  Vec3 light{1, 1, 1};      // candela in the middle of the beam, as the picture counts them
  f32 inner = 1, outer = -1;// cosines of the half angles where the beam begins to fall and where it ends
  f32 spill = 0;            // share of the middle that still leaves the lamp outside of its beam, 0 to under 1
  f32 range = 60;           // metres. At that distance it has faded to nothing
  f32 size = .2f;           // half the width of its glass in metres. Nearer than that it grows no brighter
  Vec3 tube{0, 0, 0};       // from its middle to its end, for a row or a tube of light
  bool soft = false;        // never worked out by itself: small lamps far away, reflectors, screens
};

// What arrives at p from a lamp, before the surface turns away from it, and the way back to the lamp.
// The shader says the same, web/engine/render/lamp-shader.ts.
struct Arrival { Vec3 light; Vec3 way; };
Arrival arrives(const Lamp& l, Vec3 p);

// How the block is divided. All counts are constants of the shader.
struct LampLayout {
  u32 lamps, perCell;       // those that may be worked out by themselves, and how many in one cell (a multiple of 4)
  u32 movers;               // of the lamps, the last ones, which may move in every picture
  u32 cells[3], corners[3];
  u32 headAt = 0, lampAt, cornerAt, cellAt, rows; // rows of four numbers
  constexpr u32 cellCount() const { return cells[0] * cells[1] * cells[2]; }
  constexpr u32 cornerCount() const { return corners[0] * corners[1] * corners[2]; }
  constexpr u32 bytes() const { return rows * 16; }
};
constexpr LampLayout lampLayout(u32 lamps, u32 perCell, u32 movers, u32 cx, u32 cy, u32 cz, u32 px, u32 py, u32 pz) {
  LampLayout l{lamps, perCell, movers, {cx, cy, cz}, {px, py, pz}, 0, 0, 0, 0, 0};
  l.lampAt = 4;
  l.cornerAt = l.lampAt + 4 * lamps;
  l.cellAt = l.cornerAt + 3 * px * py * pz;
  l.rows = l.cellAt + (cx * cy * cz * perCell + 15) / 16;
  return l;
}
// 64 KB, which every desktop card gives, and 16 KB, the least that WebGL 2 promises.
inline constexpr LampLayout wideLayout = lampLayout(128, 8, 4, 16, 6, 24, 12, 4, 16);
inline constexpr LampLayout smallLayout = lampLayout(32, 8, 4, 10, 4, 12, 7, 3, 10);
static_assert(wideLayout.bytes() <= 65536 && smallLayout.bytes() <= 16384);

struct LampReport {
  u32 lamps = 0, alone = 0, soft = 0;   // given, worked out by themselves somewhere, only ever in the soft light
  u32 most = 0;                         // in the fullest cell
  f32 mean = 0;                         // lamps in a cell
  u32 rounds = 0;                       // of raising the threshold
  f32 open = 1;                         // share of the light that nothing stands in the way of
};

class LampField {
public:
  // `store` has to hold layout.bytes(). `box` is the part of the place where the choice is made by cells;
  // outside of it the nearest cell answers.
  LampField(const LampLayout& layout, void* store) : l_(layout), rows_(static_cast<f32*>(store)) {}
  // Sorts the lamps of a place. Work for the time when it is built, not for a picture.
  //
  // With `things` it also knows what stands in the way. The soft light is seen from each corner past them. A lamp
  // that a corner does not see for the most part goes over into the soft light round there, by way of the
  // same threshold, so a balcony shades what lies under it without an edge and the shader has nothing more to ask.
  LampReport build(Span<const Lamp> lamps, Aabb box, void* scratch, usize scratchBytes, const Rays* things = nullptr);
  static usize scratchFor(const LampLayout& layout, u32 lamps);
  // A follow spot or the light of a camera: `slot` of layout.movers. Cheap enough for every picture. Nothing sorts them, all are asked everywhere.
  void move(u32 slot, const Lamp* lamp);
  // All of it brighter or darker, for house lights that go down.
  void dim(f32 share);
  // The same answer as the shader gives, for tests and for light that is measured on the processor.
  struct Lit { Vec3 alone, soft; };
  Lit irradiance(Vec3 p, Vec3 n) const;
  u32 cellAt(Vec3 p) const;
  Span<const u8> lampsIn(u32 cell) const;
  f32 limitAt(Vec3 p) const;
  const LampLayout& layout() const { return l_; }
  const f32* data() const { return rows_; }

private:
  f32* row(u32 i) const { return rows_ + 4 * i; }
  void write(u32 index, const Lamp& lamp);
  LampLayout l_;
  f32* rows_;
};
} // namespace eq::render
