// FEWER TRIANGLES FOR THE SAME SHAPE, on the same corners. A corner is only ever moved onto a neighbour, so
// every result is another list of indices for the buffers that the card has already.
//
// The cost of a move is the distance from the planes of the triangles that have gone into a corner
// (Garland and Heckbert, 1997), and with it how far normals, colours and texture have gone from where they
// were (Hoppe, 1999). All of it is counted in metres, so one can ask how many points of the picture it is:
//   texture   by how far the picture slides over the surface
//   normal, others   a change of one, as seen over a tenth of the piece
// Open edges, seams of the texture and hard edges only move along themselves.
#pragma once
#include "render/base.h"
#include <vector>

namespace eq::render {
struct MeshView {
  const f32* positions = nullptr; const f32* normals = nullptr; const f32* uvs = nullptr; // 3, 3 and 2 numbers each
  // Whatever else a corner carries, colours above all: `extras` numbers each, and what a change of one of them weighs.
  static constexpr u32 mostExtras = 15;
  const f32* more = nullptr; const f32* weight = nullptr; u32 extras = 0;
  u32 vertices = 0;
  Vec3 at(u32 i) const { return {positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]}; }
};
// The first corner at the same place, for each corner. Seams share a place and nothing else.
void weld(const MeshView& mesh, std::vector<u32>& pointOf);
// The first corner that is the same in everything. A mesh whose triangles share no corners becomes one that does,
// and the card works each of them out once.
void same(const MeshView& mesh, std::vector<u32>& of);

class Simplifier {
public:
  Simplifier(const MeshView& mesh, const std::vector<u32>& pointOf);
  // Works on a piece of the mesh. `locked` says for each point (by the number from `weld`) whether it has to stay.
  // Stops at `target` triangles, or when nothing can go for less than `most` metres. Answers with the greatest error in metres.
  f32 run(std::vector<u32>& indices, u32 target, f32 most, const std::vector<u8>& locked);
  // Loose parts that are smaller than the error allowed go as a whole: false keeps every leaf.
  bool prune = true;

private:
  static constexpr u32 most_ = 5 + MeshView::mostExtras; // numbers of a corner besides its place
  struct Quadric { f64 a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, x = 0, y = 0, z = 0, k = 0, w = 0; void add(const Quadric& q); };
  struct Slope { f64 x = 0, y = 0, z = 0, k = 0; };
  struct Move { u32 from, to; f32 error; };
  void gather(const std::vector<u32>& indices);
  void link();
  void measure();
  void sort();
  bool may(u32 u, u32 v, u32 (&wedges)[2][2], u32& count) const;
  f64 costOf(u32 u, u32 v, const u32 (&wedges)[2][2], u32 count) const;
  bool flips(u32 u, u32 v) const;
  f32 dropLoose(u32 target, f32 most);

  const MeshView mesh_;
  const std::vector<u32>& pointOf_;
  std::vector<u32> localWedge_, localPoint_;       // of the whole mesh, ~0 when not in the piece
  // The piece: corners that differ in anything are wedges, places are points.
  std::vector<u32> wedgeGlobal_, wedgePoint_, pointGlobal_, tris_;
  std::vector<Vec3> place_;
  std::vector<f32> values_;                        // most_ for each wedge, already in metres
  std::vector<u8> held_, kind_;
  std::vector<u32> first_, around_;                // triangles round each point
  std::vector<u32> rim_;                           // two for each point: the neighbours along its open edge or seam
  std::vector<Quadric> planes_, wedgePlanes_;
  std::vector<Slope> slopes_;                      // most_ for each wedge
  std::vector<Move> moves_;
  std::vector<u8> touched_;
  std::vector<u32> goes_;
  u32 used_ = 0;                                   // of the values
};
} // namespace eq::render
