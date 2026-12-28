#include "physics/tests/check.h"
#include "physics/ground/sole.h"
#include "core/hash.h"
#include <vector>
#include <cstring>
namespace eq::phys{
namespace{
struct Sand{std::vector<u8> m;Bed b;Sand(BedSize s={}){m.resize(Bed::bytes(s)+64);Block k(m.data(),m.size());IS(b.make(k,s));}
 u64 sum()const{u64 s=hash64(b.high,(usize)b.h->tiles*2048);return s^hash64(b.firm,(usize)b.h->tiles*1024,s);}};
// A round of so many strides: four hooves that land, slide, push and leave.
void ride(Sand&s,const Soil&soil,i32 hooves,u64 seed,i32 from=0){Chance c(seed);for(i32 i=0;i<hooves;i++){const f32 a=.02f*(f32)(i/4),r=11;f32 x=r*cosine(a)+c.between(-.3f,.3f),z=r*sine(a)+c.between(-.3f,.3f);Hoof h;h.land(&s.b,soil,x,z,-sine(a),cosine(a),-.8f*sine(a),.8f*cosine(a));
  for(i32 t=0;t<24;t++){const f32 k=(f32)t/23,b=4*k*(1-k),p=4500*b*(k-.4f);h.stand({6200*b,sine(a)*p,-cosine(a)*p,k>.6f?1.6f*(k-.6f):0},1.f/120);}s.b.press(h.leave(6,from+i,i&3));}}
}
TEST("ground: a hoof that falls on it comes to rest as the surface tester measured it on real arenas"){
 // 24 kg follow from the measured force and deceleration, the speed from the measured impulse.
 struct{Footing f;f32 kn,mm;}real[]={{Footing::Sand,15.2f,17.6f},{Footing::Fibre,13.7f,20.7f}};
 for(const auto&q:real){const Soil s=soilOf(q.f,.5f);f32 z=0,v=2.4f,top=0,deep=0,sum=0,most_=0;constexpr f32 dt=1e-6f;
  for(i32 i=0;i<40000&&(v>0||z>most_*(1-s.springs));i++){most_=most(most_,z);const f32 p=z>=most_?pressureOf(s,z)+s.thick*most(0.f,v):pressureOf(s,most_)*square(most(0.f,1-(1-z/most_)/s.springs)),f=p*soleArea;top=most(top,f);sum+=f*dt;v+=(9.81f-f/24)*dt;z+=v*dt;deep=most(deep,z);}
  std::printf("       %.1f kN and %.1f mm, measured %.1f kN and %.1f mm. %.0f Ns, measured about 70\n",top/1000,deep*1000,q.kn,q.mm,sum);NEAR(top/1000,q.kn,.12f*q.kn);NEAR(deep*1000,q.mm,.12f*q.mm);IS(sum>58&&sum<90);}
}
TEST("ground: a leading hoof slides a few centimetres behind a fence, and further where it is wet"){
 // Measured on twelve arenas: 1.0 to 4.1 cm in about 50 ms, more for the leading leg.
 const auto slide=[](const Soil&s,f32 v,f32 dt,f32&time){Hoof h;h.land(nullptr,s,0,0,0,1,0,v);time=0;for(f32 t=0;t<.2f;t+=dt){const f32 k=t/.2f,b=4*k*(1-k);const Hoof::Out o=h.stand({7500*b,0,7500*b*(.62f-1.1f*k),0},dt);if(o.speed>.05f)time=t;}return h.ahead;};
 f32 t,u;const f32 lead=slide(soilOf(Footing::Fibre,.5f),1.6f,1.f/120,t),trail=slide(soilOf(Footing::Fibre,.5f),.7f,1.f/120,u);std::printf("       leading %.1f cm in %.0f ms, trailing %.1f cm\n",lead*100,t*1000,trail*100);IS(lead>.015f&&lead<.06f);IS(trail>.007f&&trail<lead);IS(t<.09f);
 IS(slide(soilOf(Footing::Turf,1),2.2f,1.f/120,t)>slide(soilOf(Footing::Turf,.2f),2.2f,1.f/120,t));IS(slide(soilOf(Footing::Mud,1),2.2f,1.f/120,t)>1.5f*lead);
 // As it should be, however fine the steps are.
 const f32 fine=slide(soilOf(Footing::Fibre,.5f),1.6f,1.f/1920,t);NEAR(lead,fine,.35f*fine);
}
TEST("ground: it holds up to what it can and no further, and nothing blows up on stone or in mud"){
 for(i32 f=0;f<footings;f++)for(f32 wet:{0.f,.3f,1.f})for(f32 load:{50.f,1500.f,15000.f}){const Soil s=soilOf((Footing)f,wet);Hoof h;h.land(nullptr,s,0,0,0,1,0,0);Hoof::Out o{};f32 before=0;
  for(i32 i=0;i<120;i++){o=h.stand({load,0,.2f*load,0},1.f/120);IS(o.sink>=before-1e-6f);before=o.sink;IS(o.sink<s.m);}NEAR(o.sink,depthOf(s,load/soleArea),.02f*s.m);if(o.used<.9f)IS(o.speed<.002f);const f32 z=o.sink;
  o=h.stand({load*.01f,0,0,0},1.f/120);IS(o.sink<z);IS(o.sink>z*(1-s.springs)-1e-6f);
  o=h.stand({load,0,load*3+2000,0},1.f/120);IS(o.used>1);for(i32 i=0;i<12;i++)o=h.stand({load,0,load*3+2000,0},1.f/120);IS(o.speed>.5f);IS(positive(o.fz)<1.6f*load+3000);}
}
TEST("ground: what is pushed out of a hole lies around it or behind it, and the next hoof finds it firm"){
 Sand s;const Soil soil=soilOf(Footing::Sand,.4f);Hoof h;h.land(&s.b,soil,0,0,0,1,0,.8f);for(i32 t=0;t<24;t++){const f32 k=(f32)t/23,b=4*k*(1-k);h.stand({7000*b,0,-1800*k*b,k>.6f?1.6f*(k-.6f):0},1.f/120);}
 const Print p=h.leave(7,0,1);s.b.press(p);const f32 hole=s.b.height(p.x,p.z);f32 rim=0;for(f32 a=0;a<6.28f;a+=.1f)rim=most(rim,s.b.height(p.x+.1f*cosine(a),p.z+.1f*sine(a)));
 std::printf("       hole %.1f mm, rim %.1f mm, %.2f litres missing, slid %.1f cm\n",-hole*1000,rim*1000,-s.b.litres(),h.ahead*100);IS(hole<-.008f&&hole>-.03f);IS(rim>.001f&&rim<.02f);IS(s.b.litres()<0);IS(s.b.litres()>-.35f);
 IS(s.b.firmness(p.x,p.z)>.2f);Hoof n;n.land(&s.b,soil,p.x,p.z,0,1,0,0);IS(n.level<-.004f);f32 deep=0;for(i32 i=0;i<30;i++)deep=n.stand({7000,0,0,0},1.f/120).sink;Hoof m;m.land(&s.b,soil,3,3,0,1,0,0);f32 fresh=0;for(i32 i=0;i<30;i++)fresh=m.stand({7000,0,0,0},1.f/120).sink;IS(deep<.95f*fresh);
}
TEST("ground: no wall is steeper than the soil stands, and mud runs full"){
 for(Footing f:{Footing::Sand,Footing::Turf,Footing::Mud}){Sand s;const Soil soil=soilOf(f,0);ride(s,soil,300,5);f32 steepest=0;for(i32 t=0;t<s.b.h->tiles;t++)for(i32 j=0;j<32;j++)for(i32 i=0;i<31;i++)steepest=most(steepest,positive((f32)(s.b.high[t*1024+j*32+i]-s.b.high[t*1024+j*32+i+1]))*Bed::unit_/Bed::cell);
  std::printf("       steepest %.2f, soil stands at %.2f. %d tiles\n",steepest,soil.steep,s.b.h->tiles);IS(steepest<soil.steep*2);IS(s.b.h->lost==0);}
}
TEST("ground: the surface follows from its prints, back in time and on every machine"){
 Sand a,b;const Soil soil=soilOf(Footing::Sand,.2f);ride(a,soil,400,7);const u64 whole=a.sum();ride(b,soil,400,7);IS(b.sum()==whole);
 b.b.back(200);Sand c;Chance q(1);for(i32 i=0;i<200;i++)c.b.press(a.b.print[i]);IS(c.sum()==b.sum());for(i32 i=200;i<400;i++)b.b.press(a.b.print[i]);IS(b.sum()==whole);IS(b.b.h->prints==400);SAME_BITS("physics ground",whole);
 b.b.rake(-20,-20,20,20);IS(b.b.height(11,0)==0);IS(b.b.h->prints==0);
}
namespace{
// A weight on one hoof, as a solver of joints has it: the spring and the damper taken at the end of each half step, asked anew
// once a tick. With `force` newtons more on it for `time` seconds, then as much upwards.
struct Fell{f32 top=0,deep=0,rest=0,back=0,rings=0;};
Fell fall(const Soil&s,f32 kg,f32 speed,f32 force,f32 time,f32 lift,const Bed*bed=nullptr){
 Sole q[2];Fell o;f32 y=.05f,v=-speed,load=0,was[2]={},had=0;i32 turns=0;constexpr f32 dt=1.f/240;
 for(i32 i=0;(f32)i*dt*2<time+.4f;i++){
  Tread t[2];for(i32 e=0;e<2;e++){t[e]=q[e].ask(s,bed,{0,y,.05f*(f32)e},0,{0,1,0},load);IS(t[e].stiff>0&&t[e].damp>0&&t[e].stiff<1e7f&&t[e].grip>0);if(was[e]>0)IS(t[e].stiff<was[e]*1.201f&&t[e].stiff>was[e]*.799f);was[e]=t[e].stiff;}
  load=0;for(i32 n=0;n<2;n++){
   const f32 now=(f32)i*dt*2,pull=now<time?-force:lift;f32 k=0,c=0,f=0;for(i32 e=0;e<2;e++){const f32 gap=y-t[e].height;{k+=t[e].stiff;c+=gap<0?t[e].damp:0;f+=-t[e].stiff*gap;}}
   const f32 u=(v+dt*(pull/kg-9.81f+f/kg))/(1+dt*(c+k*dt)/kg),r=f-k*dt*u-c*u;
   v=r>0?u:v+dt*(pull/kg-9.81f);y+=v*dt;const f32 g=most(0.f,r);load+=.5f*g;o.top=most(o.top,g);o.deep=most(o.deep,-y);
  }
  if((f32)i*dt*2<time&&(f32)i*dt*2>time*.6f){turns+=(load-had)*0<0;o.rings=most(o.rings,positive(load-force-kg*9.81f));}
  if((f32)i*dt*2<time)o.rest=-y;had=load;
 }
 o.back=y;return o;
}
}
TEST("ground: a horse of joints that asks once a tick stands on the same soil"){
 f32 worst=0,most_=0;for(i32 f=0;f<footings;f++)for(f32 wet:{0.f,.5f,1.f})for(f32 kg:{2.f,8.f,30.f,60.f}){
  const Soil s=soilOf((Footing)f,wet);const f32 force=3000;const Fell o=fall(s,kg,1,force,.5f,400+12*kg);const f32 real=depthOf(s,(force+kg*9.81f)/soleArea);
  // It never lies shallower than this load presses it in. It may lie deeper, for it came down on it with a speed.
  IS(o.rest>real-.0015f);IS(o.deep<s.m*1.02f);IS(o.rings<.03f*force);IS(o.back>.05f);worst=most(worst,o.rings);most_=most(most_,o.rest-real);
 }
 std::printf("       trembles by %.0f of 3000 N at most, up to %.1f mm deeper than at rest\n",worst,most_*1000);
}
TEST("ground: a horse of joints finds the hole of the one before, and wet ground holds him less"){
 Sand s;const Soil soil=soilOf(Footing::Sand,.4f);Sole toe,heel;for(i32 i=0;i<40;i++){const f32 y=i<20?-.012f:.03f,l=i<20?6000.f:0;toe.ask(soil,&s.b,{0,y-.002f,.05f},0,{0,1,0},l);heel.ask(soil,&s.b,{0,y,-.05f},0,{0,1,0},l);if(i==19)s.b.press(holeOf(toe,heel,soil,{0,0,-.03f},{0,0,0},0,1,6,19,1));}
 const Print&p=s.b.print[0];IS(p.toe>p.heel);NEAR(p.slide,.03f,1e-4f);IS(s.b.height(0,0)<-.006f);
 Sole on,off;const Tread a=on.ask(soil,&s.b,{0,.01f,0},0,{0,1,0},0),b=off.ask(soil,&s.b,{2,.01f,0},0,{0,1,0},0);IS(a.height<-.005f);IS(b.height==0);IS(a.stiff>b.stiff);
 Sole rim;const Tread r=rim.ask(soil,&s.b,{0,.01f,.085f},0,{0,1,0},0);IS(r.normal.y<.9995f);
 const auto grips=[](Footing f,f32 wet){Sole q;const Soil s=soilOf(f,wet);q.ask(s,nullptr,{0,-.005f,0},0,{0,1,0},5000);return q.ask(s,nullptr,{0,-.005f,0},0,{0,1,0},5000).grip;};
 const f32 fibre=grips(Footing::Fibre,.5f),wet=grips(Footing::Turf,1),mud=grips(Footing::Mud,1);std::printf("       fibre %.2f, soaked turf %.2f, mud %.2f\n",fibre,wet,mud);IS(fibre>.65f&&fibre<1);IS(wet<fibre&&mud<wet);IS(mud>.1f);
 // Uphill the plane of the spring goes through the place where the soil pushes as hard.
 Sole hill;const V3 up=unit(V3{-.2f,1,0});hill.ask(soil,nullptr,{0,-.008f,0},0,up,3000);const Tread t=hill.ask(soil,nullptr,{0,-.008f,0},0,up,3000);NEAR((t.height+.008f)*up.y*t.stiff,hill.pushed,.01f*hill.pushed);
}
}
