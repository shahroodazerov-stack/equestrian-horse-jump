// The engine's side of doors.h.
#include "physics/fence/course.h"
using namespace eq;using namespace eq::phys;
namespace{
// Told and Gate are the same words on both sides. The memory is there from the start, for a riding has no heap.
constexpr usize stateRoom=240<<10,scratchRoom=448<<10;
alignas(16) u8 state[stateRoom],scratch_[scratchRoom];
struct Doors{Course c;Solid solid[96]={};Fitted block[96*solidMost];Pots pots[96]={};Pot pot[96*potMost];bool ready=false;}d;
Course&course(){if(!d.ready){Block a(state,stateRoom),b(scratch_,scratchRoom);if(!d.c.make(a,b))__builtin_trap();d.ready=true;}return d.c;}
}
extern "C"{
void door_clear(){course().clear();for(Solid&s:d.solid)s={};for(Pots&s:d.pots)s={};}
void door_mend(int i){course().mend(i);}
void door_solid(int i,const short*p,int n){
 Fitted*o=d.block+i*solidMost;n=least(n,solidMost);for(int k=0;k<n;k++,p+=5)o[k]={.01f*(f32)p[0],.01f*(f32)p[1],.01f*(f32)p[2],.01f*(f32)p[3],.01f*(f32)p[4]};d.solid[i]={o,n};
}
void door_beside(int i,const short*p,int n){
 Pot*o=d.pot+i*potMost;n=least(n,potMost);for(int k=0;k<n;k++,p+=6)o[k]={.01f*(f32)p[0],.01f*(f32)p[1],.01f*(f32)p[2],.01f*(f32)p[3],.01f*(f32)p[4],.01f*(f32)p[5]};d.pots[i]={o,n};
}
void door_step(const void*g,int n,const f32*s,void*told){*(Told*)told=course().step((const Gate*)g,n,ridden(s),d.solid,d.pots);}
void door_break(int i,const short*p,const f32*by){Gate g{};g.width=.01f*(f32)p[1];course().breaks(i,g,{.01f*(f32)p[0],.01f*(f32)p[1],.01f*(f32)p[2],.01f*(f32)p[3]},{by[0],by[1],by[2]});}
int door_keep(void*to){return (int)course().keep(to);}
void door_back(const void*from){course().back(from);}
const void*door_shown(int k){static Shown s;s=course().shown(k);return &s;}
const void*door_pieces(const void*g,int i,int*n){static Piece p[48];*n=course().pieces((const Gate*)g,i,d.solid,d.pots,p,48);return p;}
void door_shove(int i,int what,const f32*p,const f32*j){course().shove(i,what,{p[0],p[1],p[2]},{j[0],j[1],j[2]});}
int door_most(){return (int)Course::keepMost();}
}
