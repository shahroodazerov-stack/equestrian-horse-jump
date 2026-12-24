// Ground that is not level: the edge of a bank, a step, a drop, the rim of a ditch. What
// a hoof does there, and what the legs and the trunk do when he comes down on it.
//   settle(): where a hoof may be put down, so that none stands half on an edge.
//   Lift, over(): the way of one hoof up or down past an edge. It sees the edge coming, and
//     it can never be quicker than a leg is, whatever the ground does under it.
//   Trunk, sink(): forehand and quarters on their legs. The legs are springs that give, so
//     the higher he falls from, the deeper he goes and the more they carry.
// The height of the ground is a function of the caller: h(x,v) in metres.
// The same rules as solid.h. One step is 1/120 s.
#pragma once
#include "horse.h"
namespace edge{
using namespace solid;
constexpr float dt=1.f/120,g=9.81f;
constexpr float sole=.09f;                  // half a hoof and a bit, metres
constexpr float quickest=11,strongest=190;  // m/s and m/s2 of a hoof against the ground, up and down

// The steps of a course as content/courses.ts has them (stepsAt): a face of the length l up to
// the height h, a flat top and a back that runs out.
struct Step{float x,v,dx,dv,wide,high,face,flat,back;};
inline float height(const Step*s,int n,float x,float v){
 float sum=0;
 for(int i=0;i<n;i++){
  const Step&q=s[i];const float X=x-q.x,V_=v-q.v,a=X*q.dx+V_*q.dv,b=positive(X*q.dv-V_*q.dx),fall=1.5f*positive(q.high)+.3f,far=q.face+q.flat+q.back;
  if(a<=0||a>=far||b>=q.wide*.5f+fall)continue;
  const float up=least(1,a/q.face),down=least(1,(far-a)/q.back),side=least(1,(q.wide*.5f+fall-b)/fall);
  sum+=q.high*up*down*down*(3-2*down)*side*side*(3-2*side);
 }
 return sum;
}
struct Spot{float x,v,y,moved;};            // where the hoof stands, how high, and how far that is from where it was to go
// How uneven it is under a hoof that points along (dx,dv).
template<class H>inline float rough(const H&h,float x,float v,float dx,float dv){
 const float m=h(x,v),a=h(x+dx*sole,v+dv*sole),b=h(x-dx*sole,v-dv*sole),c=h(x+dv*sole,v-dx*sole),d=h(x-dv*sole,v+dx*sole);
 return most(most(m,most(a,b)),most(c,d))-least(least(m,least(a,b)),least(c,d));
}
// The nearest place with a whole hoof of even ground, along his way, up to half a metre off. `high` is
// where the hoof is now and `time` how long it has left: a place it cannot reach any more, up
// or down, is taken only if there is no other.
template<class H>inline Spot settle(const H&h,float x,float v,float dx,float dv,float high,float time){
 const float can=.8f*quickest*most(time,0)+.05f;Spot best{x,v,h(x,v),0};float cost=1e9f;
 for(int i=0;i<=20;i++){
  const float off=(float)((i+1)/2)*.05f*(i&1?1.f:-1.f),X=x+dx*off,V_=v+dv*off,y=h(X,V_),bad=rough(h,X,V_,dx,dv),far=positive(y-high)-can;
  const float c=positive(off)+30*most(0,bad-.10f)+4*most(0,far);
  if(c<cost-1e-6f){cost=c;best={X,V_,y,off};}
 }
 return best;
}

struct Lift{float y,vy;};                   // the hoof over the course, metres and m/s
// One tick of a hoof in the air at (x,v), which moves over the ground with (ux,uv) m/s. `want`
// is how high the stride alone would have it over the ground it leaves and comes to.
template<class H>inline void over(Lift&l,const H&h,float x,float v,float ux,float uv,float want){
 // It looks a fifth of a second ahead: that is how long a hoof needs to come up a metre.
 float up=h(x,v),need=0;const float now=up;
 for(int i=1;i<=8;i++){
  const float t=.025f*(float)i,rise=h(x+ux*t,v+uv*t)+.07f-l.y;
  // The even speed that brings it up there in time, with something left for the start.
  if(rise>0&&h(x+ux*t,v+uv*t)>now+.05f)need=most(need,rise/most(t-.012f,.012f));
 }
 float goes=within((most(want,up+(need>0?.03f:0))-l.y)*24,-quickest,quickest);
 goes=least(most(goes,need),quickest);
 const float a=within((goes-l.vy)/dt,-strongest,strongest);
 l.vy=within(l.vy+a*dt,-quickest,quickest);l.y+=l.vy*dt;
 // The ground is hard. But a hoof that is too late goes up its face and does not leap.
 up=h(x+ux*dt,v+uv*dt);
 if(l.y<up){const float to=least(up-l.y,quickest*dt-most(0,l.vy*dt));l.y+=most(0,to);l.vy=most(l.vy,0);}
}

// Forehand and quarters: how far each has sunk into its legs, metres, and how fast.
struct Trunk{float fore,foreV,hind,hindV,load;}; // load: on both forelegs together, in weights of the whole horse
// He comes down: `hard` m/s downwards on the forelegs. The hind legs land a little later and take less.
inline void hits(Trunk&t,float hard){t.foreV+=hard*.62f;t.hindV+=hard*.18f;}
// One tick. `rear` is the share of the weight behind. Rest is 0: the legs are already as
// bent as his weight bends them.
inline void sink(Trunk&t,float rear){
 constexpr float soft=190,rub=17,floor_=.26f; // 1/s2, 1/s, metres after which the joints are at their end
 const auto leg=[&](float&y,float&v,float stiff){
  // The farther it is bent the harder it gets.
  const float push=stiff*y*(1+5.f*most(0,y)/floor_)+rub*v;v-=push*dt;y+=v*dt;
  if(y>floor_){y=floor_;v=least(v,0);}return push;
 };
 const float f=leg(t.fore,t.foreV,soft);leg(t.hind,t.hindV,soft*1.15f);
 t.load=most(0,(1-rear)*(1+f/g));
}
}
