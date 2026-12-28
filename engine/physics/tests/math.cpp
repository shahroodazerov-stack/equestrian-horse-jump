#include "physics/tests/check.h"
#include "physics/tests/some.h"
namespace eq::phys{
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
}
