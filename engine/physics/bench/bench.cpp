// What the solid things cost. BENCH=1 ONLY=physics bash engine/build.sh native | wasm
// The number that counts is the dearest step in the browser's build: a picture that comes late is seen, a mean is not.
#include "physics/dynamics/world.h"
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
static i32 bench(){
 {Room r;Chance c(5);for(i32 i=0;i<40;i++){const V3 p{c.between(-.5f,.5f),.3f+.16f*(f32)i,c.between(-.5f,.5f)};const f32 a=c.between(-3,3),b=c.between(-.2f,.2f);const i32 k=r.w.add({.at={p,about({0,1,0},a)*about({0,0,1},b)}});r.w.attach(k,pole(1.8f,.05f),{.density=430,.stuff={.rub=.4f,.roll=.001f}});}
  row("forty poles in one heap, all falling",r.w,360);r.w.h->rules.sleeping=false;row("the same heap at rest, not allowed to sleep",r.w,240);r.w.h->rules.sleeping=true;for(i32 i=0;i<1200;i++)r.w.step(1.f/120);row("the same heap asleep",r.w,240);}
 {Room r;for(i32 y=0;y<8;y++)for(i32 x=0;x<8;x++){const i32 k=r.w.add({.at={{-1.7f+.41f*(f32)x+(y&1?.1f:0),.1f+.2f*(f32)y,0},still}});r.w.attach(k,box({.2f,.1f,.15f}),{.density=300});}
  r.w.h->rules.sleeping=false;row("a wall of sixty four blocks, stands",r.w,240);const i32 b=r.w.add({.at={{0,1,-3},still},.v={0,0,8}});r.w.attach(b,ball(.3f),{.density=900});row("a wall of sixty four blocks, is run down",r.w,240);}
 return 0;
}
}
int main(){return eq::phys::bench();}
