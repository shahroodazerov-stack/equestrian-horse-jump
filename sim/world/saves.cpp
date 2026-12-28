// The other side of saves.h, built like the engine: tools/compile-saves.sh.
#include <string.h>
#include "horse/saves.h"
#include "saves.h"
using namespace eq;
using namespace eq::horse;
// The engine brings its own; a riding has nobody to tell.
void eq::fail(const char*,int,const char*){__builtin_trap();}
static Room room;
static Save kept;
extern "C"{
void saves_clear(){kept={};}
int saves_open(){return kept.ends==Ends::Open;}
static Seat seatOf(const saves::Sits&r){
 Seat s;
 s.rises=r.rises,s.lean=r.lean,s.back=r.back,s.pull[0]=s.pull[1]=r.pull;
 return s;
}
void saves_trips(const saves::Blow*b,const saves::Sits*r){
 Blow x;
 x.gait=b->gait<=1?Gait::Walk:b->gait==2?Gait::Trot:b->speed>7.5f?Gait::Gallop:Gait::Canter;
 x.speed=b->speed,x.turn=b->turn,x.slope=b->slope,x.phase=b->phase,x.lead=b->lead<0?-1:1,x.wet=b->wet,x.studs=b->studs,x.slides=b->slides;
 // In the order of going::Surface.
 constexpr phys::Footing ground[8]={phys::Footing::Turf,phys::Footing::Track,phys::Footing::Sand,phys::Footing::Fibre,phys::Footing::Strand,phys::Footing::Gravel,phys::Footing::Water,phys::Footing::Mud};
 x.on=ground[b->surface<0||b->surface>7?0:b->surface];
 x.leg=u32(b->leg)%kLegs,x.back=b->back,x.dives=b->dives,x.tips=b->tips,x.tired=b->tired;
 Sits y;
 y.there=true,y.well=r->well,y.seat=seatOf(*r),y.foot[0]=!(r->lost&1),y.foot[1]=!(r->lost&2);
 eq::horse::trips(room,kept,warmblood(),x,y);
}
void saves_step(float speed,float turn,const saves::Sits*r,saves::Goes*g){
 const Seat seat=seatOf(*r);const bool sat=kept.rider.on;
 g->ends=int(eq::horse::saves(room,kept,warmblood(),{speed,turn,&seat},1.f/120));g->pace=kept.pace;
 g->off=sat&&!kept.rider.on?(kept.off<0?-1:1):0;
}
int saves_most(){return 4+int(sizeof(Save));}
int saves_keep(void*to){
 const int some=kept.ends!=Ends::Saved;memcpy(to,&some,4);if(!some)return 4;
 memcpy((char*)to+4,(const void*)&kept,sizeof(Save));return saves_most();
}
void saves_back(const void*from){
 int some;memcpy(&some,from,4);kept={};if(some==1)memcpy((void*)&kept,(const char*)from+4,sizeof(Save));
}
const saves::Shown*saves_shown(){
 static saves::Shown o;static_assert(sizeof(State)==sizeof o.state);
 if(kept.ends==Ends::Saved)return nullptr;
 const State&is=kept.body.state;
 o.seen=seen(kept),o.fell=kept.ends==Ends::Fell,o.yaw=kept.yaw,o.floor=-kept.slope*is.p.z;memcpy(o.state,(const void*)&is,sizeof(State));return &o;
}
}
