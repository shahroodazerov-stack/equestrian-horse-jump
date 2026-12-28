#include "physics/tests/check.h"
#include "physics/field/stands.h"
#include "core/memory.h"
namespace eq::phys{
namespace{
bool same_(f32 a,f32 b){return positive(a-b)<1e-3f;}
// Whether a pair that keeps 40 cm away from every round thing gets from one place to the other in a straight line.
bool through(const Stands&s,f32 x0,f32 z0,f32 x1,f32 z1){for(i32 i=0;i<=400;i++){const f32 t=(f32)i/400;Round o;if(s.near(x0+(x1-x0)*t,z0+(z1-z0)*t,.4f,&o,1))return false;}return true;}
void wall(Stands&s,V3 a,V3 b,f32 up){const V3 h{0,up,0};s.surface(a,b,b+h);s.surface(a,b+h,a+h);}
}
TEST("stands: nobody slips through a wall, whichever way it runs, and a door in it stays open"){
 for(i32 k=0;k<12;k++){Stands s(memory::heap(MemTag::Physics));const f32 a=.26f*(f32)k,c=cosine(a),d=sine(a);wall(s,{-15*c,0,-15*d},{-1.4f*c,0,-1.4f*d},2.5f);wall(s,{1.4f*c,0,1.4f*d},{15*c,0,15*d},2.5f);s.finish();
  for(f32 t=-14;t<=14;t+=.1f)if(positive(t)>2)IS(!through(s,t*c-3*d,t*d+3*c,t*c+3*d,t*d-3*c));IS(through(s,-3*d,3*c,3*d,-3*c));if(s.count()>=34)std::printf("       %d of them\n",s.count());IS(s.count()<34);}
}
TEST("stands: what is low or hangs high is not in the way, and a place that is ridden through is kept open"){
 Stands s(memory::heap(MemTag::Physics));wall(s,{-5,0,0},{5,0,0},.4f);wall(s,{-5,2.2f,4},{5,2.2f,4},1);s.round(0,9,.3f);s.round(.1f,9,.2f);s.round(8,0,.3f);s.keepOpen(8,0,2);s.finish();IS(s.count()==1);
 const V3 p{4,0,-6};s.finish();IS(s.count()==0);wall(s,p,p+V3{.05f,0,0},3);s.finish();IS(s.count()==1);IS(s.things()[0].r<.2f);
}
TEST("stands: the nearest come first, and they are the ones that a slow search finds"){
 Stands s(memory::heap(MemTag::Physics));Chance c(3);for(i32 i=0;i<3000;i++){const f32 x=c.between(-90,90),z=c.between(-90,90);s.round(x,z,c.between(.1f,1.2f));}s.finish();
 for(i32 i=0;i<200;i++){const f32 x=c.between(-95,95),z=c.between(-95,95);Round o[32];const i32 n=s.near(x,z,9,o,32);i32 all=0;f32 last=-9;
  for(i32 k=0;k<n;k++){const f32 d=root(square(o[k].x-x)+square(o[k].z-z))-o[k].r;IS(d>=last);last=d;}
  for(i32 k=0;k<s.count();k++){const Round&q=s.things()[k];const f32 d=root(square(q.x-x)+square(q.z-z))-q.r;all+=d<=9;if(n==32&&d<last-1e-4f){bool had=false;for(i32 e=0;e<n;e++)had|=o[e].x==q.x&&o[e].z==q.z;IS(had);}}IS(n==least(32,all));}
}
TEST("stands: a mesh on hills with a step cut into them is what its triangles are, each against its own ground"){
 constexpr i32 n=65;static f32 high[n*n],way[n*n];const auto hill=[](f32 x,f32 z){return 2*sine(.05f*x)+.03f*z;};
 for(i32 j=0;j<n;j++)for(i32 i=0;i<n;i++){const f32 x=-80+2.5f*(f32)i,z=-80+2.5f*(f32)j;high[j*n+i]=hill(x,z);way[j*n+i]=positive(x);}
 const Cut cut{10,-20,0,1,9,-1.2f,.1f,4,6};const Hills land{high,way,-80,-80,2.5f,n,n,&cut,1};Hills::Last l;
 // A step is as deep as it is cut a metre behind its edge, and level with the hill in front of it.
 const auto base=[&](f32 x,f32 z){Hills plain=land;plain.cuts=0;Hills::Last o;return plain.at(x,z,o).high;};
 IS(same_(land.at(10,18.5f,l).high-base(10,18.5f),-1.2f));IS(land.at(10,20.5f,l).high==base(10,20.5f));IS(same_(land.at(10,18.5f,l).high-base(10,18.5f),-1.2f));
 // Sheds of 3 m, turned and set down by a matrix, against the same corners by hand.
 Chance c(11);Stands a(memory::heap(MemTag::Physics)),b(memory::heap(MemTag::Physics));
 for(i32 k=0;k<60;k++){
  const f32 x=c.between(-70,70),z=c.between(-70,70),t=c.between(0,6),co=cosine(t),si=sine(t),up=hill(x,z)-.3f;const f32 m[16]={co,0,-si,0,0,1,0,0,si,0,co,0,x,up,z,1};f32 p[4*18];i32 q=0;
  const f32 in[4][2]={{-2,-1.5f},{2,-1.5f},{2,1.5f},{-2,1.5f}};
  for(i32 w=0;w<4;w++){const f32*u=in[w],*v=in[(w+1)&3];const V3 e[6]={{u[0],0,u[1]},{v[0],0,v[1]},{v[0],3,v[1]},{u[0],0,u[1]},{v[0],3,v[1]},{u[0],3,u[1]}};for(V3 o:e){p[q++]=o.x;p[q++]=o.y;p[q++]=o.z;}}
  a.mesh(land,p,8,m,45);
  for(i32 g=0;g<8;g++){V3 o[3];bool in_=true;for(i32 r=0;r<3;r++){const f32*u=p+9*g+3*r;o[r]={co*u[0]+si*u[2]+x,u[1]+up,-si*u[0]+co*u[2]+z};const Hills::At e=land.at(o[r].x,o[r].z,l);o[r].y-=e.high;in_&=e.way<45;}if(in_)b.surface(o[0],o[1],o[2]);}
 }
 a.finish();b.finish();IS(a.count()>200);IS(a.count()==b.count());for(i32 k=0;k<least(a.count(),b.count());k++)IS(same_(a.things()[k].x,b.things()[k].x)&&same_(a.things()[k].z,b.things()[k].z));
}
}
