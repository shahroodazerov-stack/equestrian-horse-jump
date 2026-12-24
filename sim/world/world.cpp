// All fences of a course as one module for the page: public/world.wasm. The fence
// itself is in fence.h, so that a ride can carry the same thing inside.
#include "fence.h"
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
ABI int world_step(int i){fence::step(all[i]);return all[i].awake;}
ABI int world_resting(int i,int e){return fence::resting(all[i],e);}
ABI fence::Knock*world_knocks(int i){return all[i].knocks;}
ABI int world_knocked(int i){return all[i].knocked;}
ABI solid::V*world_press(int i){return all[i].press;}
ABI float*world_pose(int i){
 float*p=out;for(int e=0;e<all[i].plan.rails;e++){const solid::Body&b=all[i].rail[e];*p++=b.p.x;*p++=b.p.y;*p++=b.p.z;*p++=b.q.x;*p++=b.q.y;*p++=b.q.z;*p++=b.q.w;}
 return out;
}
// Lays a rail down somewhere, at rest. in: place and turn.
ABI void world_put(int i,int e){solid::Body&b=all[i].rail[e];b.p={in[0],in[1],in[2]};b.q={in[3],in[4],in[5],in[6]};b.v=b.w={0,0,0};all[i].awake=1;all[i].calm=0;}
