// A tree over boxes that never move: the triangles of a mesh, every trunk and stall of a place. Four children
// lie side by side in one node and are asked at once. It is built when a place is loaded, by the surface that
// a split leaves (Wald 2007), and is plain memory from then on.
#pragma once
#include "../math/wide.h"
namespace eq::phys{
struct alignas(16) Fork{f32 lo[3][4],hi[3][4];i32 child[4];};// child: another fork, or ~item, or `bare`
constexpr i32 bare=INT32_MIN;
struct StillTree{
 Fork*fork=nullptr;i32 forks=0;Box3 whole=nothing;
 static constexpr i32 forksFor(i32 items){return items<2?1:items;}

 // take(item) for every item whose box meets b, in the order of the tree. It stops when take says false.
 template<class F>void overlap(const Box3&b,F take)const{
  if(!forks)return;
  const V34 lo=wide(b.lo),hi=wide(b.hi);i32 stack[96],n=0;stack[n++]=0;
  while(n){
   const Fork&f=fork[stack[--n]];
   i32 m=bits((load(f.lo[0])<=hi.x)&(lo.x<=load(f.hi[0]))&(load(f.lo[1])<=hi.y)&(lo.y<=load(f.hi[1]))&(load(f.lo[2])<=hi.z)&(lo.z<=load(f.hi[2])));
   for(i32 i=0;i<4;i++)if(m>>i&1){const i32 c=f.child[i];if(c>=0){EQ_ASSERT(n<96);stack[n++]=c;}else if(!take(~c))return;}
  }
 }
 // A line, or a box of half size `fat` that moves along it. take(item,t) gets the longest share of the way that is
 // still of interest and gives back the new one. Nearer forks come first.
 template<class F>void sweep(V3 from,V3 way,V3 fat,f32 t,F take)const{
  if(!forks)return;
  const auto one=[](f32 d){return positive(d)<1e-20f?(d<0?-1e20f:1e20f):1/d;};
  const V34 p=wide(from),k={four(one(way.x)),four(one(way.y)),four(one(way.z))},h=wide(fat);
  struct Wait{i32 at;f32 t;};Wait stack[96];i32 n=0;stack[n++]={0,0};
  while(n){
   const Wait w=stack[--n];if(w.t>t)continue;
   if(w.at<0){t=take(~w.at,t);continue;}
   const Fork&f=fork[w.at];
   const V34 a{(load(f.lo[0])-h.x-p.x)*k.x,(load(f.lo[1])-h.y-p.y)*k.y,(load(f.lo[2])-h.z-p.z)*k.z},b{(load(f.hi[0])+h.x-p.x)*k.x,(load(f.hi[1])+h.y-p.y)*k.y,(load(f.hi[2])+h.z-p.z)*k.z};
   const F4 in=most(most(least(a.x,b.x),least(a.y,b.y)),most(least(a.z,b.z),four(0))),out=least(least(most(a.x,b.x),most(a.y,b.y)),least(most(a.z,b.z),four(t)));
   const i32 m=bits(in<=out);if(!m)continue;
   f32 at[4];store(at,in);Wait list[4];i32 c=0;
   for(i32 i=0;i<4;i++)if(m>>i&1&&f.child[i]!=bare){Wait q{f.child[i],at[i]};i32 j=c++;while(j>0&&(list[j-1].t<q.t)){list[j]=list[j-1];j--;}list[j]=q;}
   for(i32 i=0;i<c;i++){EQ_ASSERT(n<96);stack[n++]=list[i];}// the nearest last, so it is taken first
  }
 }
};
// forks: room for StillTree::forksFor(n). index: room for n, scratch.
void grow(StillTree&t,Fork*forks,const Box3*items,i32*index,i32 n);
// Whether two trees of the same items are in order: for the tests.
bool sound(const StillTree&t,const Box3*items,i32 n);
}
