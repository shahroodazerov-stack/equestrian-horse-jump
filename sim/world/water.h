// Water that is waded through: a square of 12.8 m that goes along with the horse, laid
// out in cells of 10 cm. Gravity levels it, the bed slows it, a leg shoves it aside, a
// hoof that comes down beats a hole into it. From that alone come the rings, the wedge of
// waves behind a canter, the heap before the chest and the water that comes back from the
// bank. The same rules as solid.h.
// A cell lies where its place in metres says, whatever the square does: row and column are
// the cell's number in the world, taken modulo the size.
#pragma once
#include "solid.h"
namespace water{
using solid::least;using solid::most;using solid::within;using solid::root;
constexpr int size=128,wrap=size-1,all=size*size,things=16,splashes=32;
constexpr float d=.1f,dt=1.f/120,g=9.81f,dry=.012f;
// Something that is in the water: a leg, the belly, the chest. An upright post, `half`
// wide each way, whose lower end is `low` metres over the level of still water.
struct Thing{float x,v,low,half;};
// Water that has left the surface: how much, where, and how fast each way.
struct Splash{float x,v,litres,vx,vv,up;int from;};
struct Water{
 float rest[all];                  // depth of the still water. 0 is land
 float high[all];                  // height over still water
 float u[all],w[all];              // flow to the next cell along x and along v, m/s
 float foam[all];                  // 0 to 1
 Thing thing[things],was[things];int now,before;
 float held[things];               // litres/1000 that each one takes up
 Splash splash[splashes];int splashed;
 float drag;                       // newtons against the horse's way
 int x0,v0;                        // the number of the first cell of the square
};
inline int cell(int i,int j){return (j&wrap)*size+(i&wrap);}
inline void still(Water&f){for(int k=0;k<all;k++)f.high[k]=f.u[k]=f.w[k]=f.foam[k]=0;f.now=f.before=0;f.splashed=0;f.drag=0;for(int i=0;i<things;i++)f.held[i]=0;}
inline float bump(float q){return q<1?(1-q)*(1-q)*(1+2*q):0;}

inline void step(Water&f){
 f.splashed=0;f.drag=0;
 // 1. The things in it, one by one.
 for(int i=0;i<f.now;i++){
  const Thing&t=f.thing[i];const bool known=i<f.before;const Thing&o=known?f.was[i]:t;
  const float vx=(t.x-o.x)/dt,vv=(t.v-o.v)/dt,vy=(t.low-o.low)/dt;
  const int ci=(int)((t.x-(float)f.x0*d)/d),cj=(int)((t.v-(float)f.v0*d)/d);
  if(ci<3||cj<3||ci>size-4||cj>size-4||vx*vx+vv*vv>900){f.held[i]=0;continue;}
  const int m=cell(f.x0+ci,f.v0+cj);const float deep=f.rest[m]+f.high[m];
  const float under=f.rest[m]<=0?0:within(f.high[m]-t.low,0,deep);
  const float volume=4*t.half*t.half*.785f*under,more=known?volume-f.held[i]:0;f.held[i]=volume;
  if(f.rest[m]<=0)continue;
  const float reach=t.half+.13f,wide=reach*1.7f;const int span=(int)(wide/d)+1;float sum=0,round=0;
  const auto ring=[&](float r){return r>reach*.6f&&r<wide?bump((r>reach?r-reach:reach-r)/(reach*.7f)):0.f;};
  for(int b=-span;b<=span;b++)for(int a=-span;a<=span;a++){const float x=((float)(f.x0+ci+a)+.5f)*d-t.x,v=((float)(f.v0+cj+b)+.5f)*d-t.v;if(f.rest[cell(f.x0+ci+a,f.v0+cj+b)]>0){const float r=root(x*x+v*v);sum+=bump(r/reach);round+=ring(r);}}
  if(sum<.01f||round<.01f)continue;
  const float grip=under>0?within(under/most(deep,.02f),0,1):0,shove=grip*least(1,t.half/.12f)*.55f,speed=root(vx*vx+vv*vv);
  // What the thing takes up stands around it for a moment. A hoof that comes down fast
  // also beats a hollow and throws up a wall around it, of the same water.
  const float hollow=under>0&&vy<0?least(-vy*dt*2.6f,.5f*deep)*least(1,t.half/.05f):0;
  for(int b=-span;b<=span;b++)for(int a=-span;a<=span;a++){
   const int k=cell(f.x0+ci+a,f.v0+cj+b);if(f.rest[k]<=0)continue;
   const float x=((float)(f.x0+ci+a)+.5f)*d-t.x,v=((float)(f.v0+cj+b)+.5f)*d-t.v,r=root(x*x+v*v),q=bump(r/reach);
   f.high[k]+=within(more,-.002f,.002f)*q/(sum*d*d)-hollow*(q-ring(r)*sum/round);
   f.u[k]+=(vx-f.u[k])*q*shove;f.w[k]+=(vv-f.w[k])*q*shove;
   f.foam[k]=least(1,f.foam[k]+q*grip*(speed*.012f+(vy<0?-vy*.05f:0)));
  }
  f.drag+=.5f*1000*1.1f*2*t.half*under*speed*speed;
  // Through the surface downwards: a crown. Upwards or fast along it: what it drags out.
  const bool wet=t.low<f.high[m],had=known&&o.low<f.high[m];
  if(known&&f.splashed<splashes){
   const float hit=wet&&!had?-vy:0,rip=!wet&&had?root(vy*vy+speed*speed)*.6f:0,cut=wet&&had&&speed>2.5f&&under<.35f?(speed-2.5f)*.10f:0;
   // A step sinks in. A leg that comes down out of a jump with the whole horse behind it drives a
   // hollow to the bottom, and what it throws grows with the energy that it brings. It goes ahead of him, for it is his pace that it takes.
   const float slam=hit>2.2f?1.1f*(hit-2.2f)*(hit-2.2f)*least(most(deep/.12f,1),2.2f):0;
   const float power=hit+rip+cut,litres=1000*4*t.half*t.half*least(deep,.12f)*(within(power*.55f,0,3.2f)+least(slam,14));
   if(power>.12f&&litres>.004f){const float ahead=hit>0?.35f+.05f*least(slam,9):.7f;f.splash[f.splashed++]={t.x,t.v,litres,vx*ahead,vv*ahead,least(.5f+.55f*power+.12f*speed+.13f*least(slam,9),6.f),i};}
  }
 }
 // 2. The slope of the surface sets the water going, the bed holds it back.
 for(int j=0;j<size;j++)for(int i=0;i<size;i++){
  const int k=j*size+i,r=j*size+((i+1)&wrap),n=((j+1)&wrap)*size+i;
  // Across the seam of the square two cells are neighbours that are not.
  const int wi=(i-f.x0)&wrap,wj=(j-f.v0)&wrap;const float here=f.rest[k]+f.high[k];
  const auto flow=[&](float&q,int o,bool seam){
   const float there=f.rest[o]+f.high[o];
   if(seam||f.rest[k]<=0||f.rest[o]<=0||(here<dry&&there<dry)){q=0;return;}
   q-=g*dt*(f.high[o]-f.high[k])/d;const float deep=most(.5f*(here+there),.02f);
   q/=1+dt*(.25f+.035f/deep+.012f*(q<0?-q:q)/deep);
   const float fast=.42f*d/dt;q=within(q,-fast,fast);
  };
  flow(f.u[k],r,wi==wrap);flow(f.w[k],n,wj==wrap);
 }
 // 3. The water goes along with the flow, always from the cell that it comes out of.
 static float sum[all];
 for(int k=0;k<all;k++)sum[k]=0;
 for(int j=0;j<size;j++)for(int i=0;i<size;i++){
  const int k=j*size+i,r=j*size+((i+1)&wrap),n=((j+1)&wrap)*size+i;
  const auto carry=[&](float&q,int o){
   if(q==0)return;const int from=q>0?k:o;const float had=most(0,f.rest[from]+f.high[from]);
   const float gone=within(q*had*dt/d,-.24f*had,.24f*had);sum[k]-=gone;sum[o]+=gone;
  };
  carry(f.u[k],r);carry(f.w[k],n);
 }
 const float fade=1/(1+dt*.9f);
 for(int j=0;j<size;j++)for(int i=0;i<size;i++){
  const int k=j*size+i;if(f.rest[k]<=0)continue;
  const int wi=(i-f.x0)&wrap,wj=(j-f.v0)&wrap,e=wi<wj?wi:wj,h=wrap-(wi>wj?wi:wj),rim=e<h?e:h;
  f.high[k]=most(f.high[k]+sum[k],-f.rest[k]);
  // At the edge of the square the waves run out and do not come back.
  if(rim<12){const float keep=1-.012f*(float)(12-rim);f.high[k]*=keep;f.u[k]*=keep;f.w[k]*=keep;}
  f.foam[k]*=fade;
 }
 // 4. Steep water breaks: it loses its edge and turns white.
 for(int j=0;j<size;j++)for(int i=0;i<size;i++){
  const int k=j*size+i;if(f.rest[k]<=0)continue;
  const int wi=(i-f.x0)&wrap,wj=(j-f.v0)&wrap;if(wi==0||wj==0||wi==wrap||wj==wrap){sum[k]=0;continue;}
  const int l=j*size+((i-1)&wrap),r=j*size+((i+1)&wrap),s=((j-1)&wrap)*size+i,n=((j+1)&wrap)*size+i;
  const auto at=[&](int o){return f.rest[o]>0?f.high[o]:f.high[k];};
  const float a=at(l),b=at(r),c=at(s),e=at(n),sx=(b-a)/(2*d),sv=(e-c)/(2*d),steep=root(sx*sx+sv*sv),over=most(0,steep-.28f);
  const float soft=.004f+within(over*.5f,0,.18f);sum[k]=soft*(a+b+c+e-4*f.high[k]);
  f.foam[k]=least(1,f.foam[k]+over*.16f);
 }
 for(int k=0;k<all;k++)if(f.rest[k]>0)f.high[k]=within(f.high[k]+sum[k],-f.rest[k],.6f);
 for(int i=0;i<f.now;i++)f.was[i]=f.thing[i];
 f.before=f.now;
}
}
