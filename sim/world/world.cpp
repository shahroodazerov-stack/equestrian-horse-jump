// All fences of a course as one module for the page: public/world.wasm. The fence
// itself is in fence.h, so that a ride can carry the same thing inside.
#include "fence.h"
#include "ground.h"
#include "tail.h"
#include "water.h"
#include "horse.h"
#include "edge.h"
#include "over.h"
#include "rider.h"
#include "strap.h"
#define ABI extern "C" __attribute__((visibility("default")))
extern "C" void*memset(void*d,int v,unsigned long n){char*p=(char*)d;while(n--)*p++=(char)v;return d;}
extern "C" void*memcpy(void*d,const void*s,unsigned long n){char*p=(char*)d;const char*q=(const char*)s;while(n--)*p++=*q++;return d;}
static fence::Fence all[64];static fence::Plan plan;
static float in[8],out[fence::most_rails*7];
ABI int world_version(){return 1;}
ABI fence::Plan*world_plan(){return &plan;}
ABI void world_set(int i){fence::set(all[i],plan);}
ABI float*world_in(){return in;}
// in: foot x y z, the way up the cannon x y z, mass
ABI void world_leg(int i,int leg){fence::leg(all[i],leg,{in[0],in[1],in[2]},{in[3],in[4],in[5]},in[6]);}
ABI void world_no_leg(int i,int leg){fence::noLeg(all[i],leg);}
ABI void world_hold(int i,int held){all[i].held=held;}
ABI void world_open(int i,int e,int sides){all[i].open[e]|=sides;all[i].awake=1;}
ABI void world_push(int i,int e,float v){solid::Body&b=all[i].rail[e];b.v.z+=v;if(!all[i].plan.rail[e].flat)b.w.x+=v/fence::R;all[i].awake=1;all[i].calm=0;}
ABI int world_step(int i){fence::step(all[i]);return all[i].awake;}
ABI int world_resting(int i,int e){return fence::resting(all[i],e);}
ABI fence::Knock*world_knocks(int i){return all[i].knocks;}
ABI int world_knocked(int i){return all[i].knocked;}
ABI solid::V*world_press(int i){return all[i].press;}
ABI float*world_pose(int i){
 float*p=out;for(int e=0;e<all[i].plan.rails;e++){const solid::Body&b=all[i].rail[e];*p++=b.p.x;*p++=b.p.y;*p++=b.p.z;*p++=b.q.x;*p++=b.q.y;*p++=b.q.z;*p++=b.q.w;}
 return out;
}
// Two numbers for each wing: left and right of the front, then of the back.
ABI fence::Wing*world_wings(int i){return all[i].wing;}
// Lays a rail down somewhere, at rest. in: place and turn.
ABI void world_put(int i,int e){solid::Body&b=all[i].rail[e];b.p={in[0],in[1],in[2]};b.q={in[3],in[4],in[5],in[6]};b.v=b.w={0,0,0};all[i].awake=1;all[i].calm=0;}

// The ground of the place, see ground.h.
static ground::Field field;static float land[18],patch[129*129];
ABI void ground_clear(){ground::clear(field);}
ABI void ground_back(int tick){ground::back(field,tick);}
ABI float*ground_in(){return land;}
// in: foot x v, ahead x v, soil soft rub shear steep loose, speed, turn, gain, rise
ABI int ground_press(int limb,int on,int tick){
 const float*i=land;return ground::press(field,limb,{{i[0],i[1]},{i[2],i[3]},{i[4],i[5],i[6],i[7],i[8]},i[9],i[10],i[11],i[12],on!=0},tick);
}
ABI int ground_count(){return field.count;}
ABI ground::Print*ground_prints(){return field.print;}
ABI float ground_height(float x,float v,float now){return ground::height(field,x,v,now);}
// A patch of n by m heights, first along x, at most 129 each way.
ABI float*ground_patch(float x,float v,float step,int n,int m,float now){
 float*p=patch;for(int j=0;j<m;j++)for(int i=0;i<n;i++)*p++=ground::height(field,x+step*(float)i,v+step*(float)j,now);
 return patch;
}

// The tail of one horse, see tail.h. A second horse takes a second module.
static tail::Tail hair;static tail::In worn;
ABI tail::In*tail_in(){return &worn;}
ABI void tail_step(int ticks){tail::step(hair,worn,ticks);}
ABI void tail_hang(){tail::hang(hair,worn);}
// The hair takes on the speed of a horse that is already on his way.
ABI void tail_carry(float ahead){for(auto&r:hair.v)for(auto&v:r)v.x+=ahead;}
ABI solid::V*tail_points(){return hair.p[0];}
// All that has to be kept to go on from here: so many bytes.
ABI tail::Tail*tail_state(){return &hair;}
ABI int tail_size(){return sizeof(tail::Tail);}

