#include "physics/fence/water.h"
namespace eq::phys{
// Every shape is cut across its longest side. A slice is a disc or a plate that stands more or less upright, and how
// much of it is under the surface follows from its own height.
constexpr i32 slices=8;
struct Slice{V3 at;f32 volume,area,face;};// m3 and m2 under water, and what the water meets when it is pushed through
template<class F>static void cut(const Shape&s,const Pose&at,f32 level,F&&give){
 if(s.kind==Kind::Ball){
  const f32 r=s.round,h=within(level-(at.p.y-r),0.f,2*r);if(h<=0)return;const f32 v=pi*h*h*(r-h/3);
  // The middle of a cap of height h lies this far below the middle of the ball.
  const f32 off=3*square(2*r-h)/(4*(3*r-h));give(Slice{at.p-V3{0,off,0},v,pi*h*(2*r-h),h*2*r*.785f});return;
 }
 const M3 m=matrix(at.q);const bool round=s.kind==Kind::Capsule||s.kind==Kind::Pole;V3 h=s.kind==Kind::Hull?half(s.as.hull->box):s.half;const f32 r=s.kind==Kind::Capsule?s.round:s.half.y;if(round)h={h.x+(s.kind==Kind::Capsule?.5f*r:0),r,r};
 const i32 k=h.x>=h.y&&h.x>=h.z?0:h.y>=h.z?1:2;const V3*c=&m.a;const V3 along=c[k];const f32 L=h[k];
 const i32 a=(k+1)%3,b=(k+2)%3;const f32 whole=volumeOf(s)/(f32)slices,step=2*L/(f32)slices;
 // Half the height of a slice as it stands in the water.
 const f32 tip=positive(along.y)*.5f*step,rise=(round?r*root(most(0.f,1-along.y*along.y)):positive(c[a].y)*h[a]+positive(c[b].y)*h[b])+tip;
 const f32 wide=round?2*r:2*root(h[a]*h[b]);
 for(i32 i=0;i<slices;i++){
  V3 p=at.p+along*(-L+step*((f32)i+.5f));const f32 u=(level-(p.y-rise))/(2*rise);if(u<=0)continue;f32 share=u<1?u:1,middle=0;
  if(u<1){if(round&&tip<.3f*r){// a disc: the area under a chord
    const f32 y=2*u-1,q=root(most(0.f,1-y*y));share=(arctan(y,q)+y*q+.5f*pi)/pi;}middle=-rise*(1-u);}
  p.y+=middle;give(Slice{p,whole*share,share<1?step*wide*root(most(0.f,1-square(2*u-1))):0,step*wide*least(1.f,u)});
 }
}
Under under(const Shape&s,const Pose&at,f32 level){Under o{};cut(s,at,level,[&](const Slice&k){o.litres+=k.volume;o.area+=k.area;o.middle+=k.at*k.volume;});if(o.litres>0)o.middle*=1/o.litres;o.litres*=1000;return o;}
i32 soak(World&w,const Pool*pool,i32 pools,f32 dt,f32*had,Splash*out,i32 room){
 i32 n=0;const f32 g=size(w.h->rules.gravity);
 for(i32 i=0;i<w.h->bodyTop;i++){
  const Body&b=w.body[i];if(!b.used||b.role==Role::Fixed||b.nest!=none)continue;f32 wet=0;V3 where{0,0,0};
  for(i32 k=0;k<pools;k++){
   const Pool&q=pool[k];const V3 near_=least(most(b.c,q.box.lo),q.box.hi);if(size2(near_-b.c)>square(b.far))continue;const f32 level=q.box.hi.y;
   for(i32 e=b.parts;e!=none;e=w.part[e].next){
    const Part&p=w.part[e];if(hollow(p.shape)||p.feels)continue;
    cut(p.shape,b.at*p.local,level,[&](const Slice&s){
     if(s.at.x<q.box.lo.x||s.at.x>q.box.hi.x||s.at.z<q.box.lo.z||s.at.z>q.box.hi.z||s.at.y<q.box.lo.y)return;
     wet+=s.volume*1000;where+=s.at*(s.volume*1000);if(b.im<=0)return;
     const V3 v=w.speedAt(i,s.at);const f32 fast=size(v);
     // The drag of a bluff thing, and a little that is there however slowly it goes. It may stop a slice and not turn it round.
     const f32 drag=.5f*q.weight*s.face*fast+.8f*q.weight*s.volume,most_=.5f*s.volume/most(1e-9f,wet*.001f+s.volume)/(b.im*dt);
     w.pushOn(i,s.at,V3{0,q.weight*g*s.volume,0}-v*least(drag,most_));
    });
   }
  }
  const f32 more=wet-had[i];had[i]=wet;if(more<=0||wet<=0)continue;
  const V3 p=where*(1/wet),v=w.speedAt(i,p);const f32 fast=size(v);
  // What it pushes aside in this step had to be brought to its own speed.
  if(b.im>0&&fast>.05f)w.push(i,p,v*-least(.5f*more,.3f/b.im));
  if(fast>.5f&&more>.02f&&n<room){V3 at=p;for(i32 k=0;k<pools;k++)if(p.x>=pool[k].box.lo.x&&p.x<=pool[k].box.hi.x&&p.z>=pool[k].box.lo.z&&p.z<=pool[k].box.hi.z)at.y=pool[k].box.hi.y;out[n++]={at,v,more,i};}
 }
 return n;
}
V3 wade(const Pool&p,V3 a,V3 b,f32 round,V3 va,V3 vb,V3*at){
 // The piece of the bar that is under the surface and inside of the pool.
 if(a.y>b.y){swap(a,b);swap(va,vb);}const f32 level=p.box.hi.y;*at=a;if(a.y>=level||a.x<p.box.lo.x||a.x>p.box.hi.x||a.z<p.box.lo.z||a.z>p.box.hi.z)return {0,0,0};
 const f32 t=b.y>level?(level-a.y)/most(1e-6f,b.y-a.y):1,l=size(b-a)*t;const V3 v=va+(vb-va)*(.5f*t),x=l>1e-6f?unit(b-a):V3{0,1,0};*at=a+(b-a)*(.5f*t);
 // Across the bar it is a cylinder, along it only its skin rubs.
 const V3 along=x*dot(v,x),across=v-along;return across*(-.5f*p.weight*1.f*2*round*l*size(across))+along*(-.5f*p.weight*.02f*tau*round*l*size(along))+V3{0,p.weight*9.81f*pi*round*round*l,0};
}
}
