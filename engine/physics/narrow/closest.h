// How far two solid things are from each other, and by how much they are in each other.
// First Gilbert, Johnson and Keerthi (1988): the nearest point of the difference of both shapes to the
// origin, found by walking over simplices. If the cores overlap, the expanding polytope of van den
// Bergen (2001) finds the shortest way out. Everything is worked out in the space of the first shape.
#pragma once
#include "physics/geometry/shape.h"
namespace eq::phys{
struct Closest{
 f32 gap;       // between the outsides, below 0 inside each other
 V3 a,b;        // where on the outside of each, in the space of a
 V3 n;          // from a to b, length one
 i32 rounds;    // how many steps the search took
 bool deep;     // the cores overlapped
};
// What the search ended on, so that the next step begins there. Zero is a fine beginning.
struct Hint{V3 way{0,0,0};};
Closest closest(const Shape&a,const Shape&b,const Pose&rel,Hint*hint=nullptr,f32 enough=huge);// rel: b as a sees it. Stops early if they are farther apart than `enough`

// Moves b along `way` (in the space of a) until it meets a. t from 0 to 1.
struct Struck{f32 t;V3 p,n;bool hit,began;};// p on a, n out of a. began: they overlapped before it moved
Struck cast(const Shape&a,const Shape&b,const Pose&rel,V3 way,f32 most_=1);
// A line of no thickness against a shape in its own space.
Struck ray(const Shape&s,V3 from,V3 way,f32 most_=1);
// Both turn and move. Sweep: where the middle of a body is over the step.
struct Sweep{Pose from,to;V3 local;// local: the middle of mass in the space of the shape's body
 Pose at(f32 t)const;};
struct Impact{f32 t;bool hit;};
Impact impact(const Shape&a,const Sweep&sa,const Shape&b,const Sweep&sb,f32 target,f32 slack,f32 most_=1);
}
