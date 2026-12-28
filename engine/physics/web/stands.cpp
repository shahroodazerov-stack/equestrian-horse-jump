// What stands in a place, for script. The other side is web/engine/stands.ts.
#include "physics/field/stands.h"
#include "core/memory.h"
#include <new>
using namespace eq;using namespace eq::phys;
static Allocator&heap(){return memory::heap(MemTag::Physics);}
EQ_EXPORT Stands*eq_stands_make(){return new(heap().alloc(sizeof(Stands),16))Stands(heap());}
EQ_EXPORT void eq_stands_free(Stands*s){s->~Stands();heap().free(s,sizeof(Stands));}
EQ_EXPORT void eq_stands_rounds(Stands*s,const f32*r,i32 n,i32 open){for(i32 i=0;i<n;i++,r+=3){if(open)s->keepOpen(r[0],r[1],r[2]);else s->round(r[0],r[1],r[2]);}}
// Nine numbers for each triangle, heights over the ground under each corner.
EQ_EXPORT void eq_stands_surface(Stands*s,const f32*p,i32 triangles){for(i32 i=0;i<triangles;i++,p+=9)s->surface({p[0],p[1],p[2]},{p[3],p[4],p[5]},{p[6],p[7],p[8]});}
EQ_EXPORT i32 eq_stands_finish(Stands*s){s->finish();return s->count();}
EQ_EXPORT const Round*eq_stands_all(const Stands*s){return s->things();}
EQ_EXPORT i32 eq_stands_near(const Stands*s,f32 x,f32 z,f32 reach,f32*out,i32 room){return s->near(x,z,reach,(Round*)(void*)out,room);}
