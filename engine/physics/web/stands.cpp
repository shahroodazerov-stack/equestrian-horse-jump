// What stands in a place, for script. The other side is web/engine/stands.ts.
#include "physics/field/stands.h"
#include "core/memory.h"
#include <new>
using namespace eq;using namespace eq::phys;
static Allocator&heap(){return memory::heap(MemTag::Physics);}
EQ_EXPORT Stands*eq_stands_make(){return new(heap().alloc(sizeof(Stands),16))Stands(heap());}
EQ_EXPORT void eq_stands_free(Stands*s){s->~Stands();heap().free(s,sizeof(Stands));}
EQ_EXPORT void eq_stands_rounds(Stands*s,const f32*r,i32 n,i32 open){for(i32 i=0;i<n;i++,r+=3){if(open)s->keepOpen(r[0],r[1],r[2]);else s->round(r[0],r[1],r[2]);}}
// The first nine words are the hills.
EQ_EXPORT void eq_stands_mesh(Stands*s,const f32*high,const f32*way,f32 x0,f32 z0,f32 cell,i32 nx,i32 nz,const Cut*cut,i32 cuts,const f32*corners,i32 triangles,const f32*move,f32 far){s->mesh({high,way,x0,z0,cell,nx,nz,cut,cuts},corners,triangles,move,far);}
EQ_EXPORT i32 eq_stands_finish(Stands*s){s->finish();return s->count();}
EQ_EXPORT const Round*eq_stands_all(const Stands*s){return s->things();}
EQ_EXPORT i32 eq_stands_near(const Stands*s,f32 x,f32 z,f32 reach,f32*out,i32 room){return s->near(x,z,reach,(Round*)(void*)out,room);}
