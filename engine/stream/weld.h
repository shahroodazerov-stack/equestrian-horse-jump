// ONE POINT INSTEAD OF THREE OR SIX. A shape that is built from loose triangles says every corner again for each triangle that
// touches it. Corners that agree in every bit of everything that is said of them become one, and a list says which triangle
// uses which. The card moves each of them once, and nothing about the picture changes: no two points are joined that differ
// anywhere, so an edge between two colours or two faces stays one.
#pragma once
#include "core/memory.h"
namespace eq::stream {
struct Lane {
  u8* bytes;
  u32 step;  // bytes for one point, a multiple of four
};
// Writes the number of its point for each of `count` corners, moves the points that are left together at the front of their
// lanes in the order in which they came, and says how many they are. `room` is for 2 * weldCells(count) numbers.
u32 weldCells(u32 count);
u32 weld(Span<Lane> lanes, u32 count, u32* corners, u32* room);
}  // namespace eq::stream
