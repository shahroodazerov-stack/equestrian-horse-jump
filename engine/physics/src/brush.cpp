#include "physics/fence/brush.h"
namespace eq::phys{
void grow(Brush&b,const BrushPlan&p){b={};b.plan=p;}
bool lean(Brush&b,V3 from,V3 to,f32 round,V3 va,V3 vb,V3*force,V3*at,f32 dt){
 const BrushPlan&p=b.plan;*force={0,0,0};const V3 a=inside(p.at,from),c=inside(p.at,to);const f32 loose=p.high-p.firm;if(loose<=0||least(a.y,c.y)>p.high+round||most(a.y,c.y)<p.firm)return false;
 V3 sum{0,0,0},where{0,0,0};f32 all=0;constexpr i32 n=5;const f32 strip=p.wide/(f32)Brush::strips;
 for(i32 i=0;i<n;i++){
  const f32 t=((f32)i+.5f)/(f32)n;const V3 q=a+(c-a)*t,v=unturn(p.at.q,va+(vb-va)*t);const f32 up=(q.y-p.firm)/loose;if(up<=0||q.y>p.high+round||positive(q.x)>.5f*p.wide+round)continue;
  const f32 in=.5f*p.deep+round-q.z;if(in<=0||q.z<-.5f*p.deep-1.2f*loose)continue;
  // Twigs that are bent over farther than they are long slip off, and he is through.
  const f32 high=most(.25f,least(up,1.f)),want=.6f*in/high;if(want>1.15f*loose)continue;
  // The strips under the round of the bar, each by its share.
  const i32 lo=(i32)within((q.x-round+.5f*p.wide)/strip,0.f,(f32)(Brush::strips-1)),hi=(i32)within((q.x+round+.5f*p.wide)/strip,0.f,(f32)(Brush::strips-1));
  for(i32 k=lo;k<=hi;k++){
   const f32 had=b.lean[k];if(want>had){b.speed[k]=(want-had)/dt;b.lean[k]=want;}b.pressed[k]=1;b.awake=true;
   const f32 pushes=(p.stiff*b.lean[k]+p.damped*within(b.speed[k],0.f,9.f))*strip/high/(f32)n;V3 f{0,0,pushes};
   // They drag along whatever goes up or down through them.
   const f32 l=root(v.x*v.x+v.y*v.y);if(l>1e-3f){f.x-=.25f*pushes*v.x/l;f.y-=.25f*pushes*v.y/l;}sum+=f;where+=q*pushes;all+=pushes;
  }
 }
 if(all<=0)return false;*force=turn(p.at.q,sum);*at=p.at*(where*(1/all));return true;
}
void settle(Brush&b,f32 dt){
 if(!b.awake)return;bool any=false;constexpr f32 o=tau*2.4f,z=.16f;
 for(i32 k=0;k<Brush::strips;k++){
  if(b.pressed[k]>0){b.pressed[k]=0;any=true;continue;}
  // Let go it swings back, past the upright and a little to and fro.
  b.speed[k]=(b.speed[k]-o*o*dt*b.lean[k])/(1+2*z*o*dt+o*o*dt*dt);b.lean[k]+=b.speed[k]*dt;if(positive(b.lean[k])<1e-3f&&positive(b.speed[k])<1e-2f)b.lean[k]=b.speed[k]=0;else any=true;
 }
 b.awake=any;
}
}
