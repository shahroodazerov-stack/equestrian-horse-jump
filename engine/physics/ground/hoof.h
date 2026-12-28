// One hoof in the ground. The leg says how hard it stands and which way it pushes. The ground answers how far the hoof
// goes in, whether it slides, and with what it really holds. Nothing here can blow up, however hard the soil: depth and
// slip are solved for the end of the step, not guessed from its beginning.
//
//   Hoof h;h.land(bed,soil,x,z,dx,dz,vx,vz);              // the first touch
//   Hoof::Out o=h.stand({load,px,pz,tip},dt);             // every tick that it stands
//   bed.press(h.leave(fast,tick,limb));                   // the hole that it leaves
//
// Whoever solves the whole horse at once can ask the soil itself instead: pressureOf, slopeOf and holds in soil.h.
#pragma once
#include "physics/ground/bed.h"
namespace eq::phys{
struct Hoof{
 struct In{
  f32 load;        // newtons down
  f32 px=0,pz=0;   // newtons along the ground, as the hoof pushes against it
  f32 tip=0;       // -1 all on the heels, 1 all on the toe
  f32 kg=8;        // of the leg that slides with it
  f32 grip=0;      // what studs add to the friction
 };
 struct Out{
  f32 sink;        // metres under the ground on which it landed, in the middle
  f32 pitch;       // how much deeper the toe is than the heels, metres
  f32 fx,fz;       // newtons with which the ground holds, against the push
  f32 speed;       // m/s that it slides
  f32 used;        // 0 to 1 and above: the push against the most that it can hold
 };
 Soil soil;f32 x,z,dx,dz,level;
 f32 toe=0,heel=0,toeMost=0,heelMost=0; // depths now and at the deepest
 f32 vx=0,vz=0,slip=0;                  // how it slides, and how far the soil is sheared
 f32 ahead=0,sx=0,sz=0,back=0;          // metres slid since it landed, forward the way, and scraped back at the push
 f32 x0,z0,most_=0,time=0;bool on=false;
 void land(const Bed*bed,const Soil&s,f32 x,f32 z,f32 dx,f32 dz,f32 vx,f32 vz);
 Out stand(const In&i,f32 dt);
 Print leave(f32 fast,i32 tick,i32 limb);  // fast: m/s of the horse over the ground
};
}
