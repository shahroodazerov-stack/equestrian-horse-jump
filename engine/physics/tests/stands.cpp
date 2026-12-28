#include "physics/tests/check.h"
#include "physics/field/stands.h"
#include "core/memory.h"
namespace eq::phys{
namespace{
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
}
