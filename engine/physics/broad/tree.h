// A tree over boxes that move. Each box in it is a little larger than its thing, so that a thing that rocks in
// place never touches the tree. New boxes go where they add the least surface, and on the way up two
// neighbours change places wherever that makes the tree smaller. Everything lies in one block and points by
// index, so it is part of a snapshot, and the same calls make the same tree.
#pragma once
#include "physics/math/vec.h"
namespace eq::phys{
struct Tree{
 struct Node{Box3 box;i32 up,left,right,high;i32 item;u32 mask;};// high: 0 a leaf, -1 not in use. mask: all kinds below
 Node*node=nullptr;i32 room=0,top=none,free_=none,used=0;
 static void measure(Measure&m,i32 items){m.many<Node>(2*items);}
 void make(Block&b,i32 items);
 void clear();
 i32 add(const Box3&b,i32 item,u32 mask=1);
 void remove(i32 leaf);
 // Gives true if the tree had to change: `b` has left the box it was given.
 bool move(i32 leaf,const Box3&b,f32 air,V3 ahead={0,0,0});
 const Box3&boxAt(i32 leaf)const{return node[leaf].box;}
 template<class F>void overlap(const Box3&b,u32 mask,F take)const{
  i32 stack[128],n=0;if(top>=0)stack[n++]=top;
  while(n){const Node&k=node[stack[--n]];if(!(k.mask&mask)||!meet(k.box,b))continue;if(k.high==0){if(!take(k.item))return;}else{EQ_ASSERT(n<126);stack[n++]=k.right;stack[n++]=k.left;}}
 }
 template<class F>void sweep(V3 from,V3 way,V3 fat,f32 t,u32 mask,F take)const{
  i32 stack[128],n=0;if(top>=0)stack[n++]=top;
  while(n){
   const Node&k=node[stack[--n]];if(!(k.mask&mask))continue;
   // Along each axis of the world, then square to the way.
   const Box3 b{k.box.lo-fat,k.box.hi+fat};f32 lo=0,hi=t;bool out=false;
   for(i32 i=0;i<3;i++){if(positive(way[i])<1e-20f){out|=from[i]<b.lo[i]||from[i]>b.hi[i];continue;}const f32 q=1/way[i];f32 x=(b.lo[i]-from[i])*q,y=(b.hi[i]-from[i])*q;if(x>y)swap(x,y);lo=most(lo,x);hi=least(hi,y);}
   if(out||lo>hi)continue;
   if(k.high==0)t=take(k.item,t);else{EQ_ASSERT(n<126);stack[n++]=k.right;stack[n++]=k.left;}
  }
 }
 // Every pair of leaves of this tree whose boxes meet, each once.
 template<class F>void pairs(F take)const;
 bool sound()const;f32 cost()const;i32 deep()const{return top<0?0:node[top].high;}
private:
 i32 fresh();void drop(i32 i);void mend(i32 i);void turnAt(i32 i);
};
template<class F>void Tree::pairs(F take)const{
 // Both sides of each fork against each other. A pair of forks goes down on the side that is larger.
 struct Two{i32 a,b;};Two stack[256];i32 n=0;
 for(i32 i=0;i<room;i++)if(node[i].high>0){
  stack[n++]={node[i].left,node[i].right};
  while(n){
   const Two t=stack[--n];const Node&a=node[t.a];const Node&b=node[t.b];if(!meet(a.box,b.box))continue;
   if(a.high==0&&b.high==0){take(a.item,b.item);continue;}
   EQ_ASSERT(n<254);
   if(b.high==0||(a.high>0&&area(a.box)>=area(b.box))){stack[n++]={a.right,t.b};stack[n++]={a.left,t.b};}
   else{stack[n++]={t.a,b.right};stack[n++]={t.a,b.left};}
  }
 }
}
}
