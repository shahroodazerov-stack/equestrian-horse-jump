#include "physics/broad/still.h"
namespace eq::phys{
namespace{
struct Grow{
 StillTree&t;const Box3*items;i32*index;
 Box3 around(i32 a,i32 b)const{Box3 x=nothing;for(i32 i=a;i<b;i++)x=both(x,items[index[i]]);return x;}
 // Where to cut the run a..b in two so that the fewest questions go down both sides.
 i32 cut(i32 a,i32 b){
  Box3 c=nothing;for(i32 i=a;i<b;i++)c=with(c,middle(items[index[i]]));
  constexpr i32 bins=16;const V3 d=c.hi-c.lo;f32 best=huge;i32 axis=none,at=0;
  for(i32 k=0;k<3;k++){
   if(d[k]<1e-6f)continue;
   Box3 box_[bins];i32 count[bins]={};for(auto&x:box_)x=nothing;const f32 s=bins*.9999f/d[k];
   for(i32 i=a;i<b;i++){const i32 q=within((i32)((middle(items[index[i]])[k]-c.lo[k])*s),0,bins-1);count[q]++;box_[q]=both(box_[q],items[index[i]]);}
   f32 left[bins];Box3 x=nothing;i32 n=0;for(i32 i=0;i<bins;i++){x=both(x,box_[i]);n+=count[i];left[i]=n?area(x)*(f32)n:0;}
   x=nothing;n=0;for(i32 i=bins-1;i>0;i--){x=both(x,box_[i]);n+=count[i];if(!n||n==b-a)continue;const f32 cost=left[i-1]+area(x)*(f32)n;if(cost<best){best=cost;axis=k;at=i;}}
  }
  i32 m;
  if(axis<0)m=(a+b)/2;
  else{
   const f32 s=bins*.9999f/d[axis];const auto low=[&](i32 i){return within((i32)((middle(items[index[i]])[axis]-c.lo[axis])*s),0,bins-1)<at;};
   // Both sides keep the order they had, so the tree depends on the items alone.
   m=a;for(i32 i=a;i<b;i++)if(low(i))swap(index[i],index[m++]);
   if(m==a||m==b)m=(a+b)/2;
  }
  return m;
 }
 i32 fork(i32 a,i32 b){
  const i32 me=t.forks++;Fork&f=t.fork[me];
  for(i32 i=0;i<4;i++){for(i32 k=0;k<3;k++){f.lo[k][i]=huge;f.hi[k][i]=-huge;}f.child[i]=bare;}
  i32 at[5]={a,a,b,b,b};
  if(b-a<=4){for(i32 i=0;i<=4;i++)at[i]=least(a+i,b);}
  else{const i32 m=cut(a,b);at[1]=m-a>1?cut(a,m):m;at[2]=m;at[3]=b-m>1?cut(m,b):b;}
  for(i32 i=0;i<4;i++){
   const i32 p=at[i],q=at[i+1];if(p>=q)continue;
   const Box3 x=around(p,q);for(i32 k=0;k<3;k++){f.lo[k][i]=x.lo[k];f.hi[k][i]=x.hi[k];}
   const i32 c=q-p==1?~index[p]:fork(p,q);t.fork[me].child[i]=c;
  }
  return me;
 }
};
}
void grow(StillTree&t,Fork*forks,const Box3*items,i32*index,i32 n){
 t.fork=forks;t.forks=0;t.whole=nothing;if(n<1)return;
 for(i32 i=0;i<n;i++){index[i]=i;t.whole=both(t.whole,items[i]);}
 Grow g{t,items,index};g.fork(0,n);
}
bool sound(const StillTree&t,const Box3*items,i32 n){
 i32 seen=0;bool ok=true;
 for(i32 i=0;i<t.forks;i++)for(i32 k=0;k<4;k++){const i32 c=t.fork[i].child[k];if(c==bare)continue;const Fork&f=t.fork[i];const Box3 b{{f.lo[0][k],f.lo[1][k],f.lo[2][k]},{f.hi[0][k],f.hi[1][k],f.hi[2][k]}};
  if(c<0){seen++;ok&=~c<n&&holds(b,items[~c]);}
  else for(i32 j=0;j<4;j++)if(t.fork[c].child[j]!=bare){const Fork&g=t.fork[c];ok&=holds(b,Box3{{g.lo[0][j],g.lo[1][j],g.lo[2][j]},{g.hi[0][j],g.hi[1][j],g.hi[2][j]}});}
 }
 return ok&&seen==n;
}
}
