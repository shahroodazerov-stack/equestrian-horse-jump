// Leather that hangs: a rein between hand and bit, the loop behind the hands, a stirrup
// that the foot has lost. It has weight, does not stretch, bends only so far, lies on the
// horse and slides over him, and it lags behind when the horse goes on without it. What
// hangs at its free end, the iron, is heavier and swings, and one hears it knock.
// Places as in tail.h: x ahead, y up, z to his right, metres from the point on the ground
// below him, in his own frame, which moves and turns.
#pragma once
#include "solid.h"
#include "tail.h"
namespace strap{
using namespace solid;using tail::Round;
constexpr int most_points=24,balls=8;
struct In{
 V a,b;                            // where it is held. b counts only if `held`
 V went;                           // how far the horse has gone since the last call, in his frame of now
 float c,s;                        // cosine and sine of the angle he has turned to the right since then
 V wind;                           // the air over the ground, m/s, in his frame
 float length,weight,iron,stiff,half; // m, kg for a metre, kg at the free end, 0 soft to 1 a new thick strap, m
 int points,held;
 Round round[balls];int rounds;
};
struct Strap{
 V p[most_points],v[most_points],a,b;float length;Round round[balls];int rounds,points,alive;
 float tight;                      // newtons at a, 0 while it hangs loose
 float snap;                       // m/s with which it came tight in this call
 float knock;                      // m/s with which the iron met something
};
// Laid out in a curve that is as long as it is, or straight down.
inline void hang(Strap&t,const In&in){
 t={};t.points=in.points<3?3:in.points>most_points?most_points:in.points;const int n=t.points-1;
 const V d=in.b-in.a;const float far=size(d),slack=in.held&&far<in.length?root(.375f*far*(in.length-far)+.02f*(in.length-far)*(in.length-far)):0;
 for(int j=0;j<=n;j++){
  const float f=(float)j/(float)n;
  t.p[j]=in.held?in.a+d*f+V{0,-4*slack*f*(1-f),0}:in.a+V{0,-in.length*f,0};
 }
 t.a=in.a;t.b=in.b;t.length=in.length;t.rounds=in.rounds;for(int i=0;i<in.rounds&&i<balls;i++)t.round[i]=in.round[i];t.alive=1;
}
inline void step(Strap&t,const In&in,int ticks){
 if(!t.alive||t.points!=(in.points<3?3:in.points>most_points?most_points:in.points)||ticks<1){hang(t,in);if(ticks<1)return;}
 constexpr int parts=8;constexpr float h=1.f/(120*parts),g=9.81f;
 const int n=ticks*parts,last=t.points-1,rounds=in.rounds<balls?in.rounds:balls;const float one=1/(float)n;
 const auto turn=[&](V a){return V{a.x*in.c+a.z*in.s,a.y,a.z*in.c-a.x*in.s};};
 for(int j=0;j<=last;j++){t.v[j]=turn(t.v[j]);t.p[j]=turn(t.p[j]);}
 const V a0=turn(t.a),b0=turn(t.b);Round was[balls];
 for(int i=0;i<rounds;i++)was[i]=i<t.rounds?Round{turn(t.round[i].a),turn(t.round[i].b),t.round[i].half}:Round{in.round[i].a+in.went,in.round[i].b+in.went,in.round[i].half};
 // One over the mass of each point. The ends that are held do not move by themselves.
 const float own=in.weight*in.length/(float)last;float im[most_points];
 for(int j=0;j<=last;j++)im[j]=1/most(own,1e-4f);
 im[0]=0;im[last]=in.held?0:1/(own*.5f+in.iron);
 const float before_=t.length;t.snap=t.knock=0;float pull=0;
 const V horse=in.went*(120.f/(float)ticks);
 for(int k=1;k<=n;k++){
  const float w=(float)k*one,link=(before_+(in.length-before_)*w)/(float)last;
  const auto mix=[&](V a,V b){return a+(b+in.went-a)*w;};
  Round now[balls];for(int i=0;i<rounds;i++)now[i]={mix(was[i].a,in.round[i].a),mix(was[i].b,in.round[i].b),in.round[i].half};
  V before[most_points];
  for(int j=0;j<=last;j++){
   V&p=t.p[j],&v=t.v[j];before[j]=p;
   if(j==0){p=mix(a0,in.a);continue;}
   if(j==last&&in.held){p=mix(b0,in.b);continue;}
   // The air holds the strap, hardly the iron. The buckles rub a little.
   const V u=in.wind-v;const float air=(j==last?.02f:.03f/most(in.weight,.02f)*.02f)*size(u)+.15f;
   v=v+u*(air*h/(1+air*h));v=v+(horse-v)*(.9f*h);v.y-=g*h;p=p+v*h;
  }
  bool met[most_points]={};
  // Stiff against a bend: three points that want to lie in one line.
  const float firm=.004f+.10f*in.stiff;
  for(int j=1;j<last;j++){
   const float m=im[j-1]+4*im[j]+im[j+1];if(m<=0)continue;
   const V c=(t.p[j-1]-t.p[j]*2+t.p[j+1])*(firm*4/m);
   t.p[j-1]=t.p[j-1]-c*im[j-1];t.p[j]=t.p[j]+c*(2*im[j]);t.p[j+1]=t.p[j+1]-c*im[j+1];
  }
  float force=0;
  for(int pass=0;pass<6;pass++){
   for(int q=0;q<last;q++){
    // From both ends in turn, or the pull would arrive later at one of them.
    const int j=pass&1?last-1-q:q;const V d=t.p[j+1]-t.p[j];const float l=size(d),m=im[j]+im[j+1];
    if(l<1e-6f||m<=0)continue;
    const V c=d*((l-link)/(l*m));
    t.p[j]=t.p[j]+c*im[j];t.p[j+1]=t.p[j+1]-c*im[j+1];if(j==0)force+=(l-link)/m;
   }
   for(int j=1;j<=last-(in.held?1:0);j++)for(int i=0;i<rounds;i++){bool hit;const V at=tail::out(now[i],t.p[j],j==last?in.half*2.2f:in.half,hit);if(hit){t.p[j]=at;met[j]=true;}}
  }
  // The iron is much heavier than the leather. What it still draws out is taken in again.
  if(!in.held)for(int j=1;j<=last;j++){const V d=t.p[j]-t.p[j-1];const float l=size(d);if(l>link*1.004f)t.p[j]=t.p[j-1]+d*(link*1.004f/l);}
  pull+=most(0,force)/(h*h)*one;
  for(int j=0;j<=last;j++){
   V v=(t.p[j]-before[j])*(1/h);
   if(met[j]){
    // What lies on him goes along with him; how hard the iron came is for the ear.
    if(j==last){const float hit=size(v-t.v[j]);if(hit>t.knock)t.knock=hit;}
    v=v+(horse-v)*.03f;
   }
   const float l=size(v);if(l>30)v=v*(30/l);t.v[j]=v;
  }
  // Leather rubs in itself as it bends: the tremble goes out of it, the swing stays.
  V left=t.v[0];for(int j=1;j<last;j++){const V v=t.v[j];t.v[j]=v+((left+t.v[j+1])*.5f-v)*.12f;left=v;}
 }
 // Loose or not: a strap whose ends are as far apart as it is long.
 if(in.held){
  const float far=size(in.b-in.a),wasFar=size(t.b-t.a);
  if(far>=in.length*.995f&&wasFar<t.length*.995f)t.snap=most(0,((far-wasFar)-(in.length-t.length))*120/(float)ticks);
 }
 t.tight=pull;
 for(int j=0;j<=last;j++)t.p[j]=t.p[j]-in.went;
 t.a=in.a;t.b=in.b;t.length=in.length;t.rounds=rounds;for(int i=0;i<rounds;i++)t.round[i]=in.round[i];
}
}
