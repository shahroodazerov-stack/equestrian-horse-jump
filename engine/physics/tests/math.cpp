#include "check.h"
#include "some.h"
#include "../math/wide.h"
#include <cmath>
using namespace eq::phys;
TEST("math: own sine, arcs, powers against the C library"){
 double s=0,t=0,e=0,l=0,as=0;
 for(int i=-20000;i<=20000;i++){
  const f32 x=(f32)i*.0031f;s=std::fmax(s,std::fmax(std::fabs(sine(x)-std::sin((double)x)),std::fabs(cosine(x)-std::cos((double)x))));
  const f32 y=(f32)i*.0017f-3;t=std::fmax(t,std::fabs(arctan(y,x)-std::atan2((double)y,(double)x)));
  const f32 q=(f32)i*.002f;e=std::fmax(e,std::fabs(power_e(q)/std::exp((double)q)-1));
  if(i>0){const f32 p=(f32)i*.01f;l=std::fmax(l,std::fabs(log_e(p)-std::log((double)p))/std::fmax(1,std::fabs(std::log((double)p))));}
  const f32 u=(f32)i/20000;as=std::fmax(as,std::fabs(arcsin(u)-std::asin((double)u)));
 }
 IS(s<4e-7);IS(t<6e-7);IS(e<4e-7);IS(l<4e-7);IS(as<4e-4);
}
TEST("math: turns and matrices say the same"){
 Chance c(7);
 for(int i=0;i<3000;i++){
  const Quat q=some::turning(c),r=some::turning(c);const V3 v=some::spot(c,3);
  NEAR(apart(turn(q,v),matrix(q)*v),0,3e-6);NEAR(apart(turn(q*r,v),turn(q,turn(r,v))),0,4e-6);NEAR(apart(unturn(q,turn(q,v)),v),0,6e-6);
  NEAR(positive(dot(quat(matrix(q)),q)),1,2e-6);
  const V3 w=asVector(q);NEAR(positive(dot(about(unit(w),size(w)),q)),1,2e-6);
  const V3 a=some::way(c),b=some::way(c);NEAR(apart(turn(between(a,b),a),b),0,3e-5);
  V3 s,t;beside(a,s,t);NEAR(dot(a,s),0,1e-6);NEAR(dot(a,t),0,1e-6);NEAR(apart(cross(s,t),a),0,2e-6);
  M3 m{some::spot(c,2),some::spot(c,2),some::spot(c,2)};if(positive(determinant(m))>.5f){NEAR(apart(m*solve(m,v),v),0,2e-4);NEAR(apart(inverse(m)*(m*v),v),0,2e-4);}
  const V3 d{c.between(.1f,4),c.between(.1f,4),c.between(.1f,4)};const M3 n=matrix(q),sym=n*diagonal(d)*flip(n);V3 e;Quat ax;principal(sym,e,ax);
  const M3 x=matrix(ax),again=x*diagonal(e)*flip(x);NEAR(size(again.a-sym.a)+size(again.b-sym.b)+size(again.c-sym.c),0,3e-5);
 }
}
TEST("math: four at a time gives the bits of one at a time"){
 Chance c(3);
 for(int i=0;i<4000;i++){
  f32 a[4],b[4],r[4];for(int k=0;k<4;k++){a[k]=c.between(-9,9);b[k]=c.between(-9,9);if(c.below(9)==0)b[k]=a[k];}
  const F4 x=load(a),y=load(b);
  const auto same=[&](F4 v,auto f){store(r,v);for(int k=0;k<4;k++){const f32 w=f(a[k],b[k]);IS(std::memcmp(&w,&r[k],4)==0);}};
  same(x+y,[](f32 p,f32 q){return p+q;});same(x-y,[](f32 p,f32 q){return p-q;});same(x*y,[](f32 p,f32 q){return p*q;});same(x/y,[](f32 p,f32 q){return p/q;});
  same(least(x,y),[](f32 p,f32 q){return least(p,q);});same(most(x,y),[](f32 p,f32 q){return most(p,q);});same(positive(x),[](f32 p,f32){return positive(p);});
  same(root(positive(x)),[](f32 p,f32){return root(positive(p));});same(pick(x<y,x,y),[](f32 p,f32 q){return p<q?p:q;});
  int m=0;for(int k=0;k<4;k++)m|=(a[k]<=b[k])<<k;IS(bits(x<=y)==m);
 }
 F4 p=four(0,1,2,3),q=four(4,5,6,7),r=four(8,9,10,11),s=four(12,13,14,15);cross4(p,q,r,s);f32 o[4];store(o,q);IS(o[0]==1&&o[1]==5&&o[2]==9&&o[3]==13);store(o,s);IS(o[0]==3&&o[3]==15);store(o,p);IS(o[1]==4&&o[2]==8);store(o,r);IS(o[0]==2&&o[3]==14);
}
