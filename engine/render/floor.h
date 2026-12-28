// THE FLOOR OF A SAND RING. It is flat, and yet it is a net of forty-centimetre squares, because hooves press holes
// into it: under the horse, squares are taken out and pressed sand is laid in their place. Drawn as a net it was
// sixty thousand triangles, most of them a few points wide at the far end, and a card works out every point along the
// edge of a triangle twice, in the dearest shader of the picture.
//
// Here squares are taken together, two by two up to sixteen by sixteen, wherever no hole is and the shade that lies on
// the corners runs straight enough. A large square is a fan round its middle, and its rim takes in every corner that a
// smaller neighbour uses. So no two edges lie beside each other with different corners, and no crack can open.
#pragma once
#include <vector>
#include "core/base.h"
#include "render/base.h"

namespace eq::render {
struct FloorShape {
  u32 across = 0, down = 0;   // squares. Corner (i, j) is number j * (across + 1) + i
  Vec3 first, right, ahead;   // where corner (0, 0) lies, and the way to the next one in each direction
};
struct FloorCut { u32 indices = 0, triangles = 0, squares = 0; bool fresh = false; };

class Floor {
 public:
  // `shade` is one number for each corner. A large square may be off by `wrong` in it.
  Floor(const FloorShape& shape, const f32* shade, f32 wrong);
  void hole(u32 square, bool open);
  // What of it lies before the lens. The planes look inwards. Nothing is worked out again as long as all that is seen
  // is in the list already, so `more` metres are taken along at the sides.
  FloorCut choose(Span<const Vec4> planes, f32 more);
  const std::vector<u32>& list() const { return out_; }
  u32 squares() const { return shape_.across * shape_.down; }
 private:
  static constexpr u32 kLevels = 5;  // 1, 2, 4, 8 and 16 squares
  bool seen(u32 i, u32 j, u32 size, Span<const Vec4> planes, f32 more) const;
  void take(u32 level, u32 i, u32 j);
  void fan(u32 i, u32 j, u32 size);
  u32 corner(u32 i, u32 j) const { return j * (shape_.across + 1) + i; }
  struct Leaf { u32 i, j, size; };
  struct Level { u32 across = 0, down = 0; std::vector<u8> even; std::vector<u16> holes; };
  FloorShape shape_;
  Level levels_[kLevels];
  std::vector<u8> open_, used_;     // for each square and each corner
  std::vector<u8> listed_;          // for each of the largest squares: is it in the list
  std::vector<Leaf> leaves_;
  std::vector<u32> out_;
  u32 squares_ = 0;
  bool stale_ = true;
};
} // namespace eq::render
