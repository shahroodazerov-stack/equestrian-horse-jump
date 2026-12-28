#include "physics/tests/check.h"
#include "physics/tests/some.h"
#include "physics/narrow/manifold.h"
#include <vector>
namespace eq::phys{
TEST("touch: a box on a box has the four corners it stands on"){
 Patch p;touch(box({2,.5f,2}),box({.5f,.5f,.25f}),{{.3f,.99f,-.2f},about({0,1,0},.4f)},.02f,p);IS(p.count==4);NEAR(p.n.y,1,1e-4);V3 m{0,0,0};for(i32 i=0;i<p.count;i++){NEAR(p.at[i].gap,-.01f,1e-3);m+=p.at[i].p*.25f;}NEAR(m.x,.3f,2e-3);NEAR(m.z,-.2f,2e-3);
}
TEST("touch: a pole along, across and on end"){
 Patch p;touch(box({2,.5f,2}),pole(1.5f,.05f),{{0,.548f,0},about({0,1,0},.7f)},.02f,p);IS(p.count==2);NEAR(apart(p.at[0].p,p.at[1].p),3,1e-3);NEAR(p.at[0].gap,-.002f,2e-4);
 touch(pole(1.5f,.05f),pole(1.5f,.05f),{{0,.099f,0},about({0,1,0},.7f)},.02f,p);IS(p.count==1);NEAR(size(p.at[0].p-V3{0,.0495f,0}),0,1e-3);
 touch(pole(1.5f,.05f),pole(1.5f,.05f),{{.5f,.099f,0},still},.02f,p);IS(p.count==2);NEAR(apart(p.at[0].p,p.at[1].p),2.5f,1e-2);
 touch(box({2,.5f,2}),pole(.2f,.1f),{{0,.699f,0},about({0,0,1},pi/2)},.02f,p);IS(p.count==4);for(i32 i=0;i<4;i++)NEAR(p.at[i].gap,-.001f,1e-4);
}
TEST("touch: no place is deeper than the shapes are, whatever they are"){
 Chance c(41);Hull h[6];for(auto&q:h)q=some::stone(c,.5f);i32 n=0,four=0;
 for(i32 i=0;i<40000;i++){
  const Shape a=some::shape(c,h,6),b=some::shape(c,h,6);const Pose rel{some::spot(c,1.5f),some::turning(c)};const Closest q=closest(a,b,rel);if(q.gap<-.1f)continue;Patch p;touch(a,b,rel,.02f,p);
  if(q.gap>.0205f)IS(p.count==0);if(q.gap>.0195f)continue;n++;
  if(!IS(p.count>0))continue;f32 best=huge;four+=p.count>2;
  for(i32 k=0;k<p.count;k++){best=least(best,p.at[k].gap);
   // Half the gap to each side of it are the two outsides.
   const V3 x=p.at[k].p;const Shape dot_=ball(0);if(q.gap>0){NEAR(closest(a,dot_,{x,still}).gap,.5f*p.at[k].gap,.02);}}
  NEAR(best,q.gap,.012);
 }
 std::printf("       %d touches, %d with three or four places\n",n,four);
}
TEST("touch: a ball and a box feel no seams in flat land"){
 std::vector<f32> h(40*40,0.f);Land l;l.height=h.data();l.wide=l.deep=40;l.step=.5f;l.corner={-10,0,-10};l.bounds();const Shape g=land(&l);Chance c(42);
 for(i32 i=0;i<5000;i++){
  Patch p[4];const f32 y=c.between(-.02f,.01f);i32 n=touchHollow(g,ball(.3f),{{c.between(-8,8),.3f+y,c.between(-8,8)},still},.02f,p,4);IS(n==1);if(n==1){NEAR(p[0].n.y,1,1e-5);NEAR(p[0].at[0].gap,y,1e-4);}
  const V3 e{c.between(.1f,1),c.between(.1f,1),c.between(.1f,1)};n=touchHollow(g,box(e),{{c.between(-8,8),e.y+y,c.between(-8,8)},about({0,1,0},c.between(-3,3))},.02f,p,4);IS(n==1);if(n==1){IS(p[0].count==4);NEAR(p[0].n.y,1,1e-5);for(i32 k=0;k<p[0].count;k++)NEAR(p[0].at[k].gap,y,1e-3);}
 }
}
}
