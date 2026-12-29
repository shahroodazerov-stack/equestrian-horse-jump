// What moves around the ring and is not the pair: the flags that people wave,
// the prints in the sand, the light that a place throws on whoever stands in
// it. Each of these is a function of its arguments alone. Nothing is kept
// between two pictures, so a ride can be shown from any moment on.
#pragma once
#include "core/base.h"

namespace eq::stage {
// A cloth of width by rows squares on a staff in somebody's hand. Every square
// has four corners of its own, for each has its own dye. The staff comes first,
// as two squares. All of it as script lays it out in web/engine/stage.ts.
struct Flag {
  f32 grip[3];
  f32 phase, sin, cos; // of the way the person looks
  f32 span, height;
  f32 amplitude;       // how hard it is waved now
  u32 width, rows, first; // the first corner in the arrays
};
static_assert(sizeof(Flag) == 48);
enum class BannerKind : u32 { Danish, Brazilian, Swedish };
// One that two people hold up between them.
struct Banner {
  f32 a[3], b[3], centre[2]; // both hands, and the middle of them over ground
  f32 depth, sin, cos, cheer;
  u32 width, rows, first;
  BannerKind kind;
};
static_assert(sizeof(Banner) == 64);
constexpr u32 kMostColumns = 63, kMostRows = 35;
// `still` from 0 to 1: a rider lies on the ground and nobody waves.
void wave(Span<const Flag> flags, Span<const Banner> banners, f64 seconds, f32 still, Span<f32> positions, Span<f32> normals);

// Cloths that hang around the ring and move in one breeze, all of one mesh with as many squares each: panels tied to a
// fence, what small parties lay over the front rail, and tall sheets that hang free from a rod.
enum class ClothKind : u32 { Tied, Rail, Hung };
struct Cloth {
  f32 at[3];
  f32 sin, cos;       // which way a tied panel looks. A rail: 1 or -1 for the side in sin, and where along it in at[0]
  f32 width, phase;
  f32 use, lot;       // what the wind, the sun and the crew have done to a tied panel, 0 to 1
  ClothKind kind;
};
static_assert(sizeof(Cloth) == 40);
constexpr u32 kMostClothColumns = 24, kMostClothRows = 32;
constexpr f32 kStripHeight = 1.46f;
// A hung sheet: at[0] along its rod and at[2] out, both in the frame of its side, at[1] the rod, and in use how far it reaches
// down. (columns + 1) * (rows + 1) corners for each, row by row.
void hang(Span<const Cloth> cloths, u32 columns, u32 rows, f64 seconds, Span<f32> positions, Span<f32> normals);

// Open water in a pool under a crosswind, with rings where a hoof has gone in. `rest` holds four runs of `count` numbers, count a
// multiple of four: x, z, the height at rest, and how freely the water moves there, 0 at the boards and 1 away from them.
struct Splash {
  f32 x, z;
  f32 age; // seconds since the hoof
};
constexpr u32 kMostSplashes = 16;
// Heights go into y of the positions, foam into the fourth part of the colours. True when there is foam anywhere.
bool ripple(Span<const f32> rest, Span<const Splash> hits, f64 seconds, u32 corners, Span<f32> positions, Span<f32> normals, Span<f32> colours);

// The sand that one hoof throws up, when it comes down or when it leaves. What each grain does follows from the seed, the
// age and nothing else.
struct Plume {
  u32 seed, count;
  f32 age;          // seconds
  f32 energy, pace, wet;
  f32 x, z;         // of the hoof
  f32 sin, cos;     // of its way
  u32 kick;         // it leaves
};
static_assert(sizeof(Plume) == 44);
// `grain`: the colour of the sand. A matrix and a colour for each grain in the air, as many as there is room for. Returns how many.
u32 spray(Span<const Plume> plumes, f32 damp, const f32 grain[3], Span<f32> matrices, Span<f32> colours);

// The print of one shoe, with how far it has pressed itself in by now.
struct Print {
  f32 x, v, sin, cos;
  f32 load, weight, travel;
  f32 scuff, turn;
  f32 fore; // 1 for a forefoot
};
static_assert(sizeof(Print) == 40);
constexpr u32 kMostSegments = 30;
// One tile of `segments` by `segments` squares. (left + i) * step - x0 is where
// a corner lies, counted over the whole ring, so that two tiles which share an
// edge have the same bits there.
struct Tile {
  f64 step, x0, v0;
  i32 left, top;
  u32 segments;
};
// Heights of (segments + 3)^2 points: the corners and one more all around them.
// The prints in the order in which they were made.
void press(const Tile& tile, Span<const Print> prints, Span<f32> heights);
struct Fade {
  f32 x, v, reach; // full height up to 1.18 m inside of the reach, nothing outside
  bool whole;      // the tile lies well inside of it
};
// Corners, normals and colours for the picture. `tint` is the ground without a print.
void cover(const Tile& tile, Span<const f32> heights, const Fade& fade, f32 stain, Span<const f32> tint, Span<f32> positions, Span<f32> normals, Span<f32> colours);

// The light at a point of the ring from a picture of all directions, as nine
// harmonics of red, green and blue. The walls stand where they are, `half` from
// the middle, and the sky is far away.
constexpr u32 kAround = 48, kUp = 24;
struct Room {
  f32 half[3], eye[3], at[3];
};
// rays: x y z and how much of the sphere, for the upper half. room and sky: 48 by 24, red green blue covered.
void lightAround(const Room& r, Span<const f32> rays, Span<const f32> room, Span<const f32> sky, Span<f32> harmonics);

// The wings of a fence that rock on their feet after a blow. They are part of
// larger shapes, one for each paint, so every corner says which wing it is of.
constexpr u8 kNoWing = 255;
constexpr u32 kWings = 4; // left and right of the front, then of the back
struct FenceShape {
  f32 width, spread, top; // between the wings, the way of the horse, and how high they are
};
static_assert(sizeof(FenceShape) == 12);
// Matrices are sixteen numbers, column by column. `to` leads from the shape to
// the middle of the fence. One bit for each wing that has a corner here.
u32 findWings(Span<const f32> positions, const f32 to[16], const FenceShape& fence, Span<u8> which);
// Every corner of a wing whose bit is in `moving` goes by the matrix of its
// wing, and the others are where they were built. Without `which` all corners
// are of wing 0. `out` may be `built`.
void turnWings(Span<const f32> built, Span<const u8> which, const f32 (*moves)[16], u32 moving, Span<f32> out);

// The grass around the camera. A pattern of roots repeats over the country, and
// script says which squares of it the camera sees, from near to far.
struct GrassSquare {
  f32 x, z;        // its corner
  f32 keep, own;   // the roots up to this share of it grow, and the lot of the square
  u32 from, count; // its roots in the pattern
  u32 trodden;     // the way of the horses goes through it
  f32 y;           // how high it lies
};
static_assert(sizeof(GrassSquare) == 32);
// What never changes about one square of a ring of grass. A table of kGrassAcross by kGrassAcross goes round and round over
// the country; script fills in what is asked for the first time.
struct GrassPatch {
  i32 a, b;      // which square of the country
  f32 y, way;    // how high it lies, and metres to the middle of the way
  f32 own;       // its lot
  u32 state;     // kGrassUnknown, kGrassDry, or kGrassWet: under water from corner to corner
};
static_assert(sizeof(GrassPatch) == 24);
constexpr u32 kGrassAcross = 64, kGrassUnknown = 0, kGrassDry = 1, kGrassWet = 2;
struct GrassLook {
  f64 sides[24];         // six planes of the lens, x y z and how far, a square's half width further out
  f64 x, z;              // the camera
  f64 size, reach, full; // of a square, of the ring, and up to where all of its roots grow
  f64 slack;             // so many metres the camera may move until the squares are chosen anew
  u32 stalks, sinks;     // stands beside the way only; sinks into the way from some twenty metres on
};
static_assert(sizeof(GrassLook) == 248);
// Which squares of one ring the lens sees, from near to far, so that what stands in front hides the rest before it costs
// anything. cells: where the roots of each of the eight by eight cells of the pattern begin, and how many there are.
// When some are met for the first time the answer is their number with a minus, and `missing` has a and b of each.
i32 findGrass(const GrassLook& look, Span<const GrassPatch> known, Span<const u32> cells, Span<GrassSquare> out, Span<i32> missing);
// Metres to the middle of the way, on a grid.
struct WayMap {
  const f32* metres;
  u32 nx, nz;
  f32 x0, z0, step;
};
constexpr f32 kTroddenWithin = 3, kTroddenBeyond = 22; // of the way, and of the camera
constexpr f32 kGrassBeside = 1.2f;                      // a tuft so far beside the picture still leans into it
// pattern: x and z in its square, its turn from 0 to 1, its lot; in the order of their turns.
// ends: how far from the camera each root is there at all. look: the same that found the squares. A root that is too far for
// its turn or stands beside the picture is left out, because each costs the graphics card some forty corners.
// out: x, z, turn, lot. Returns how many roots there are, at most what fits.
u32 growGrass(const GrassLook& look, Span<const GrassSquare> squares, Span<const f32> pattern, Span<const f32> ends, const WayMap& way, Span<f32> out);

// Rows of plants, seats and stones as balls, against what a camera or the sun
// sees (web/in-sight.ts). A ball reaches into the view by its least distance
// from a plane, and its shadow `reach` further for each metre of (2 r + 3).
struct RowView {
  f32 planes[24]; // six times x y z and how far
  f32 reach[6];
};
static_assert(sizeof(RowView) == 120);
constexpr u32 kRowMissing = ~0u;
// The first `front` rows are drawn. kRowMissing: one behind them is in sight now.
// Otherwise how many of all are in sight or no more than `room` outside.
u32 rowsInSight(Span<const f32> balls, u32 front, const RowView& view, f32 room);
// The balls of rows: each has a matrix of its own (sixteen numbers) inside of `world`, and all have
// the ball of one shape. `more` metres are added to each.
void ballsOfRows(Span<const f32> matrices, const f32 world[16], const f32 shape[4], f32 more, Span<f32> balls);
}  // namespace eq::stage
