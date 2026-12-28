// Where two things touch: up to four places with one direction. Four are enough to carry a flat thing, and fewer
// than the clipping gives are kept so that the solver has little to do.
#pragma once
#include "physics/geometry/hollow.h"
#include "physics/narrow/closest.h"
namespace eq::phys{
struct Spot{
 V3 p;          // halfway between both outsides, in the space of a
 f32 gap;       // below 0 inside each other
};
struct Patch{V3 n;Spot at[4];i32 count;i32 part;};// n: from a to b, in the space of a. part: the triangle, 0 for a whole shape
// Both whole. margin: how far apart two places may be and still count, so that the solver sees them coming.
void touch(const Shape&a,const Shape&b,const Pose&rel,f32 margin,Patch&out,Hint*hint=nullptr);
// a hollow, b whole. Triangles that lie in one plane give one patch. Gives how many patches.
i32 touchHollow(const Shape&a,const Shape&b,const Pose&rel,f32 margin,Patch*out,i32 room);
}
