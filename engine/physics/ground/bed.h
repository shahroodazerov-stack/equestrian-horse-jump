// The surface of a ring or a track as hooves leave it: a height every two centimetres, and how hard it is packed there.
// Only where somebody trod is there anything in memory. What a hoof pushes out is not lost: some of it is packed under
// it, some stands around the hole, some flies off behind and lies there. A wall that is too steep crumbles. The next hoof
// lands on what the last one left, finds the hole trodden firm and the rim soft.
//
// All of it follows from the list of prints. To go back in time the list is cut and the surface pressed again from it, so
// a snapshot needs the list only.
#pragma once
#include "physics/ground/soil.h"
#include "physics/math/vec.h"
namespace eq::phys{
constexpr f32 hoofWide=.064f,hoofLong=.070f,soleArea=pi*hoofWide*hoofLong; // half of each, as sim/world/ground.h has them
struct Print{
 f32 x,z,dx,dz;     // the middle of the hole at last, and where the toe points
 f32 toe,heel;      // metres under the ground on which it landed
 f32 slide,sx,sz;   // how far it slid to get there, and which way
 f32 dig;           // metres that the push scraped backwards
 f32 level;         // the height on which it landed
 f32 flies;         // litres that flew off, and what of it came down again lies up to `cast` metres behind
 f32 cast;
 Soil soil;i32 tick,limb;
};
struct Tile{i32 i,j,next,changed;};
struct BedSize{i32 tiles=1536,prints=4096;};
struct Bed{
 static constexpr f32 cell=.02f;static constexpr i32 side=32;static constexpr f32 unit_=1/16384.f;// metres for one count of a height: two metres both ways
 struct Head{BedSize room;i32 tiles,prints,changes,lost;f32 litres;};
 Head*h=nullptr;Tile*tile=nullptr;i32*bucket=nullptr;i32 buckets=0;i16*high=nullptr;u8*firm=nullptr;Print*print=nullptr;
 static usize bytes(const BedSize&s);
 bool make(Block&b,const BedSize&s);
 void clear();
 bool press(const Print&p);                          // the hoof has left
 void back(i32 tick);                                // as it was before this tick
 void rake(f32 x0,f32 z0,f32 x1,f32 z1);             // the tractor went over it: level, and everywhere the same. It forgets the prints too
 f32 height(f32 x,f32 z)const;                       // against the ground as it was laid
 f32 firmness(f32 x,f32 z)const;
 struct Under{f32 level,firm;};Under under(f32 x,f32 z,f32 dx,f32 dz)const; // what a sole comes to stand on
 // For the picture: tiles whose number is above what it saw last have changed.
 const i16*heights(i32 t)const{return high+t*side*side;}
 f32 litres()const;                                  // how much is missing or too much against the laid ground
private:
 i32 find(i32 i,i32 j)const;i32 need(i32 i,i32 j);void stamp(const Print&p);
};
}
