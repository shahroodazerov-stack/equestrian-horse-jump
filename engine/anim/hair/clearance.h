// The room between the hind legs. Three tapered bars to a leg, thigh to hoof, in the frame of the
// back. Hair that comes near one is led round it to the inside, softly from two fingers away, so that
// no lock ever jumps. Four places at a time.
#pragma once
#include "../base/space.h"
namespace eq::anim{
// One bar: where it begins, which way it goes in the plane of the side view, and how thick it is.
struct Bar{float ax,ay,az,dx,dy,dz,inverse,radius,taper,side;};
constexpr int bars=6;
ANIM_INLINE F4 pass(const Bar*list,F4 x,F4 y,F4 z,F4 r){
 for(int i=0;i<bars;i++){
  const Bar&p=list[i];const F4 side=all(p.side);
  const I4 near=!(side*z<all(-.027f));if(!any(near))continue;
  const F4 dx=x-all(p.ax),dy=y-all(p.ay),t=clip4((dx*all(p.dx)+dy*all(p.dy))*all(p.inverse));
  const F4 across=side*(all(p.az)+all(p.dz)*t),extent=all(p.radius)+all(p.taper)*t+r+all(.012f);
  const F4 a=dx-t*all(p.dx),b=dy-t*all(p.dy),d2=a*a+b*b;
  // A parabola outside of the round section, and beyond it straight on: a circle would have an edge there.
  const F4 relief=pick(d2<=extent*extent,all(.45f)*d2/extent,all(.90f)*sqrt4(d2)-all(.45f)*extent);
  const F4 limit=max4(all(.014f),across-extent+relief),overlap=side*z-limit,soft=overlap+all(.019f);
  const F4 by=pick(overlap>all(.019f),overlap,soft*soft*all(1/.076f));
  z=pick(near&(overlap>all(-.019f)),z-side*by,z);
 }
 return z;
}
}
