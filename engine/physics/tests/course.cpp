#include "physics/tests/check.h"
#include "physics/fence/course.h"
#include <vector>
#include <cstring>
namespace eq::phys{
namespace{
struct Own{std::vector<u8> m,n;Course c;Own():m(Course::bytes()+64),n(Course::scratch()+64){Block a(m.data(),m.size()),b(n.data(),n.size());IS(c.make(a,b));}};
// Everything that a gate can say, in five fences one behind the other, across the plan and on a hill.
std::vector<Gate> gates(){
 std::vector<Gate> all;const f32 yaw=.7f;for(i32 i=0;i<5;i++){
  Gate g{};g.dx=sine(yaw);g.dv=cosine(yaw);g.x=5+g.dx*7*(f32)i;g.v=-3+g.dv*7*(f32)i;g.width=3.5f;g.height=1.3f;g.front=3;g.sand=i&1;g.whirls=1;g.hills=1;g.base=.2f*(f32)i;
  if(i==1){g.spread=1.4f;g.front=2;g.back=1;g.hard=.5f;g.room=.5f;g.bodyZ=.1f;g.bodyDeep=.3f;}
  if(i==2){g.front=1;g.hung=3;for(i32 b=0;b<3;b++)g.board[b]={.93f-.24f*(f32)b,.2f,.028f,11};}
  if(i==3){g.front=1;g.lying=3;const f32 l[3][6]={{-1.83f,.75f,-.05f,1.5f,.05f,-.05f},{1.83f,.75f,-.17f,-1.5f,.05f,-.17f},{-1.8f,.05f,-2.5f,1.8f,.05f,-2.5f}};std::memcpy(g.line,l,sizeof l);}
  if(i==4){g.front=2;g.hard=.4f;g.room=.7f;g.bodyDeep=.4f;}
  all.push_back(g);}
 return all;
}
// A horse that goes straight on. His feet are as high over the ground of each fence as `high` says.
Ridden rider(i32 tick,f32 high,const std::vector<Gate>&g){
 Ridden r;r.yaw=.7f;const f32 way=-6+.05f*(f32)tick,dx=sine(.7f),dv=cosine(.7f);r.x=5+dx*way;r.v=-3+dv*way;r.land=g[(usize)within((i32)((way+3.5f)/7),0,4)].base;
 for(i32 k=0;k<4;k++){const f32 on=(k&1?.4f:-.8f)+.1f*(f32)k,side=k<2?-.12f:.12f;r.foot[k]={{r.x+on*dx+side*dv,high,-(r.v+on*dv-side*dx)},{.3f*dx,.954f,-.3f*dv},2.8f};}return r;
}
}
TEST("course: what is over a fence touches nothing, what is too low brings it down, and he feels it"){
 const auto g=gates();for(f32 high:{1.42f,1.27f}){
  Own o;i32 down=0,touched=0;V3 back{0,0,0};for(i32 i=0;i<900;i++){const Told t=o.c.step(g.data(),5,rider(i,high,g));IS(o.c.lost()==0);if(t.gate>=0){touched|=t.touched?1<<t.gate:0;back+=t.blow;}if(t.down){IS(!o.c.whole(t.gate));down|=1<<t.gate;}}
  if(high>1.4f){IS(!touched);IS(!down);}else{IS(touched==31);IS(down==31);IS(back.z<-20);IS(positive(back.x)<.5f*positive(back.z));o.c.mend(2);IS(o.c.whole(2));}}
}
TEST("course: a log of the country stops a leg that is too low, and lets one over that is high enough"){
 std::vector<Gate> g(1);g[0]={};g[0].dv=1;g[0].width=4;g[0].height=1.05f;const Fitted log[2]={{0,-.3f,2,.32f,.85f},{0,-.3f,2,.18f,1.05f}};const Solid s{log,2};
 for(f32 high:{1.12f,.95f}){Own o;V3 back{0,0,0};i32 touched=0,ticks=0;
  for(i32 i=0;i<300;i++){Ridden r{};r.v=-5+.05f*(f32)i;for(i32 k=0;k<4;k++)r.foot[k]={{k<2?-.2f:.2f,high,-(r.v+(k&1?.5f:-.6f))},{0,1,0},2.8f};const Told t=o.c.step(g.data(),1,r,&s);IS(!t.down);if(t.gate==0){touched|=t.touched;ticks++;back+=t.blow;}}
  if(high>1.1f)IS(!touched);else{IS(touched==15);IS(back.z<-40);std::printf("       %.0f Ns against him in %d ticks\n",-back.z,ticks);}}
}
TEST("course: a snapshot goes on as it did, and all builds agree"){
 const auto g=gates();Own o;std::vector<u8> kept;u64 first=0;
 for(i32 again=0;again<2;again++){u64 s=7;if(again)o.c.back(kept.data());
  for(i32 i=again?250:0;i<900;i++){if(!again&&i==250){kept.resize(Course::keepMost());const usize n=o.c.keep(kept.data());IS(n>1000);IS(n<64000);}const Told t=o.c.step(g.data(),5,rider(i,1.29f,g));if(i>=250){s=hash64(&t,sizeof t,s);for(const World&w:o.c.w)s=hash64(&w.h->tick,4,s)^w.sum();}}
  if(again)IS(s==first);else first=s;}
 SAME_BITS("physics course",first);
}
TEST("course: what the page is shown is the fence as it was built, and what fell lies on the ground"){
 const auto g=gates();Own o;i32 begun=0,fell=0,met=0;f32 lean=0;
 for(i32 i=0;i<1300;i++){const Told t=o.c.step(g.data(),5,rider(i,1.27f,g));if(t.down)fell|=1<<t.gate;
  for(i32 k=0;k<2;k++){const Shown s=o.c.shown(k);if(s.gate<0)continue;const FencePlan p=planOf(g[(usize)s.gate]);IS(s.rail==p.rail.n);
   if(s.ticks==1){begun|=1<<s.gate;for(i32 e=0;e<s.rail;e++){const V3 m=(p.rail[e].a+p.rail[e].b)*.5f,a=p.rail[e].b-p.rail[e].a,x=turn(s.pose[e].q,{1,0,0});IS(size(s.pose[e].p-V3{m.x,m.y,-m.z})<.03f);IS(dot(x,unit(V3{a.x,a.y,-a.z}))>.999f);}}
   for(i32 j=0;j<s.knock;j++){IS(s.met[j].what>=0&&s.met[j].what<s.rail);IS(s.met[j].kg>1);if(s.met[j].with==20)met++;}
   if(s.ticks==1)for(i32 e=0;e<p.stand.n;e++)IS(size(s.wing[e].by)<.01f&&s.wing[e].q.w>.9999f);for(const auto&w:s.wing)lean=most(lean,positive(turn(w.q,{0,1,0}).z));
   if(!s.moves&&s.ticks>300&&fell>>s.gate&1)IS(s.pose[0].p.y<.9f);}}
 IS(begun==31);IS(fell==31);IS(met>5);IS(lean<1.01f);
}
}
