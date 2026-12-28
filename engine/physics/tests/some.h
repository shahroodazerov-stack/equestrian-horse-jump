// Shapes and places by chance, the same ones on every computer.
#pragma once
#include "../geometry/shape.h"
namespace some{
using namespace eq::phys;
inline V3 way(Chance&c){for(;;){const V3 v{c.between(-1,1),c.between(-1,1),c.between(-1,1)};const f32 l=size2(v);if(l>.01f&&l<1)return v/root(l);}}
inline Quat turning(Chance&c){return about(way(c),c.between(-pi,pi));}
inline V3 spot(Chance&c,f32 r){return {c.between(-r,r),c.between(-r,r),c.between(-r,r)};}
inline Hull stone(Chance&c,f32 r,i32 n=24){Hull h{};V3 p[64],s;for(;;){for(i32 i=0;i<n;i++)p[i]=mul(way(c)*r*c.between(.6f,1),{1,.8f,1.3f});if(wrap(p,n,h,s))return h;}}
inline Shape shape(Chance&c,const Hull*h,i32 hulls){
 switch(c.below(5)){
  case 0:return ball(c.between(.02f,.4f));
  case 1:return capsule(c.between(.05f,1.8f),c.between(.02f,.3f));
  case 2:return pole(c.between(.05f,1.8f),c.between(.03f,.3f));
  case 3:return box({c.between(.02f,1),c.between(.02f,1),c.between(.02f,1)});
  default:return hull(h+c.below(hulls));
 }
}
}
