// The ground as a jointed horse needs it: for each end of a hoof a plane with a spring, a damper and a friction, new in
// every tick. Whoever solves his weight, his muscles and all his feet at once cannot be told what a hoof does. He
// has to be told what it stands on, and finds out himself.
//
// The spring is not the ground, it is the ground seen from where the hoof is now: at this depth it pushes as hard as the
// soil does (soil.h), and `stiff` says how that changes until the next tick. So a hoof goes in fast at first and
// slowly at the end, stands in its hole and comes out of it with hardly any push.
//
//   Sole toe,heel;                                           // two for each hoof, kept from tick to tick
//   Tread t=toe.ask(soil,&bed,{x,y,z},laid,up,load);         // once a tick, also in the air
//   bed.press(holeOf(toe,heel,soil,...));                    // when the hoof has left
//
// stiff and damp are always above nought, also in the air, and change by no more than a fifth from tick to tick.
#pragma once
#include "physics/ground/hoof.h"
namespace eq::phys{
struct Tread{
 f32 height;      // where the spring begins, straight under or over the end that asked
 V3 normal;
 f32 grip;        // friction
 f32 stiff,damp;  // newtons for a metre and for a m/s, for this end alone
};
struct Sole{
 f32 level=0;     // the ground that it came down on, holes of others in it
 f32 firm=0;      // and how hard it is trodden there
 f32 deepest=0;   // metres under it
 f32 pushed=0;    // newtons that it took there
 f32 stiff=0,damp=0;V3 up{0,1,0};bool stands=false;
 // laid, normal: the ground as it was built, under this place. load: newtons on the whole hoof in the last tick, nought in
 // the air. grip: what studs add.
 Tread ask(const Soil&s,const Bed*bed,V3 at,f32 laid,V3 normal,f32 load,f32 grip=0);
};
// The hole for the bed. from: where it touched first, to: where it left. dx, dz: where the toe points. fast: m/s of the horse.
Print holeOf(const Sole&toe,const Sole&heel,const Soil&s,V3 from,V3 to,f32 dx,f32 dz,f32 fast,i32 tick,i32 limb);
}
