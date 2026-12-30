// EACH PART OF A HEAVY MESH AS FINE AS THE PICTURE NEEDS IT. A stand of two hundred thousand triangles runs
// round the whole ring: one end is ten metres from the lens, the other a hundred. So it is not the mesh
// that has a level of detail but every piece of it, a hundred triangles each.
//
// Pieces that lie beside each other are taken together, about eight of them, made half as fine while their
// common border stays as it is, and cut into new pieces. That is repeated until nothing is left to take
// away. Whether a piece is drawn is asked of each one by itself: when its own error is too small to be
// seen and that of what was made from it is not. Errors and the balls they are measured from only grow on
// the way up, so everything that was made together gives the same answer, and no crack can open
// (Cignoni and others, "Batched multi triangulation", 2005; Karis and others, "A deep dive into Nanite
// virtualized geometry", SIGGRAPH 2021). All levels use the corners that the card has already. Only
// indices are added, about as many again.
#pragma once
#include "render/simplify.h"

namespace eq::render {
struct Ball { Vec3 at; f32 radius = 0; };

// Four pieces side by side, so that four are asked at once.
struct alignas(16) Four {
  f32 x[4], y[4], z[4], r[4];                      // the ball round the piece itself, for what is seen
  f32 ownX[4], ownY[4], ownZ[4], ownR[4], own[4];  // from where its own error is measured, and the error in metres
  f32 upX[4], upY[4], upZ[4], upR[4], up[4];       // the same of what was made from it. Without an end: nothing was
  f32 wayX[4], wayY[4], wayZ[4], cone[4];          // seen from behind when the way to it leans further than this. 1: never
  u32 first[4], count[4];                          // its indices
};
static_assert(sizeof(Four) == 320);

struct PieceOptions {
  u32 triangles = 128;     // at most in a piece
  u32 together = 8;        // pieces that are made simpler as one
  bool prune = true;       // loose parts may vanish once they are smaller than the error. Leaves and hair must not
  f32 most = 1e9f;         // metres. No level gets an error beyond it
};
struct PieceReport { u32 pieces = 0, levels = 0, triangles = 0, coarsest = 0; f32 worst = 0; };

// While a place is loaded, on a thread of its own. `indices` gets every level, the finest first.
PieceReport makePieces(const MeshView& mesh, const std::vector<u32>& indices, const PieceOptions& options, std::vector<Four>& pieces, std::vector<u32>& all);

struct Look {
  Vec3 eye;                 // in the space of the mesh
  Vec4 planes[6];           // the same. They look inwards, and their length is that of a metre of the mesh
  u32 planeCount = 6;
  f32 fine = 0;             // how large the error of a piece may be, for each metre of its distance. For a lens without a vanishing point: at any distance
  f32 near = .1f;
  bool parallel = false;    // the light of the sun
  bool backs = false;       // surfaces are seen from both sides
};
struct Cut { u32 ranges = 0, triangles = 0, seen = 0; };
// Which pieces are drawn: `starts` in bytes and `counts` in indices, as WEBGL_multi_draw wants them, with
// neighbours joined. There is room for one range for each piece.
Cut choose(Span<const Four> pieces, const Look& look, u32 bytesPerIndex, i32* starts, i32* counts);

class HiZBuffer;

// One mesh entry in a Wave-2 parallel Pieces LOD batch (48 bytes = 12 words in WASM memory).
struct PieceBatchJob {
  const Four* pieces = nullptr;
  u32 fours = 0;
  const Mat4* world = nullptr; // nullptr when mesh is already in world space
  u32 backs = 0;
  f32 margin = 0;
  u32 bytes = 4;               // 2 (Uint16) or 4 (Uint32)
  i32* starts = nullptr;
  i32* counts = nullptr;
  u32 flags = 0;               // bit 0: allow conservative Hi-Z occlusion per piece cluster
  Cut result;                  // out: ranges, triangles, seen
};

// Runs Pieces cluster LOD + frustum + cone (+ optional conservative Hi-Z) selection across
// `jobs` concurrently via jobs::parallelFor for one camera view/projection.
void chooseBatch(Span<PieceBatchJob> jobs, const Mat4& view, const Mat4& projection, f32 height, f32 pixels, const HiZBuffer* hiz = nullptr);
} // namespace eq::render
