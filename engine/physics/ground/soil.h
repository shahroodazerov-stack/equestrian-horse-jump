// What a hoof stands on: how far it goes in, how it holds, and how it lets go.
//
// Downwards: a loose layer that packs. The more it is packed the harder it gets, until it is as hard as what lies under
// it: p = k z / (1 - z/m). This is the curve of a confined heap (Kondner's hyperbola). Two numbers are enough, and they
// were set so that the drop test on real jumping arenas comes out: with a hoof of 24 kg 15.2 kN and 1.76 cm on dirt,
// 13.7 kN and 2.07 cm on sand with fibre (Rohlf and others, Animals 2023, 13, 2122, table of the surface tester).
// Upwards: a little of it springs back, the rest is a hole.
// Along: it holds with what sticks and what rubs (Mohr and Coulomb), and it has to be sheared a little before it does
// (Janosi and Hanamoto 1961).
#pragma once
#include "physics/base.h"
namespace eq::phys{
// The order is that of `surfaces` in content/going.ts, where a course is told what it is made of.
enum class Footing:u8{Turf,Sand,Fibre,Strand,Track,Gravel,Mud,Water};
constexpr i32 footings=8;
struct Soil{
 f32 k,m;       // pascals for each metre at the beginning, and metres after which nothing gives any more
 f32 thick;     // pascals for each m/s downwards: water that has to get out of the way
 f32 springs;   // 0 to 1, how much of its depth comes back
 f32 sticks,rubs; // pascals, and the tangent of the angle of friction
 f32 shear;     // metres of slip at which two thirds of that is reached
 f32 steep;     // how steep a cut edge stands
 f32 swells;    // how much of what is pushed away comes up beside the hoof instead of being packed
 f32 loose;     // how much of what a hoof tears off flies
 f32 closes;    // how much of a hole runs full again
};
// wet: 0 dry, .5 as damp as it is at its best, 1 soaked.
Soil soilOf(Footing f,f32 wet);
Soil mix(const Soil&a,const Soil&b,f32 t);
// The same ground after hooves have packed it. firm: 0 as it was laid, 1 as hard as a path.
Soil trodden(const Soil&s,f32 firm);

// Metres that a pressure has pressed it in at last, and the pressure of a depth.
EQ_INLINE f32 depthOf(const Soil&s,f32 p){return p<=0?0:p/(s.k+p/s.m);}
EQ_INLINE f32 pressureOf(const Soil&s,f32 z){const f32 r=least(z/s.m,.985f);return z<=0?0:s.k*z/(1-r);}
EQ_INLINE f32 slopeOf(const Soil&s,f32 z){const f32 r=1-least(z/s.m,.985f);return s.k/(r*r);}// pascals for each metre more
// How much of the most it can hold is there after a slip of j metres, and the slip for a share.
f32 heldAfter(const Soil&s,f32 j);
f32 slipFor(const Soil&s,f32 share);
EQ_INLINE f32 holds(const Soil&s,f32 p,f32 grip=0){return s.sticks+p*(s.rubs+grip);}// pascals along
}
