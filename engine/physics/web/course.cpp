// The fences of a course for script. The other side is web/engine/fences.ts.
#include "physics/fence/course.h"
#include "core/memory.h"
using namespace eq;using namespace eq::phys;
namespace{struct Whole{Course c;Gate gate[96];f32 state[64];Told told;u8*room,*kept;f32 pose[FencePlan::rails*7];};}
EQ_EXPORT Whole*eq_course_make(){
 Allocator&a=memory::heap(MemTag::Physics);Whole*h=(Whole*)a.alloc(sizeof(Whole),16);*h={};const usize n=Course::bytes(),m=Course::scratch();h->room=(u8*)a.alloc(n+m,16);h->kept=(u8*)a.alloc(n,16);Block b(h->room,n),t(h->room+n,m);h->c.make(b,t);return h;
}
EQ_EXPORT void eq_course_free(Whole*h){Allocator&a=memory::heap(MemTag::Physics);a.free(h->room,Course::bytes()+Course::scratch());a.free(h->kept,Course::bytes());a.free(h,sizeof(Whole));}
EQ_EXPORT Gate*eq_course_gates(Whole*h){return h->gate;}
EQ_EXPORT f32*eq_course_state(Whole*h){return h->state;}
EQ_EXPORT void eq_course_clear(Whole*h){h->c.clear();}
EQ_EXPORT const Told*eq_course_step(Whole*h,i32 gates){h->told=h->c.step(h->gate,gates,ridden(h->state));return &h->told;}
// Everything that has to be kept to go on from here, so many bytes at eq_course_kept, and back again.
EQ_EXPORT u8*eq_course_kept(Whole*h){return h->kept;}
EQ_EXPORT i32 eq_course_keep(Whole*h){return (i32)h->c.keep(h->kept);}
EQ_EXPORT void eq_course_back(Whole*h){h->c.back(h->kept);}
// Not 0: something had no room in the last step.
EQ_EXPORT i32 eq_course_lost(Whole*h){return h->c.lost();}
// Seven numbers for each rail in the space of the fence, place and turn. 0 if nobody works on this fence just now.
EQ_EXPORT const f32*eq_course_pose(Whole*h,i32 gate){
 const i32 k=h->c.slot(gate);if(k<0)return nullptr;const Yard&y=h->c.y[k];f32*p=h->pose;for(i32 i=0;i<y.h->rails;i++){const Pose&a=h->c.w[k].body[y.rail[i].body].at;*p++=a.p.x;*p++=a.p.y;*p++=a.p.z;*p++=a.q.x;*p++=a.q.y;*p++=a.q.z;*p++=a.q.w;}return h->pose;
}
