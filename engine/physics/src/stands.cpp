#include "physics/field/stands.h"
namespace eq::phys{
static i32 floorOf(f32 x){const i32 i=(i32)x;return x<(f32)i?i-1:i;}
static f32 eased(f32 t){return t*t*(3-2*t);}
Hills::At Hills::at(f32 x,f32 z,Last&l)const{
 const f32 per=1/cell,u=least((f32)nx-1.001f,most(0.f,(x-x0)*per)),w=least((f32)nz-1.001f,most(0.f,(z-z0)*per));const i32 i=(i32)u,j=(i32)w,n=j*nx+i;
 // Beyond the rim the last square has no end, so there every step is asked.
 const bool in=x>=x0&&z>=z0&&i<nx-2&&j<nz-2;
 if(n!=l.n||!in){
  l.n=in?n:none;l.cuts=0;for(i32 k=0;k<4;k++){const i32 o=n+(k&1)+(k>>1)*nx;l.h[k]=high[o];l.w[k]=way[o];}
  for(i32 k=0;k<cuts&&k<64;k++){const Cut&c=cut[k];const f32 far=c.face+c.flat+c.back+.5f*c.wide+1.5f*positive(c.high)+.3f+1.5f*cell,a=x0+((f32)i+.5f)*cell-c.x,b=z0+((f32)j+.5f)*cell+c.v;if(!in||a*a+b*b<far*far)l.cuts|=(u64)1<<k;}
 }
 const f32 p=u-(f32)i,q=w-(f32)j;const auto of=[&](const f32*a){return (a[0]*(1-p)+a[1]*p)*(1-q)+(a[2]*(1-p)+a[3]*p)*q;};
 At o{of(l.h),of(l.w)};
 for(u64 left=l.cuts;left;left&=left-1){
  const Cut&c=cut[__builtin_ctzll(left)];const f32 a=x-c.x,b=-z-c.v,on=a*c.dx+b*c.dv,off=positive(a*c.dv-b*c.dx),fall=1.5f*positive(c.high)+.3f,long_=c.face+c.flat+c.back;
  if(on<=0||on>=long_||off>=.5f*c.wide+fall)continue;
  o.high+=c.high*least(1.f,on/c.face)*eased(least(1.f,(long_-on)/c.back))*eased(least(1.f,(.5f*c.wide+fall-off)/fall));
 }
 return o;
}
void Stands::mesh(const Hills&land,const f32*p,i32 triangles,const f32*m,f32 far){
 // Ground does not rise by more than this over a metre, and a cut step is no higher than that.
 constexpr f32 rises=2,step=2.7f;Hills::Last l;
 for(i32 t=0;t<triangles;t++,p+=9){
  V3 a[3];for(i32 k=0;k<3;k++){const f32*q=p+3*k;a[k]={m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]};}
  // Most of a house is high above every head, and one look at the ground under it is enough.
  const Hills::At g=land.at(a[0].x,a[0].z,l);if(g.way>=far)continue;
  const f32 may=g.high+rises*(most(positive(a[1].x-a[0].x),positive(a[2].x-a[0].x))+most(positive(a[1].z-a[0].z),positive(a[2].z-a[0].z)))+step;
  if(least(a[0].y,least(a[1].y,a[2].y))>may+high)continue;
  const Hills::At g1=land.at(a[1].x,a[1].z,l);if(g1.way>=far)continue;
  const Hills::At g2=land.at(a[2].x,a[2].z,l);if(g2.way>=far)continue;
  a[0].y-=g.high;a[1].y-=g1.high;a[2].y-=g2.high;surface(a[0],a[1],a[2]);
 }
}
void Stands::surface(V3 a,V3 b,V3 c){
 // Only the piece between the knees of the horse and the head of the rider counts.
 V3 p[8]={a,b,c},q[8];i32 n=3;
 const auto cut=[&](f32 at,f32 side){i32 m=0;for(i32 i=0;i<n;i++){const V3 u=p[i],v=p[(i+1)%n];const f32 x=(u.y-at)*side,y=(v.y-at)*side;if(x>=0)q[m++]=u;if((x<0)!=(y<0))q[m++]=u+(v-u)*(x/(x-y));}n=m;for(i32 i=0;i<n;i++)p[i]=q[i];};
 if(most(a.y,most(b.y,c.y))<low||least(a.y,least(b.y,c.y))>high)return;
 if(least(a.y,least(b.y,c.y))<low)cut(low,1);if(n&&most(a.y,most(b.y,c.y))>high)cut(high,-1);if(!n)return;
 // Seen from above it is a flat polygon, often no more than a line. Points close enough together find every square it lies in.
 constexpr f32 per=1/cell;const auto mark=[&](V3 v){fill(floorOf(v.x*per),floorOf(v.z*per));};
 for(i32 i=1;i+1<n;i++){
  // From the corner between its two long sides to the short one, so that a thin one costs no more than a line.
  V3 o{p[0].x,0,p[0].z},u{p[i].x,0,p[i].z},v{p[i+1].x,0,p[i+1].z};f32 ou=size(u-o),ov=size(v-o),uv=size(u-v);
  if(ou<uv&&ou<=ov){const V3 w=o;o=v;v=w;const f32 l=uv;uv=ou;ou=l;}else if(ov<uv){const V3 w=o;o=u;u=w;const f32 l=uv;uv=ov;ov=l;}
  constexpr f32 each=1/(.6f*cell);const i32 m=1+(i32)least(most(ou,ov)*each,400.f),k=1+(i32)least(uv*each,400.f);const f32 far=1/(f32)m,side=1/(f32)k;
  for(i32 t=0;t<=k;t++){const V3 way=(u+(v-u)*((f32)t*side)-o)*far;for(i32 n_=t?1:0;n_<=m;n_++)mark(o+way*(f32)n_);}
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
 constexpr f32 thick=.45f,apart_=1.3f,hole=.78f;Array<u64> cells(memory::heap(MemTag::Physics));
 for(const auto&e:filled){const i32 a=(i32)(u32)(e.key>>32)-0x40000000,b=(i32)(u32)e.key-0x40000000;for(i32 n=0;n<64;n++)if(e.value>>n&1)cells.push(key(a*8+(n>>3),b*8+(n&7)));}
 sort(cells.data(),(i32)cells.count(),[](u64 a,u64 b){return a<b;});
 const auto has=[&](i32 i,i32 j){const u64*o=filled.find(key(i>>3,j>>3));return o&&*o>>((i&7)*8+(j&7))&1;};
 for(i32 pass=0;pass<2;pass++)for(const u64 k:cells){
  const i32 i=(i32)(u32)(k>>32)-0x40000000,j=(i32)(u32)k-0x40000000;const f32 x=((f32)i+.5f)*cell,z=((f32)j+.5f)*cell;
  if(gap(x,z,apart_)<(pass?hole:apart_)-thick)continue;
  // A thin pole that stands alone is no thicker than it is.
  i32 near_=0;for(i32 a=-3;a<=3;a++)for(i32 b=-3;b<=3;b++)near_+=has(i+a,j+b);
  const Round r{x,z,near_<4?.18f:thick};if(free(r))all.add(r);
 }
 bits=nullptr;filled.clear();told.clear();open.clear();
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
