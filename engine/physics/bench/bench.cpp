// What the solid things cost. BENCH=1 ONLY=physics bash engine/build.sh native | wasm
// The number that counts is the dearest step in the browser's build: a picture that comes late is seen, a mean is not.
#include "physics/dynamics/world.h"
#include "physics/fence/fence.h"
#include "physics/field/meets.h"
#include "physics/ground/hoof.h"
#include "core/os.h"
#include "core/test.h"
#include <vector>
#include <cstdio>
namespace eq::phys{
struct Room{std::vector<u8> m;World w;Room(const Size&s={}):m(World::bytes(s)+64){Block b(m.data(),m.size());w.make(b,s);const i32 f=w.add({.role=Role::Fixed});w.attach(f,box({60,.5f,60}),{.stuff={.rub=.6f,.roll=.02f},.at={{0,-.5f,0},still}});}};
static void row(const char*name,World&w,i32 steps){
 f64 all=0,worst=0,w50[50]={};i32 at=0;Counts most_{};
 for(i32 i=0;i<steps;i++){const u64 a=os::now();w.step(1.f/120);const f64 t=(f64)(os::now()-a)*1e-6;all+=t;w50[at++%50]=t;if(at>=50){f64 s=0;for(f64 x:w50)s+=x;worst=most(worst,s/50);}
  if(w.h->count.places>most_.places)most_=w.h->count;}
 std::printf("%-44s %7.3f ms a step, %7.3f in the dearest half second  (%d awake, %d touches, %d places)\n",name,all/steps,worst,most_.awake,most_.touches,most_.places);
}
// A course of fourteen fences, and a horse that goes through all of them with four legs at the height of the top pole.
static void course(){
 const YardSize s;const Size z=Yard::world(s);std::vector<u8> m(World::bytes(z)+64),n(Yard::bytes(s)+64);Block b(m.data(),m.size()),c(n.data(),n.size());World w;Yard y;w.make(b,z);y.make(c,s);const i32 g=w.add({.role=Role::Fixed});w.attach(g,box({200,.5f,200}),{.stuff={.rub=.6f,.roll=.02f},.kind=IsGround,.at={{0,-.5f,0},still}});
 for(i32 i=0;i<14;i++)y.build(w,i%4==0?upright(1.5f,4):i%4==1?oxer(1.5f,1.5f,3,1):i%4==2?planks(1.5f,1,3):wallOf(1.5f,1),{{0,0,-9.f*(f32)i},still});
 f64 all=0,worst=0,ten=0;f64 last[12]={};i32 dearest=0;constexpr i32 ticks=2200;const f64 mb=(f64)(m.size()+n.size())/1048576;
 for(i32 i=0;i<ticks;i++){const f32 t=(f32)i/120;const u64 a=os::now();for(i32 l=0;l<4;l++)y.leg(w,l,{.25f*(f32)l-.4f,1.42f-.02f*(f32)l,3-7.5f*t+.8f*(f32)(l/2)},{0,1,0},2.9f);y.step(w,1.f/120);const f64 q=(f64)(os::now()-a)*1e-6;all+=q;last[i%12]=q;if(i>=12){f64 k=0;for(f64 x:last)k+=x;ten=most(ten,k/12);}if(q>worst){worst=q;dearest=i;}}
 i32 down=0;for(i32 i=0;i<14;i++)down+=y.fence[i].down!=0;
 std::printf("%-44s %7.3f ms a step, %7.3f in the dearest tenth of a second, %.3f the dearest one, step %d  (%d of 14 down, %.1f MB)\n","a course of fourteen, ridden down",all/ticks,ten,worst,dearest,down,mb);
}
// A wood with walls, and all sixteen limbs of a horse in it.
static void field(){
 constexpr i32 all=60000;std::vector<u8> m(Field::bytes({all})+64);Block b(m.data(),m.size());Field f;f.make(b,{all});Chance c(3);
 for(i32 i=0;i<20000;i++){const f32 x=c.between(-600,600),z=c.between(-600,600);f.trunk({x,0,z},c.between(.1f,.4f),12);}
 while(f.h->things+80<all){V3 p{c.between(-600,600),0,0},d;p.z=c.between(-600,600);d.x=c.between(-.25f,.25f);d.y=0;d.z=c.between(-.25f,.25f);const V3 up{0,.5f,0};for(i32 i=0;i<10;i++,p+=d)for(i32 j=0;j<4;j++){const V3 q=p+up*(f32)j;f.sheet(q,q+d,q+d+up);f.sheet(q,q+d+up,q+up);}}
 u64 a=os::now();f.close();const f64 built=(f64)(os::now()-a)*1e-6;f64 meet_=0,see=0,worst=0;i64 n=0;const Ground flat{};Contact o[32];
 for(i32 i=0;i<4000;i++){V3 at{c.between(-500,500),1.2f,0};at.z=c.between(-500,500);Limb l[16];for(i32 k=0;k<16;k++){V3 d;d.x=c.between(-.7f,.7f);d.y=c.between(-1.2f,.5f);d.z=c.between(-1.2f,1.2f);l[k]={at,at+d,.12f,{0,0,-7},{0,0,-7}};}
  a=os::now();n+=f.meets(l,16,at,flat,.05f,o,32);f64 t=(f64)(os::now()-a)*1e-6;meet_+=t;a=os::now();n+=f.ahead(at,c.between(-3,3),.02f,.45f,18,flat).id;const f64 q=(f64)(os::now()-a)*1e-6;see+=q;worst=most(worst,t+q);}
 std::printf("%-44s %7.4f ms to touch, %7.4f to look ahead, %.3f the dearest both  (built in %.0f ms, %.1f MB) %d\n","sixteen limbs among 60000 things",meet_/4000,see/4000,worst,built,(f64)m.size()/1048576,(i32)(n&1));
}
// Forty horses over the same track, one after the other.
static void ground(){
 const BedSize s{3072,24000};std::vector<u8> m(Bed::bytes(s)+64);Block k(m.data(),m.size());Bed b;b.make(k,s);Chance c(8);const Soil soil=soilOf(Footing::Sand,.3f);f64 stand=0,press=0,worst=0;i64 n=0;
 for(i32 h=0;h<40;h++)for(i32 i=0;i<480;i++){const f32 a=.0131f*(f32)(i/4)*4,r=15;f32 x=r*cosine(a)+c.between(-.6f,.6f),z=r*sine(a)+c.between(-.6f,.6f);Hoof f;f.land(&b,soil,x,z,-sine(a),cosine(a),-1.2f*sine(a),1.2f*cosine(a));
  u64 t=os::now();for(i32 q=0;q<24;q++){const f32 w=(f32)q/23,e=4*w*(1-w),p=4500*e*(w-.4f);f.stand({6200*e,sine(a)*p,-cosine(a)*p,w>.6f?w-.6f:0},1.f/120);}stand+=(f64)(os::now()-t)*1e-6;
  const Print p=f.leave(6,(i32)n,i&3);t=os::now();b.press(p);const f64 q=(f64)(os::now()-t)*1e-6;press+=q;worst=most(worst,q);n++;}
 const u64 t=os::now();b.back(480*4);const f64 again=(f64)(os::now()-t)*1e-6;
 std::printf("%-44s %7.5f ms a hoof and step, %.4f for a print, %.3f the dearest  (%.0f ms to press four rounds again, %.1f MB)\n","forty horses on one track",stand/(f64)n/24,press/(f64)n,worst,again,(f64)m.size()/1048576);
}
static i32 bench(){
 ground();field();course();course(); // twice: a browser translates the engine again while it runs, and that is not the engine's cost
 {Room r;Chance c(5);for(i32 i=0;i<40;i++){const V3 p{c.between(-.5f,.5f),.3f+.16f*(f32)i,c.between(-.5f,.5f)};const f32 a=c.between(-3,3),b=c.between(-.2f,.2f);const i32 k=r.w.add({.at={p,about({0,1,0},a)*about({0,0,1},b)}});r.w.attach(k,pole(1.8f,.05f),{.density=430,.stuff={.rub=.4f,.roll=.001f}});}
  row("forty poles in one heap, all falling",r.w,360);r.w.h->rules.sleeping=false;row("the same heap at rest, not allowed to sleep",r.w,240);r.w.h->rules.sleeping=true;for(i32 i=0;i<1200;i++)r.w.step(1.f/120);row("the same heap asleep",r.w,240);}
 {std::vector<f32> hs(129*129);for(i32 i=0;i<129*129;i++)hs[(usize)i]=.05f*sine(.7f*(f32)(i%129))*cosine(.5f*(f32)(i/129));Land l;l.height=hs.data();l.wide=l.deep=129;l.step=.5f;l.corner={-32,0,-32};l.bounds();
  const Size s;std::vector<u8> m(World::bytes(s)+64);World w;Block k(m.data(),m.size());w.make(k,s);const i32 f=w.add({.role=Role::Fixed});w.attach(f,land(&l),{.stuff={.rub=.6f,.roll=.02f}});Chance c(5);
  for(i32 i=0;i<40;i++){const V3 p{c.between(-3.f,3.f),.4f+.05f*(f32)i,c.between(-3.f,3.f)};const f32 a=c.between(-3,3);const i32 q=w.add({.at={p,about({0,1,0},a)}});w.attach(q,pole(1.8f,.05f),{.density=430,.stuff={.rub=.4f,.roll=.001f}});}
  row("forty poles strewn over uneven land",w,360);}
 {Room r;for(i32 y=0;y<8;y++)for(i32 x=0;x<8;x++){const i32 k=r.w.add({.at={{-1.7f+.41f*(f32)x+(y&1?.1f:0),.1f+.2f*(f32)y,0},still}});r.w.attach(k,box({.2f,.1f,.15f}),{.density=300});}
  r.w.h->rules.sleeping=false;row("a wall of sixty four blocks, stands",r.w,240);const i32 b=r.w.add({.at={{0,1,-3},still},.v={0,0,8}});r.w.attach(b,ball(.3f),{.density=900});row("a wall of sixty four blocks, is run down",r.w,240);}
 return 0;
}
}
int main(){return eq::phys::bench();}
