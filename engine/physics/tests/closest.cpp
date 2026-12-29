#include "physics/tests/check.h"
#include "physics/tests/some.h"
#include "physics/narrow/closest.h"
namespace eq::phys{
// How far the outsides are apart if one looks along n: never more than they really are.
static f32 along(const Shape&a,const Shape&b,const Pose&rel,V3 n){
 return dot(n,rel*farthest(b,unturn(rel.q,-n)))-b.round-dot(n,farthest(a,n))-a.round;
}
TEST("shapes: hulls are closed, hold their points and weigh what they should"){
 Chance c(11);
 V3 cube[27],s;i32 n=0;for(i32 i=-1;i<2;i++)for(i32 j=-1;j<2;j++)for(i32 k=-1;k<2;k++)cube[n++]={i*.5f+3,j*.25f,k*1.f};
 Hull h{};IS(wrap(cube,n,h,s));IS(h.points==8);IS(h.faces==6);IS(h.edges==12);NEAR(h.volume,1,1e-5);NEAR(s.x,3,1e-5);
 const Mass a=massOf(hull(&h),2),b=massOf(box({.5f,.25f,1}),2);NEAR(a.kg,b.kg,1e-4);
 {const M3 r=matrix(a.axes),i=r*diagonal(a.inertia)*flip(r);NEAR(i.a.x,b.inertia.x,1e-3);NEAR(i.b.y,b.inertia.y,1e-3);NEAR(i.c.z,b.inertia.z,1e-3);NEAR(i.a.y,0,1e-4);}
 for(i32 k=0;k<300;k++){
  V3 p[48];const i32 m=6+c.below(42);for(i32 i=0;i<m;i++)p[i]=some::spot(c,1);
  if(!IS(wrap(p,m,h,s)))continue;
  for(i32 i=0;i<m;i++)for(i32 f=0;f<h.faces;f++)IS(dot(h.face[f].n,p[i]-s)<=h.face[f].d+.002f);
  IS(h.points-h.edges+h.faces==2);
 }
 // The mass of a hull by counting grains.
 const Hull r=some::stone(c,.5f);i32 in=0;const i32 all=200000;V3 q{0,0,0};const V3 d=r.box.hi-r.box.lo;
 for(i32 i=0;i<all;i++){const V3 p=r.box.lo+mul(d,{c.unit(),c.unit(),c.unit()});bool ok=true;for(i32 f=0;f<r.faces&&ok;f++)ok=dot(r.face[f].n,p)<=r.face[f].d;if(ok){in++;q+=p;}}
 NEAR((f32)in/all*d.x*d.y*d.z/r.volume,1,.01);NEAR(size(q/(f32)in),0,.004);
}
TEST("shapes: a heap of parts weighs like the whole"){
 Heavy h;h.add(massOf(box({.5f,.5f,.5f}),1),{{.5f,0,0},still});h.add(massOf(box({.5f,.5f,.5f}),1),{{-.5f,0,0},about({1,0,0},pi/2)});
 const Mass m=h.done(),w=massOf(box({1,.5f,.5f}),1);NEAR(m.kg,w.kg,1e-5);const M3 r=matrix(m.axes),i=r*diagonal(m.inertia)*flip(r);NEAR(i.a.x,w.inertia.x,1e-5);NEAR(i.b.y,w.inertia.y,1e-5);NEAR(i.c.z,w.inertia.z,1e-5);
}
TEST("closest: apart, both bounds agree"){
 Chance c(21);Hull h[6];for(auto&q:h)q=some::stone(c,.5f);i32 rounds=0,n=0,most_=0;
 for(i32 i=0;i<60000;i++){
  const Shape a=some::shape(c,h,6),b=some::shape(c,h,6);const Pose rel{some::spot(c,3),some::turning(c)};const Closest o=closest(a,b,rel);rounds+=o.rounds;n++;most_=most(most_,o.rounds);
  if(o.deep||o.gap<1e-3f)continue;
  // The points are that far apart, and nothing lies between the two planes: so it is the nearest distance.
  NEAR(apart(o.a,o.b),o.gap,1e-4*(1+o.gap));NEAR(along(a,b,rel,o.n),o.gap,6e-4*(1+o.gap));NEAR(size(o.n),1,1e-5);
 }
 std::printf("       %.1f rounds on average, %d at most\n",(double)rounds/n,most_);
}
TEST("closest: inside each other, boxes and hulls against every axis there is"){
 Chance c(22);Hull h[4];for(auto&q:h)q=some::stone(c,.5f,10);i32 deep=0;double worst=0;
 for(i32 i=0;i<4000;i++){
  Shape a=hull(h+c.below(4)),b=hull(h+c.below(4));const Pose rel{some::spot(c,.6f),some::turning(c)};const Closest o=closest(a,b,rel);
  const Hull&A=*a.as.hull;const Hull&B=*b.as.hull;f32 best=-huge;const M3 m=matrix(rel.q);
  for(i32 f=0;f<A.faces;f++)best=most(best,along(a,b,rel,A.face[f].n));for(i32 f=0;f<B.faces;f++)best=most(best,along(a,b,rel,-(m*B.face[f].n)));
  for(i32 e=0;e<A.edges;e++)for(i32 g=0;g<B.edges;g++){const V3 x=cross(A.point[A.edge[e].b]-A.point[A.edge[e].a],m*(B.point[B.edge[g].b]-B.point[B.edge[g].a]));if(size2(x)<1e-8f)continue;const V3 u=unit(x);best=most(best,most(along(a,b,rel,u),along(a,b,rel,-u)));}
  if(best>-.002f)continue;deep++;
  worst=most<double>(worst,positive(o.gap-best));NEAR(o.gap,best,2e-3);NEAR(along(a,b,rel,o.n),o.gap,2e-3);NEAR(dot(o.a-o.b,o.n),-o.gap,1e-3);
 }
 IS(deep>800);std::printf("       %d overlapping, at most %.2g m off\n",deep,worst);
}
TEST("closest: inside each other, round things"){
 Chance c(23);
 for(i32 i=0;i<20000;i++){
  Hull h[1];h[0]=i%500?Hull{}:Hull{};Shape s[2];for(auto&q:s){q=some::shape(c,h,1);while(q.kind==Kind::Hull)q=some::shape(c,h,1);}
  const Pose rel{some::spot(c,.4f),some::turning(c)};const Closest o=closest(s[0],s[1],rel);if(o.gap>-.001f)continue;
  // No other way that is tried here is shorter.
  f32 best=-huge;for(i32 k=0;k<60;k++)best=most(best,along(s[0],s[1],rel,some::way(c)));
  for(i32 k=0;k<40;k++)best=most(best,along(s[0],s[1],rel,unit(o.n+some::spot(c,.05f))));
  IS(best<=o.gap+.004f);NEAR(along(s[0],s[1],rel,o.n),o.gap,4e-3);
 }
}
TEST("closest: a shape that comes, and a ray"){
 Chance c(24);Hull h[4];for(auto&q:h)q=some::stone(c,.5f);i32 hits=0,rays=0;
 for(i32 i=0;i<20000;i++){
  const Shape a=some::shape(c,h,4),b=some::shape(c,h,4);const Pose rel{some::way(c)*c.between(2.5f,6),some::turning(c)};const V3 d=some::spot(c,1)-rel.p*c.between(.5f,1.5f);
  const Struck s=cast(a,b,rel,d);
  if(s.hit&&!s.began){hits++;Pose at=rel;at.p+=d*s.t;NEAR(closest(a,b,at).gap,0,6e-4);IS(dot(s.n,d)<1e-5f);for(i32 k=1;k<8;k++){at.p=rel.p+d*(s.t*k/8);IS(closest(a,b,at).gap>-1e-4f);}}
  else if(!s.hit)for(i32 k=0;k<=8;k++){Pose at=rel;at.p+=d*(k/8.f);IS(closest(a,b,at).gap>-1e-4f);}
  const Struck r=ray(a,rel.p,d),q=cast(a,ball(1e-4f),{rel.p,still},d);
  if(r.hit!=q.hit){f32 g=huge;for(i32 k=0;k<=400;k++)g=least(g,closest(a,ball(0),{rel.p+d*(k/400.f),still}).gap);IS(g<.02f);}
  else if(r.hit){rays++;NEAR(r.t*size(d),q.t*size(d),.012);}
 }
 IS(hits>4000);IS(rays>2000);
}
TEST("closest: a pole that turns through a thin rail is found on the way"){
 const Shape p=pole(1.8f,.05f),rail=box({.01f,.01f,2});
 const Sweep a{{{0,0,0},still},{{0,0,0},still},{0,0,0}},b{{{0,1.2f,0},about({0,0,1},.9f)},{{0,1.2f,0},about({0,0,1},-.9f)},{0,0,0}};
 const Impact i=impact(rail,a,p,b,.005f,.002f);IS(!i.hit);
 const Sweep c{{{1,.6f,0},about({0,0,1},.9f)},{{1,.2f,0},about({0,0,1},-.9f)},{0,0,0}};const Impact j=impact(rail,a,p,c,.005f,.002f);
 IS(j.hit);IS(j.t>0&&j.t<1);IS(closest(rail,p,c.at(j.t)).gap<.008f);
}
TEST("what lies right against a thing is let go, but not into it and not through it"){
 const Shape block=box({.5f,.5f,.5f},0),pole=capsule(1,.02f);const V3 o{0,0,0};const Pose at{{0,0,0},still};const Sweep a{at,at,o};
 const auto go=[&](f32 y){return impact(block,a,pole,Sweep{{{0,.5215f,0},still},{{0,y,0},still},o},.001f,.001f);};
 IS(!go(.56f).hit);IS(!go(.5215f).hit);IS(go(.5f).hit);IS(go(.5f).t==0);IS(go(-.7f).hit);IS(go(-.7f).t==0);
}
}
