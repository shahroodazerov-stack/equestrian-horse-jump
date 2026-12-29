#include "physics/tests/check.h"
#include "physics/field/blocks.h"
#include "core/memory.h"
namespace eq::phys{
namespace{
void quad(Blocks&b,V3 p,V3 u,V3 v){b.surface(p,p+u,p+u+v);b.surface(p,p+u+v,p+v);}
void crate(Blocks&b,V3 lo,V3 hi){const V3 d=hi-lo;quad(b,{lo.x,hi.y,lo.z},{d.x,0,0},{0,0,d.z});quad(b,lo,{d.x,0,0},{0,d.y,0});quad(b,{lo.x,lo.y,hi.z},{d.x,0,0},{0,d.y,0});quad(b,lo,{0,0,d.z},{0,d.y,0});quad(b,{hi.x,lo.y,lo.z},{0,0,d.z},{0,d.y,0});}
}
TEST("blocks: a crate is one block, a stair is one for each step, and what is low is none"){
 Blocks b(memory::heap(MemTag::Physics));Fitted o[12];
 b.begin(-3,-2,3,1);crate(b,{-1.6f,0,-.8f},{1.6f,1.2f,0});IS(b.finish(o,12)==1);NEAR(o[0].high,1.2f,.021);NEAR(o[0].wide,1.6f,.081);NEAR(o[0].deep,.4f,.081);NEAR(o[0].x,0,.05);NEAR(o[0].z,-.4,.05);IS(b.wrong()==0);
 b.begin(-3,-2,3,1);for(i32 i=0;i<4;i++)crate(b,{-2,0,-.4f*(f32)(i+1)},{2,.3f*(f32)(i+1),-.4f*(f32)i});IS(b.finish(o,12)<=8);IS(b.wrong()<.02f);
 b.begin(-3,-2,3,1);crate(b,{-1,0,-1},{1,.1f,0});IS(b.finish(o,12)==0);
}
TEST("blocks: a log is a few blocks that are nowhere far off"){
 Blocks b(memory::heap(MemTag::Physics));Fitted o[12];const f32 r=.35f,up=.75f;b.begin(-2.5f,-1.2f,2.5f,.4f);
 for(i32 i=0;i<24;i++){const f32 p=tau*(f32)i/24,q=tau*(f32)(i+1)/24;const V3 a{-2,up+r*sine(p),-.4f+r*cosine(p)},c{-2,up+r*sine(q),-.4f+r*cosine(q)};quad(b,a,{4,.1f,0},c-a);}
 const i32 n=b.finish(o,12);std::printf("       %d blocks, %.1f %% wrong\n",n,100*b.wrong());IS(n>=2);IS(n<=8);IS(b.wrong()<.1f);for(i32 i=0;i<n;i++)IS(o[i].high<up+r+.1f+Blocks::off+.03f);
}
}
