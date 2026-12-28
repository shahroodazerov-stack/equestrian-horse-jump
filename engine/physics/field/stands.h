// What stands in a place, seen from the back of a horse. The scene is made of a million triangles, of trunks and of
// people. A rider needs to know something much simpler: where can he not go through? This takes in all of it once,
// while a place is loaded, and keeps round things on a plan: enough of them that no horse fits in between where there
// is a wall, and not one more. While he rides it only answers what is near.
//
//   Stands s(memory::heap(MemTag::Physics));
//   s.round(x,z,r);  s.surface(a,b,c);  s.keepOpen(x,z,r);     // heights over the ground
//   s.finish();
//   n=s.near(x,z,18,out,32);
#pragma once
#include "physics/math/vec.h"
#include "core/containers.h"
namespace eq::phys{
struct Round{f32 x,z,r;};
class Stands{
public:
 // What is lower he steps over. What is higher hangs over the rider's head.
 static constexpr f32 low=.5f,high=1.9f,cell=.25f;
 explicit Stands(Allocator&a):told(a),filled(a),open(a),all(a){}
 void round(f32 x,f32 z,f32 r){told.push({x,z,r});}
 void surface(V3 a,V3 b,V3 c);          // a triangle of something solid
 void keepOpen(f32 x,f32 z,f32 r){open.add({x,z,r});}// a place that is ridden through, whatever lies there: a fence, the way itself
 void finish();
 i32 count()const{return (i32)all.list.count();}
 const Round*things()const{return all.list.data();}
 // The things of which some part lies within `reach`, the nearest first. Of more than `room` the farthest are left out.
 i32 near(f32 x,f32 z,f32 reach,Round*out,i32 room)const;
private:
 // Round things in squares, so that nobody asks all of them.
 struct Plan{
  static constexpr f32 square=4;Array<Round> list;Array<i32> next;HashMap<u64,i32> head;f32 widest=0;
  explicit Plan(Allocator&a):list(a),next(a),head(a){}
  void add(const Round&r);void clear(){list.clear();next.clear();head.clear();widest=0;}
  template<class F>void around(f32 x,f32 z,f32 reach,F&&f)const; // f(which,it), of all that may lie within reach
 };
 Array<Round> told;HashMap<u64,i32> filled;Plan open,all;
 static u64 key(i32 i,i32 j){return (u64)(u32)(i+0x40000000)<<32|(u32)(j+0x40000000);}
};
}