// The water around one horse, see water.h.
static water::Water pool;
ABI water::Water*water_at(){return &pool;}
ABI void water_still(){water::still(pool);}
ABI void water_step(){water::step(pool);}
// Where a part of it begins, in bytes: rest, high, u, w, foam, thing, splash, and then
// the numbers now, splashed, drag, x0, v0.
ABI int water_part(int i){
 const char*o=(const char*)&pool;const void*const p[]={pool.rest,pool.high,pool.u,pool.w,pool.foam,pool.thing,pool.splash,&pool.now,&pool.splashed,&pool.drag,&pool.x0,&pool.v0};
 return (int)((const char*)p[i]-o);
}

// The ridden horse on its own, for the bench and the tests. The ride carries it inside.
static horse::Horse ridden;static horse::Aids aids;static horse::Ground under{1,0,0,0};static horse::Traits traits{1,1,1,1,0,0};
ABI horse::Horse*horse_at(){return &ridden;}
ABI horse::Aids*horse_aids(){return &aids;}
ABI horse::Ground*horse_ground(){return &under;}
ABI horse::Traits*horse_traits(){return &traits;}
ABI void horse_set(float speed,int lead){horse::set(ridden,speed,lead);}
ABI void horse_step(){horse::step(ridden,aids,under,traits);}
ABI int horse_size(){return sizeof(horse::Horse);}

// How he lands where the ground is higher, lower or under water.
ABI horse::Landed*horse_comes(float speed,float up,float fall,float water,float slope,float ahead,float touched,int lead){
 static horse::Landed o;o=horse::comes(ridden,{speed,up,fall,water,slope,ahead,touched,lead});return &o;
}

ABI horse::Met*horse_meets(float speed,float up,float low,float above,float round,float gives,float fall,float ahead,int hind){
 static horse::Met o;o=horse::meets(ridden,{speed,up,low,above,round,gives,fall,ahead,hind});return &o;
}

// Hooves and legs at the edge of a bank, see edge.h, for the bench.
static edge::Step edges[16];static int edged;static edge::Lift lifts[4];static edge::Trunk trunk;
static float ground_(float x,float v){return edge::height(edges,edged,x,v);}
ABI edge::Step*edge_steps(int n){edged=n;return edges;}
ABI float edge_height(float x,float v){return ground_(x,v);}
ABI edge::Spot*edge_settle(float x,float v,float dx,float dv,float high,float time){static edge::Spot o;o=edge::settle(ground_,x,v,dx,dv,high,time);return &o;}
ABI edge::Lift*edge_lift(int i){return &lifts[i];}
ABI void edge_over(int i,float x,float v,float ux,float uv,float want){edge::over(lifts[i],ground_,x,v,ux,uv,want);}
ABI edge::Trunk*edge_trunk(float hard){if(hard<0)trunk={};else edge::hits(trunk,hard);return &trunk;}
ABI void edge_sink(float rear){edge::sink(trunk,rear);}

// A ride whose poles decide the faults, see over.h: the page builds the same fence
// and puts the same feet to it.
static over::Gate gates[96];static over::Way way;static float at[64];
ABI over::Gate*over_gate(int i){return &gates[i];}
ABI float*over_state(){return at;}
ABI void over_set(int i){fence::set(all[i],over::plan(gates[i]));all[i].held=0;}
ABI int over_near(int i){return over::near(gates[i],at);}
ABI void over_feet(int i){over::feet(all[i],gates[i],at);}
ABI int over_gone(int i,int plane){return over::gone(all[i],plane);}
// For the bench: what the ride does with it.
ABI void over_clear(){way={};}
ABI over::Told*over_step(int n){static over::Told t;t=over::step(way,gates,n,at);return &t;}

// The rider on their own, see rider.h.
static rider::Rider sits;static rider::Want wants;static rider::Move moves;
ABI rider::Rider*rider_at(){return &sits;}
ABI rider::Want*rider_want(){return &wants;}
ABI rider::Move*rider_move(){return &moves;}
ABI void rider_set(float mass){rider::set(sits,mass);}
ABI void rider_step(){rider::step(sits,wants,moves);}

// The leather of one horse, see strap.h: up to eight pieces.
static strap::Strap leather[8];static strap::In held;
ABI strap::In*strap_in(){return &held;}
ABI void strap_step(int i,int ticks){strap::step(leather[i],held,ticks);}
ABI void strap_hang(int i){strap::hang(leather[i],held);}
ABI void strap_carry(int i,float ahead){for(auto&v:leather[i].v)v.x+=ahead;}
ABI strap::Strap*strap_at(int i){return &leather[i];}
ABI int strap_size(){return sizeof(strap::Strap);}
