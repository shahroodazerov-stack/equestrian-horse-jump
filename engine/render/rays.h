// IS THERE ANYTHING BETWEEN TWO POINTS? Asked a million times while a place is built: whether a balcony hides a
// lamp, how much of the sky a corner sees. The triangles of the place are sorted into a tree of boxes, four
// branches at a time, so that four boxes or four triangles are asked at once.
//
// The tree is split where the cost of the rays that will come is expected to be least (MacDonald and Booth,
// "Heuristics for ray tracing using space subdivision", 1990), measured in sixteen bins along each axis (Wald,
// "On fast construction of SAH-based bounding volume hierarchies", 2007). The triangles are met with the test of
// Möller and Trumbore (1997).
#pragma once
#include "render/base.h"
#include <vector>

namespace eq::render {
class Rays {
public:
  // `corners` are three numbers each and three corners for a triangle. Nothing of it is kept.
  void build(const f32* corners, u32 triangles);
  // Whether something lies between a and b. What is nearer to either end than `gap` metres does not count: a lamp hangs in its own housing.
  bool blocked(Vec3 a, Vec3 b, f32 gap = .02f) const { return blocked(a, b, gap, gap); }
  bool blocked(Vec3 a, Vec3 b, f32 gapA, f32 gapB) const;
  // Whether a point lies within something solid: in most directions the first thing it meets is seen from behind.
  bool inside(Vec3 p, f32 most = 30) const;
  // The first thing in that direction: how far, which triangle of those that were given, and whether it is seen from behind. No triangle: `none`.
  static constexpr u32 none = ~0u;
  struct Hit { f32 t; u32 triangle; bool behind; };
  Hit nearest(Vec3 from, Vec3 way, f32 most, f32 least = 1e-4f) const;
  // Metres to the first thing in that direction, or `most`.
  f32 reach(Vec3 from, Vec3 way, f32 most) const;
  Vec3 normal(u32 triangle) const { return normals_[triangle]; } // of length one, or nothing for a line
  u32 triangles() const { return count_; }
  u32 nodes() const { return u32(nodes_.size()); }

private:
  struct alignas(16) Node { f32 lx[4], ly[4], lz[4], hx[4], hy[4], hz[4]; u32 child[4]; u32 spare[4]; }; // child: a node, or a heap of triangles with the highest bit set, or `empty`
  struct alignas(16) Four { f32 ax[4], ay[4], az[4], ux[4], uy[4], uz[4], vx[4], vy[4], vz[4]; };
  static constexpr u32 leaf = 1u << 31, empty = ~0u;
  template <bool any> f32 cast(Vec3 from, Vec3 way, f32 least, f32 most, bool* behind = nullptr, u32* which = nullptr) const;
  std::vector<Node> nodes_;
  std::vector<Four> fours_;
  std::vector<u32> names_; // of the four triangles of each heap
  std::vector<Vec3> normals_;
  u32 count_ = 0;
};
} // namespace eq::render
