#include "physics/field/stands.h"
namespace eq::phys{
static i32 floorOf(f32 x){const i32 i=(i32)x;return x<(f32)i?i-1:i;}
void Stands::surface(V3 a,V3 b,V3 c){
 // Only the piece between the knees of the horse and the head of the rider counts.
 V3 p[8]={a,b,c},q[8];i32 n=3;
 const auto cut=[&](f32 at,f32 side){i32 m=0;for(i32 i=0;i<n;i++){const V3 u=p[i],v=p[(i+1)%n];const f32 x=(u.y-at)*side,y=(v.y-at)*side;if(x>=0)q[m++]=u;if((x<0)!=(y<0))q[m++]=u+(v-u)*(x/(x-y));}n=m;for(i32 i=0;i<n;i++)p[i]=q[i];};
 if(most(a.y,most(b.y,c.y))<low||least(a.y,least(b.y,c.y))>high)return;
 cut(low,1);if(n)cut(high,-1);if(!n)return;
 // Seen from above it is a flat polygon, often no more than a line. Points close enough together find every square it lies in.
 const auto mark=[&](V3 v){const u64 k=key(floorOf(v.x/cell),floorOf(v.z/cell));filled.at(k)=1;};
 for(i32 i=1;i+1<n;i++){
  const V3 u{p[i].x-p[0].x,0,p[i].z-p[0].z},v{p[i+1].x-p[0].x,0,p[i+1].z-p[0].z};const f32 l=most(size(u),most(size(v),size(u-v)));const i32 m=1+(i32)least(l/(.6f*cell),400.f);const f32 one=1/(f32)m;
  for(i32 s=0;s<=m;s++)for(i32 t=0;t<=m-s;t++)mark(p[0]+u*((f32)s*one)+v*((f32)t*one));
 }
}
void Stands::Plan::add(const Round&r){list.push(r);i32&h=head.at(key(floorOf(r.x/square),floorOf(r.z/square)));next.push(h-1);h=(i32)list.count();widest=most(widest,r.r);}// 0 means none there
template<class F>void Stands::Plan::around(f32 x,f32 z,f32 reach,F&&f)const{
 const f32 far=reach+widest;for(i32 i=floorOf((x-far)/square);i<=floorOf((x+far)/square);i++)for(i32 j=floorOf((z-far)/square);j<=floorOf((z+far)/square);j++)if(const i32*h=head.find(key(i,j)))for(i32 k=*h-1;k>=0;k=next[(u32)k])f(k,list[(u32)k]);
}
void Stands::finish(){
 all.clear();
 const auto free=[&](const Round&r){bool is=true;open.around(r.x,r.z,r.r,[&](i32,const Round&o){is&=square(o.x-r.x)+square(o.z-r.z)>=square(o.r+r.r);});return is;};
 const auto gap=[&](f32 x,f32 z,f32 reach){f32 least_=huge;all.around(x,z,reach,[&](i32,const Round&o){least_=least(least_,root(square(o.x-x)+square(o.z-z))-o.r);});return least_;};
 // What was told as round, the thickest first. What stands inside of another one adds nothing.
 sort(told.data(),(i32)told.count(),[](const Round&a,const Round&b){return a.r!=b.r?a.r>b.r:a.x!=b.x?a.x<b.x:a.z<b.z;});
 for(const Round&r:told)if(free(r)&&gap(r.x,r.z,r.r+.3f)>-r.r)all.add(r);
 // Surfaces: first along them at a distance at which nobody slips through between two, then once more where corners and
 // ends have left a hole.
 constexpr f32 thick=.45f,apart_=1.3f,hole=.78f;Array<u64> cells(memory::heap(MemTag::Physics),filled.count());for(const auto&e:filled)cells.push(e.key);sort(cells.data(),(i32)cells.count(),[](u64 a,u64 b){return a<b;});
 for(i32 pass=0;pass<2;pass++)for(const u64 k:cells){
  const i32 i=(i32)(u32)(k>>32)-0x40000000,j=(i32)(u32)k-0x40000000;const f32 x=((f32)i+.5f)*cell,z=((f32)j+.5f)*cell;
  if(gap(x,z,apart_)<(pass?hole:apart_)-thick)continue;
  // A thin pole that stands alone is no thicker than it is.
  i32 near_=0;for(i32 a=-3;a<=3;a++)for(i32 b=-3;b<=3;b++)near_+=filled.has(key(i+a,j+b));
  const Round r{x,z,near_<4?.18f:thick};if(free(r))all.add(r);
 }
 filled.clear();told.clear();open.clear();
}
i32 Stands::near(f32 x,f32 z,f32 reach,Round*out,i32 room)const{
 // Kept in order while they come in, so the farthest falls out when there is no room.
 i32 n=0;f32 far[256];if(room>256)room=256;i32 who[256];
 all.around(x,z,reach,[&](i32 k,const Round&o){
  const f32 d=root(square(o.x-x)+square(o.z-z))-o.r;if(d>reach)return;
  const auto before=[&](i32 i){return far[i]<d||(far[i]==d&&who[i]<k);};
  if(n==room&&before(n-1))return;i32 i=n<room?n++:n-1;
  while(i>0&&!before(i-1)){far[i]=far[i-1];who[i]=who[i-1];i--;}far[i]=d;who[i]=k;
 });
 for(i32 i=0;i<n;i++)out[i]=all.list[(u32)who[i]];return n;
}
}
