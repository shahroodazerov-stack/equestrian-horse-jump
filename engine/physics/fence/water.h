// Water that lies in a field: a liverpool, a ditch, an open water, a lake to gallop through. What goes in is carried by
// what it pushes aside, held back by its own speed, and throws up water. No waves here: this says where, how much
// and how fast, and who draws or plays it does the rest.
#pragma once
#include "physics/dynamics/world.h"
namespace eq::phys{
struct Pool{Box3 box;f32 weight=1000;};      // its surface is the top of the box, its floor belongs to the ground. kg for each m3
struct Splash{V3 p,v;f32 litres;i32 body;};  // where it broke the surface, how fast it came, what it pushed aside in this tick
// How much of a shape is under a flat surface, and where the middle of that part is. Exact for balls and boxes that lie
// flat, within a few percent for everything else.
struct Under{f32 litres,area;V3 middle;};    // area: seen from above, m2
Under under(const Shape&s,const Pose&at,f32 level);
// Before a step: gives the forces. Returns how many splashes it wrote. `had`: for each body the litres that it pushed aside in the last step, all 0 at the start. Belongs into the snapshot.
i32 soak(World&w,const Pool*pool,i32 pools,f32 dt,f32*had,Splash*out,i32 room);
// For a leg that is not a body of the world: newtons against it.
V3 wade(const Pool&p,V3 a,V3 b,f32 round,V3 va,V3 vb,V3*at);
}
