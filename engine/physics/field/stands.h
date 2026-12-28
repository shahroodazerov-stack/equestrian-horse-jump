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
// The hills of a place: metres up, and metres to the way that is ridden, both on one grid. And the steps cut into them, as
// stepsAt in content/courses.ts lays them. x and z are those of the picture, where z runs against v of a plan.
struct Cut{f32 x,v,dx,dv,wide,high,face,flat,back;};
struct Hills{
 const f32*high,*way;f32 x0,z0,cell;i32 nx,nz;const Cut*cut;i32 cuts;
 struct At{f32 high,way;};
 // The square that was asked last, for the next point lies in it nearly always, and which steps reach into it.
 struct Last{i32 n=none;f32 h[4],w[4];u64 cuts=0;};
 At at(f32 x,f32 z,Last&last)const;
};
class Stands{
public:
 // What is lower he steps over. What is higher hangs over the rider's head.
 static constexpr f32 low=.5f,high=1.9f,cell=.25f;
 explicit Stands(Allocator&a):told(a),open(a),all(a),filled(a){}
 void round(f32 x,f32 z,f32 r){told.push({x,z,r});}
 void surface(V3 a,V3 b,V3 c);          // a triangle of something solid
 // Three corners for each triangle, moved by a matrix that has its columns one after the other. Only what lies within `far` metres of the way.
 void mesh(const Hills&land,const f32*corners,i32 triangles,const f32*move,f32 far);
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
 Array<Round> told;Plan open,all;
 // The squares of surfaces, sixty-four in one number.
 HashMap<u64,u64> filled;i32 li=0,lj=0;u64*bits=nullptr;
 EQ_INLINE void fill(i32 i,i32 j){const i32 a=i>>3,b=j>>3;if(!bits||a!=li||b!=lj){bits=&filled.at(key(a,b));li=a;lj=b;}*bits|=(u64)1<<((i&7)*8+(j&7));}
 static u64 key(i32 i,i32 j){return (u64)(u32)(i+0x40000000)<<32|(u32)(j+0x40000000);}
};
}
