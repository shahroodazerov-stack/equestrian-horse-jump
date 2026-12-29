#include "physics/tests/check.h"
#include "physics/fence/fence.h"
#include "physics/fence/water.h"
#include "physics/fence/brush.h"
#include "../../../sim/world/over.h"
#include <vector>
#include <cmath>
#include <cstring>
namespace eq::phys{
namespace{
struct Ring{std::vector<u8> m,n;World w;Yard y;
 Ring(YardSize s={4,24,16,64,8,64}){const Size z=Yard::world(s);m.resize(World::bytes(z)+64);n.resize(Yard::bytes(s)+64);Block b(m.data(),m.size()),c(n.data(),n.size());IS(w.make(b,z));IS(y.make(c,s));const i32 f=w.add({.role=Role::Fixed});w.attach(f,box({60,.5f,60}),{.stuff={.rub=.62f,.bounce=.14f,.roll=.02f},.kind=IsGround,.at={{0,-.5f,0},still}});}
 void run(f32 s){const i32 k=(i32)(s*120+.5f);for(i32 i=0;i<k;i++)y.step(w,1.f/120);}
 void wake(){for(i32 i=0;i<w.h->bodyTop;i++)if(w.body[i].used)w.wake(i);}
};
FencePlan everyKind(i32 k){switch(k){case 0:return upright(1.4f,3);case 1:return oxer(1.4f,1.5f,3,1);case 2:return planks(1.4f,1,3);case 3:return wallOf(1.4f,1);case 4:return cross(.8f);default:return logs(1.1f,1.4f);}}
}
TEST("fences: every kind stands by itself, with nothing but its own weight"){
 for(i32 k=0;k<6;k++){Ring r;IS(r.y.build(r.w,everyKind(k),{{2,0,-3},about({0,1,0},.7f)})==0);r.wake();r.run(2);IS(r.w.h->count.lost==0);IS(r.y.fence[0].down==0);IS(r.w.h->count.awake==0);
  for(i32 i=0;i<r.y.h->rails;i++){const Rail&q=r.y.rail[i];IS(r.y.lies(r.w,i)==(q.plan.held==Held_::Hook?1:2));IS(size(r.w.body[q.body].at.p-q.home)<.004f);}
  for(i32 i=0;i<r.y.h->stands;i++)IS(turn(r.w.body[r.y.stand[i].body].at.q,{0,1,0}).y>.9999f);}
}
// The one that the game has ridden with so far, and that was measured on real rides. Two programs that share no line
// must say the same about where a pole falls, or one of them is wrong.
TEST("fences: a leg brings down the same poles as in the rides so far"){
 const auto was=[](f32 y0,f32 v,f32 vy,f32&got){over::Gate g{};g.dv=1;g.width=3.5f;g.height=1.349f;g.front=3;g.sand=1;g.whirls=1;static fence::Fence f;fence::set(f,over::plan(g));f.held=0;bool gone=false;got=0;
  for(i32 i=-40;i<200;i++){const f32 t=(f32)i/120;if(i<40)fence::leg(f,0,{.4f,y0+vy*t,v*t},{0,1,0},3.1f);else fence::noLeg(f,0);fence::step(f);for(i32 e=0;e<8;e++)got+=f.press[e].z;gone|=over::gone(f,0);}return gone;};
 Ring r({1,8,4,4,8,64});r.y.build(r.w,upright(1.4f,3),home);const std::vector<u8> m=r.m,n=r.n;i32 same=0,all=0;f64 off=0,sum=0;
 for(f32 v:{4.f,7.f})for(f32 vy:{-1.f,0.f,1.5f})for(f32 y=1.25f;y<1.42f;y+=.02f){
  std::memcpy(r.m.data(),m.data(),m.size());std::memcpy(r.n.data(),n.data(),n.size());f32 a=0,b=0;const bool old=was(y,v,vy,a);
  for(i32 i=-40;i<200;i++){const f32 t=(f32)i/120;r.y.leg(r.w,0,{.4f,y+vy*t,-v*t},{0,1,0},3.1f,i<40);r.y.step(r.w,1.f/120);if(i<40)b+=r.y.legs[0].got.z;}
  same+=old==(r.y.fence[0].down!=0);all++;if(y>1.29f){off+=std::fabs(a-b);sum+=a;}}
 std::printf("       %d of %d end alike, the blow is %.0f %% off on average\n",same,all,100*off/sum);IS(same*10>=all*9);IS(off<.25*sum);
}
TEST("fences: a leg that was held up comes back as a leg does, and not like a shot"){
 // Into a wall that does not give, up over it, and on to where the horse is by then.
 Ring r;FencePlan p;p.block.add({{0,.3f,0},{1.5f,.3f,.15f},0});r.y.build(r.w,p,home);f32 fast=0,behind=0,end=0;
 for(i32 i=-40;i<100;i++){const f32 t=(f32)i/120,high=.4f+within((t+.03f)*12,0.f,.6f);r.y.leg(r.w,0,{0,high,-7*t},{0,1,0},3.1f);r.y.step(r.w,1.f/120);const Leg&l=r.y.legs[0];const V3 v=r.w.body[l.body].v;fast=most(fast,size(v));behind=most(behind,l.behind);end=l.behind;}
 std::printf("       held back %.2f m, then %.1f m/s where the horse goes at 7\n",behind,fast);IS(behind>.2f);IS(fast<14);IS(end<.02f);
}
TEST("fences: a clip breaks when the FEI standard asks for it and not before"){
 // FEI standard for frangible devices, March 2025, 3.4 and 3.5: a kettlebell of 40 kg on a rope strikes the middle of the
 // rail at 27 degrees, upwards in front and downwards at the back. Five blows of 165 and 300 J leave it whole, one of 250 and 700 J does not.
 for(f32 thick:{.2f,.3f})for(i32 plane=0;plane<2;plane++)for(i32 hard=0;hard<2;hard++){
  Ring r;r.y.build(r.w,logs(1.1f,1.4f,thick),home);const f32 joule=plane?(hard?700.f:300.f):(hard?250.f:165.f),v=root(2*joule/40),a=27*pi/180;const V3 d{0,(plane?-1.f:1.f)*sine(a),-cosine(a)};
  const i32 k=r.w.add({.fall=0});r.w.attach(k,ball(.12f),{.density=40/(4/3.f*pi*.12f*.12f*.12f),.stuff={.rub=.5f},.kind=IsThing});
  for(i32 i=0;i<(hard?1:5);i++){r.w.put(k,{r.w.body[r.y.rail[plane].body].at.p-d*(.5f*thick+.16f),still});r.w.body[k].v=d*v;r.w.body[k].w={0,0,0};r.run(.6f);}
  if((r.y.lies(r.w,plane)==2)==(hard!=0))std::printf("       wrong at %.0f J, %.2f m, plane %d\n",joule,thick,plane);
  IS((r.y.lies(r.w,plane)==2)==!hard);IS((r.y.fence[0].down>>plane&1)==hard);
  if(hard){r.w.remove(k);r.run(4);const V3 p=r.w.body[r.y.rail[plane].body].at.p;IS(p.y-.5f*thick>.2f);IS(p.y<r.y.rail[plane].home.y-.2f);}}// 3.6: it hangs at least 20 cm lower, and 20 cm over the ground
}
TEST("fences: a safety cup folds under a horse and not under a pole"){
 for(f32 load:{600.f,3200.f}){Ring r;r.y.build(r.w,oxer(1.4f,1.5f,2,1),home);const i32 b=r.y.rail[2].body;r.w.wake(b);for(i32 i=0;i<120;i++){r.w.pushOn(b,r.w.body[b].c,{0,-load*least(1.f,(f32)i/40),0});r.y.step(r.w,1.f/120);}IS((r.y.rail[2].left!=0)==(load>2000));IS((r.y.fence[0].down>>1&1)==(load>2000));IS(r.y.lies(r.w,0)==2);}
}
TEST("fences: a wall loses its bricks, a wing goes over, and the builders put it up again"){
 Ring r;r.y.build(r.w,wallOf(1.3f,0),home);const i32 k=r.w.add({.at={{.2f,1.5f,2},still},.v={0,0,-7}});r.w.attach(k,ball(.33f),{.density=900,.kind=IsBody});r.run(3);i32 off=0;for(i32 i=0;i<r.y.h->blocks;i++)off+=r.w.body[r.y.block[i]].at.p.y<.5f&&r.w.body[r.y.block[i]].role==Role::Free;std::printf("       %d bricks off\n",off);IS(off>=3);IS(off<r.y.h->blocks-1);
 r.w.remove(k);const i32 s=r.y.stand[0].body;r.w.push(s,r.w.body[s].at*V3{0,1.5f,0},{0,0,-160});r.run(3);IS(turn(r.w.body[s].at.q,{0,1,0}).y<.3f);
 r.y.mend(r.w,0);r.wake();r.run(1);IS(turn(r.w.body[r.y.stand[0].body].at.q,{0,1,0}).y>.9999f);IS(r.w.h->count.lost==0);IS(r.w.h->count.awake==0);
}
TEST("fences: the same bits everywhere, and after a snapshot"){
 Ring r;for(i32 k=0;k<4;k++)r.y.build(r.w,everyKind(k),{{0,0,(f32)k*-8},still});std::vector<u8> m,n;u64 keep=0;
 for(i32 again=0;again<2;again++)for(i32 i=again?100:0;i<700;i++){if(!again&&i==100){m=r.m;n=r.n;}if(again&&i==100){std::memcpy(r.m.data(),m.data(),m.size());std::memcpy(r.n.data(),n.data(),n.size());}
  const f32 t=(f32)i/120;for(i32 l=0;l<4;l++)r.y.leg(r.w,l,{.2f*(f32)l-.3f,1.33f-.02f*(f32)l+.03f*sine(9*t+(f32)l),2-7*t+.3f*(f32)l},{0,1,0},2.8f);r.y.step(r.w,1.f/120);if(i==699){if(again)IS(r.w.sum()==keep);else keep=r.w.sum();}}
 IS(r.w.h->count.lost==0);i32 down=0;for(i32 k=0;k<4;k++)down+=r.y.fence[k].down!=0;IS(down==4);SAME_BITS("physics fences",keep);
}
TEST("water: wood swims as deep as its weight says, iron sinks, and a wet leg is held"){
 Ring r;std::vector<f32> had(1024,0.f);Splash s[8];i32 splashed=0;const Pool p{{{-5,-3,-5},{5,2,5}}};
 const i32 a=r.w.add({.at={{0,2.5f,0},still}}),b=r.w.add({.at={{2,2.5f,2},about({0,0,1},.4f)}}),c=r.w.add({.at={{-3,2.5f,0},still}});r.w.attach(a,box({.5f,.1f,.3f}),{.density=600});r.w.attach(b,pole(1.8f,.05f),{.density=430});r.w.attach(c,ball(.1f),{.density=5000});
 for(i32 i=0;i<1440;i++){splashed+=soak(r.w,&p,1,1.f/120,had.data(),s,8);r.w.step(1.f/120);}
 IS(splashed>3);NEAR(r.w.body[a].at.p.y,2+.1f-.2f*.6f,.01);NEAR(under(pole(1.8f,.05f),r.w.body[b].at,2).litres,r.w.part[r.w.body[b].parts].density*volumeOf(pole(1.8f,.05f)),.6);NEAR(turn(r.w.body[b].at.q,{1,0,0}).y,0,.02);NEAR(r.w.body[c].at.p.y,.1f,.01);
 NEAR(under(ball(.2f),{{0,0,0},still},0).litres,1000*2/3.f*pi*.008f,.05);NEAR(under(ball(.2f),{{0,0,0},still},0).middle.y,-.375f*.2f,.003);
 V3 at;const V3 f=wade(p,{0,1.8f,0},{0,2.3f,0},.045f,{0,0,-8},{0,0,-8},&at);NEAR(f.z,.5f*1000*.09f*.2f*64,2);NEAR(at.y,1.9,1e-3);
}
TEST("brush: a leg goes through the top, is held back by it, and the twigs swing up again"){
 Brush b;grow(b,{.at={{0,0,0},about({0,1,0},pi)},.wide=4,.deep=.5f,.high=1.4f,.firm=1.1f});f32 low=0,high=0,bent=0;
 for(i32 k=0;k<2;k++){f32 sum=0;for(i32 i=0;i<200;i++){const f32 z=-1+6*(f32)i/120;V3 f,at;const f32 y=k?1.32f:1.18f;if(lean(b,{.3f,y,z},{.3f,y+.3f,z},.05f,{0,0,6},{0,0,6},&f,&at,1.f/120)){IS(f.z<=0);sum-=f.z/120;}settle(b,1.f/120);for(f32 q:b.lean)bent=most(bent,q);}(k?high:low)=sum;for(i32 i=0;i<600;i++)settle(b,1.f/120);IS(!b.awake);}
 IS(bent>.15f);IS(high>.05f);IS(low>1.3f*high);IS(low<40);
}
}
