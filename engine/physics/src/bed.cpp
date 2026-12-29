#include "physics/ground/bed.h"
#include <cstring>
namespace eq::phys{
namespace{
constexpr i32 S=Bed::side;constexpr f32 C=Bed::cell,U=Bed::unit_;
i32 floorOf(f32 x){const i32 i=(i32)x;return x<(f32)i?i-1:i;}
i32 tileOf(i32 c){return c>=0?c/S:-((S-1-c)/S);}
u32 hashOf(i32 i,i32 j){u32 h=(u32)i*374761393u+(u32)j*668265263u;h=(h^h>>13)*1274126177u;return h^h>>16;}
i16 count(f32 m){const f32 c=m/U;return (i16)within(c+(c<0?-.5f:.5f),-32767.f,32767.f);}
}
usize Bed::bytes(const BedSize&s){const usize n=(usize)s.tiles;return sizeof(Head)+n*(sizeof(Tile)+2*S*S+S*S+2*sizeof(i32))+(usize)s.prints*sizeof(Print)+256;}
bool Bed::make(Block&b,const BedSize&s){
 const usize n=(usize)s.tiles;h=b.many<Head>(1);tile=b.many<Tile>(n);buckets=s.tiles*2;bucket=b.many<i32>((usize)buckets);high=(i16*)b.take(n*2*S*S);firm=(u8*)b.take(n*S*S);print=(Print*)b.take((usize)s.prints*sizeof(Print));
 if(!h||!tile||!bucket||!high||!firm||!print)return false;*h={};h->room=s;clear();return true;
}
void Bed::clear(){h->tiles=h->prints=0;h->changes++;for(i32 i=0;i<buckets;i++)bucket[i]=none;}
i32 Bed::find(i32 i,i32 j)const{for(i32 t=bucket[hashOf(i,j)%(u32)buckets];t>=0;t=tile[t].next)if(tile[t].i==i&&tile[t].j==j)return t;return none;}
i32 Bed::need(i32 i,i32 j){
 i32 t=find(i,j);if(t>=0)return t;if(h->tiles==h->room.tiles){h->lost++;return none;}
 t=h->tiles++;i32&b=bucket[hashOf(i,j)%(u32)buckets];tile[t]={i,j,b,0};b=t;std::memset(high+t*S*S,0,2*S*S);std::memset(firm+t*S*S,0,S*S);return t;
}
f32 Bed::height(f32 x,f32 z)const{
 const f32 u=x/C-.5f,v=z/C-.5f;const i32 a=floorOf(u),b=floorOf(v);const f32 p=u-(f32)a,q=v-(f32)b;
 const auto at=[&](i32 i,i32 j){const i32 t=find(tileOf(i),tileOf(j));return t<0?0.f:(f32)high[t*S*S+(j-tileOf(j)*S)*S+i-tileOf(i)*S]*U;};
 const f32 l=mix(at(a,b),at(a+1,b),p),r=mix(at(a,b+1),at(a+1,b+1),p);return mix(l,r,q);
}
f32 Bed::firmness(f32 x,f32 z)const{const i32 i=floorOf(x/C),j=floorOf(z/C),t=find(tileOf(i),tileOf(j));return t<0?0:(f32)firm[t*S*S+(j-tileOf(j)*S)*S+i-tileOf(i)*S]/255;}
Bed::Under Bed::under(f32 x,f32 z,f32 dx,f32 dz)const{
 // It comes to stand on the high places first, and soft ones give at once.
 f32 sum=0,top=-1,f=0;for(i32 i=-1;i<2;i++)for(i32 j=-1;j<2;j++){const f32 a=.6f*hoofLong*(f32)i,b=.6f*hoofWide*(f32)j,u=x+dx*a-dz*b,v=z+dz*a+dx*b,y=height(u,v);sum+=y;top=most(top,y);f+=firmness(u,v);}
 return {.65f*sum/9+.35f*top,f/9};
}
f32 Bed::litres()const{f64 s=0;for(i32 k=0;k<h->tiles*S*S;k++)s+=high[k];return (f32)(s*(f64)(U*C*C*1000));}
void Bed::stamp(const Print&p){
 // All cells that it can reach, in a window of their own, so that nothing asks for a tile twice.
 constexpr i32 W=64;const f32 reach=hoofLong+.12f;const f32 bx=p.x-p.sx*p.slide*.5f-p.dx*p.dig*.5f,bz=p.z-p.sz*p.slide*.5f-p.dz*p.dig*.5f,wide=reach+.5f*(p.slide+p.dig);
 const i32 i0=floorOf((bx-wide)/C),j0=floorOf((bz-wide)/C),ni=least(W,floorOf((bx+wide)/C)-i0+1),nj=least(W,floorOf((bz+wide)/C)-j0+1);
 f32 y[W*W],hard[W*W],ring[W*W];bool in[W*W];i32 where[W*W];
 for(i32 j=0;j<nj;j++){i32 last=none,t=none;for(i32 i=0;i<ni;i++){const i32 a=i0+i,b=j0+j,ti=tileOf(a);if(i==0||ti!=last){t=need(ti,tileOf(b));last=ti;}const i32 k=j*W+i;where[k]=t<0?none:t*S*S+(b-tileOf(b)*S)*S+a-ti*S;y[k]=t<0?0:(f32)high[where[k]]*U;hard[k]=t<0?0:(f32)firm[where[k]]/255;}}
 const Soil&s=p.soil;const f32 open=1-s.closes;f32 out=0,sum=0;
 for(i32 j=0;j<nj;j++)for(i32 i=0;i<ni;i++){
  const i32 k=j*W+i;const f32 ax=((f32)(i0+i)+.5f)*C-p.x,az=((f32)(j0+j)+.5f)*C-p.z;ring[k]=0;in[k]=false;
  // Along the slide it ploughs a furrow that ends in the hole. The push at the end scrapes the other way, behind the toe.
  const f32 t=within(-(ax*p.sx+az*p.sz),0.f,p.slide),ox=ax+p.sx*t,oz=az+p.sz*t;f32 u=ox*p.dx+oz*p.dz;const f32 v=oz*p.dx-ox*p.dz;const f32 behind=-u/hoofLong;if(u<0)u=least(0.f,u+p.dig);
  const f32 r=root(u*u/(hoofLong*hoofLong)+v*v/(hoofWide*hoofWide)),far=p.slide>0?t/p.slide:0;
  if(r<=1){
   f32 deep=mix(p.heel,p.toe,within(.5f+.5f*u/hoofLong,0.f,1.f))*(1-.6f*far*far);deep*=1-.4f*smooth(.0f,1.6f,behind)*least(1.f,p.dig*40);
   const f32 floor_=p.level-deep*open;in[k]=true;if(y[k]>floor_){out+=y[k]-floor_;y[k]=floor_;}
   hard[k]=least(1.f,hard[k]+.55f*deep/(deep+.012f));
  }else if(r<1.75f){
   // Where it comes up beside: ahead of the slide, and behind the push.
   const f32 n=root(ax*ax+az*az)+1e-4f,q=1-(r-1)/.75f,to=(ax*p.sx+az*p.sz)/n*least(1.f,p.slide*18),off=-(ax*p.dx+az*p.dz)/n*least(1.f,p.dig*22);ring[k]=q*q*most(.15f,.6f+to+off);sum+=ring[k];}
 }
 // What was in the hole: some packed, some up around it, some gone.
 const f32 volume=out*C*C*1000,flown=least(p.flies,.6f*volume),up=most(0.f,(volume-flown)*s.swells)/(C*C*1000);
 if(sum>0){const f32 k_=up/sum;for(i32 k=0;k<nj*W;k++)if(k%W<ni&&ring[k]>0){y[k]+=ring[k]*k_;hard[k]*=.6f;}}
 // Then it crumbles until no wall is steeper than it can stand. The order is fixed.
 const f32 step=s.steep*C;for(i32 round_=0;round_<24;round_++){bool any=false;for(i32 j=0;j<nj;j++)for(i32 i=0;i<ni;i++){const i32 k=j*W+i;
  if(i+1<ni){const f32 d=y[k]-y[k+1],e=positive(d)-step;if(e>1e-4f){const f32 m=(d>0?.45f:-.45f)*e;y[k]-=m;y[k+1]+=m;any=true;}}
  if(j+1<nj){const f32 d=y[k]-y[k+W],e=positive(d)-step;if(e>1e-4f){const f32 m=(d>0?.45f:-.45f)*e;y[k]-=m;y[k+W]+=m;any=true;}}}
  if(!any)break;}
 for(i32 j=0;j<nj;j++)for(i32 i=0;i<ni;i++){const i32 k=j*W+i;if(where[k]<0)continue;high[where[k]]=count(y[k]);firm[where[k]]=(u8)within(hard[k]*255+.5f,0.f,255.f);tile[where[k]/(S*S)].changed=h->changes;}
 // And what flew comes down in lumps, most of them near.
 if(flown>.002f){Chance c((u64)p.tick*2654435761u+(u64)p.limb+(u64)(i64)(p.x*4096));const i32 lumps=least(16,4+(i32)(flown*200));const f32 each=flown/(f32)lumps/(C*C*1000);
  for(i32 l=0;l<lumps;l++){const f32 a=c.between(.12f,1),b=c.between(-.5f,.5f),far=p.cast*a*a+.1f,x=p.x-p.dx*far-p.dz*far*b*.6f,z=p.z-p.dz*far+p.dx*far*b*.6f;const i32 i=floorOf(x/C),j=floorOf(z/C);
   for(i32 q=0;q<9;q++){const i32 a_=i+q%3-1,b_=j+q/3-1,t=need(tileOf(a_),tileOf(b_));if(t<0)continue;const i32 k=t*S*S+(b_-tileOf(b_)*S)*S+a_-tileOf(a_)*S;high[k]=count((f32)high[k]*U+each*(q==4?.2f:.1f));tile[t].changed=h->changes;}}}
}
bool Bed::press(const Print&p){if(h->prints==h->room.prints){h->lost++;return false;}h->changes++;print[h->prints++]=p;stamp(p);return true;}
void Bed::back(i32 tick){
 i32 n=0;while(n<h->prints&&print[n].tick<tick)n++;if(n==h->prints)return;
 const i32 lost=h->lost;h->tiles=0;for(i32 i=0;i<buckets;i++)bucket[i]=none;h->prints=n;h->changes++;for(i32 i=0;i<n;i++)stamp(print[i]);h->lost=lost;
}
void Bed::rake(f32 x0,f32 z0,f32 x1,f32 z1){
 // Prints whose middle lies there are gone. What is left is pressed again, so that a snapshot stays a list.
 i32 n=0;for(i32 i=0;i<h->prints;i++){const Print&p=print[i];if(p.x<x0||p.x>x1||p.z<z0||p.z>z1)print[n++]=p;}
 h->prints=n;h->tiles=0;for(i32 i=0;i<buckets;i++)bucket[i]=none;h->changes++;for(i32 i=0;i<n;i++)stamp(print[i]);
}
}
