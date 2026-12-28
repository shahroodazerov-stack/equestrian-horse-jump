// Solid things with hollows: a mesh of triangles, and land given by heights on a grid. They never move.
// Whoever touches them touches triangles one by one. Where two triangles meet in a flat or hollow edge, a
// hoof that slides over it must not feel the edge, so each edge knows whether it sticks out.
#pragma once
#include "physics/geometry/shape.h"
#include "physics/broad/still.h"
namespace eq::phys{
struct Mesh{
 const V3*point=nullptr;const i32*corner=nullptr;i32 points=0,triangles=0;// three corners each, left round the outside
 u8*edge=nullptr;     // bit k: the edge from corner k to k+1 sticks out
 u16*stuff=nullptr;   // what each triangle is made of, or nothing: the body's own
 StillTree tree;
 void of(i32 t,V3*out)const{for(i32 k=0;k<3;k++)out[k]=point[corner[3*t+k]];}
 template<class F>void touching(const Box3&b,F take)const{tree.overlap(b,[&](i32 t){V3 c[3];of(t,c);return take(t,c,edge?edge[t]:7);});}
};
struct MeshRoom{Fork*forks;Box3*boxes;i32*index;u8*edge;i32*sorted;};// forks, edge: kept. boxes, index: n. sorted: 3 n
bool weave(Mesh&m,const V3*points,i32 np,const i32*corners,i32 nt,const MeshRoom&r);
bool weave(Mesh&m,Block&keep,Block&scratch,const V3*points,i32 np,const i32*corners,i32 nt);

// Heights in rows: height[i+j*wide] stands at (i*step, j*step) from `corner`, i along x and j along z.
struct Land{
 const f32*height=nullptr;i32 wide=0,deep=0;f32 step=1;V3 corner{0,0,0};const u8*stuff=nullptr;f32 low=0,high=0,thick=2;// thick: metres under the surface that are still solid
 void bounds(){low=huge;high=-huge;for(i32 i=0;i<wide*deep;i++){low=least(low,height[i]);high=most(high,height[i]);}}
 Box3 box()const{return {{corner.x,corner.y+low-thick,corner.z},{corner.x+(f32)(wide-1)*step,corner.y+high,corner.z+(f32)(deep-1)*step}};}
 V3 at(i32 i,i32 j)const{return {corner.x+(f32)i*step,corner.y+height[i+j*wide],corner.z+(f32)j*step};}
 // Every square is cut the same way, from (i,j) to (i+1,j+1). Even triangles have the corner (i,j+1).
 void of(i32 t,V3*c)const{const i32 q=t/2,i=q%(wide-1),j=q/(wide-1);c[0]=at(i,j);if(t&1){c[1]=at(i+1,j+1);c[2]=at(i+1,j);}else{c[1]=at(i,j+1);c[2]=at(i+1,j+1);}}
 u8 edges(i32 t)const;
 f32 level(f32 x,f32 z,V3*normal=nullptr)const;// the height there, and at the border that of the border
 bool over(f32 x,f32 z)const{return x>=corner.x&&z>=corner.z&&x<=corner.x+(f32)(wide-1)*step&&z<=corner.z+(f32)(deep-1)*step;}
 template<class F>void touching(const Box3&b,F take)const{
  const f32 k=1/step;const i32 i0=most(0,(i32)((b.lo.x-corner.x)*k)),i1=least(wide-2,(i32)((b.hi.x-corner.x)*k)),j0=most(0,(i32)((b.lo.z-corner.z)*k)),j1=least(deep-2,(i32)((b.hi.z-corner.z)*k));
  if(b.hi.x<corner.x||b.hi.z<corner.z)return;
  for(i32 j=j0;j<=j1;j++)for(i32 i=i0;i<=i1;i++){
   const f32*h=height+i+j*wide;const f32 a=h[0],c=h[1],d=h[wide],e=h[wide+1];
   if(b.lo.y>corner.y+most(most(a,c),most(d,e))||b.hi.y<corner.y+least(least(a,c),least(d,e))-thick)continue;
   for(i32 u=0;u<2;u++){const i32 t=2*(i+j*(wide-1))+u;V3 p[3];of(t,p);if(!take(t,p,edges(t)))return;}
  }
 }
};
inline Shape mesh(const Mesh*m){Shape s;s.kind=Kind::Mesh;s.as.mesh=m;return s;}
inline Shape land(const Land*l){Shape s;s.kind=Kind::Land;s.as.land=l;return s;}
inline Box3 boxOfAny(const Shape&s,const Pose&t){return s.kind==Kind::Mesh?placed(s.as.mesh->tree.whole,t):s.kind==Kind::Land?placed(s.as.land->box(),t):boxOf(s,t);}
struct Felt{f32 t;V3 n;i32 triangle;bool hit;};
Felt ray(const Mesh&m,V3 from,V3 way,f32 most_=1);
Felt ray(const Land&l,V3 from,V3 way,f32 most_=1);
}
