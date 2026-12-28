// The other side is web/engine/stirrup.ts.
#include "anim/keeper.h"
#include "soft/stirrup.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Stirrup* eq_stirrup_make() { return anim::create<Stirrup>(own()); }
EQ_EXPORT void eq_stirrup_free(Stirrup* s) { anim::destroy(own(), s); }
EQ_EXPORT void* eq_stirrup_part(Stirrup* s, int i) { return i ? static_cast<void*>(&s->from) : &s->made; }
EQ_EXPORT void eq_stirrup_begin(Stirrup* s, f32 dt, f32 kick) { stirrupBegin(*s, dt, kick); }
EQ_EXPORT void eq_stirrup_step(Stirrup* s, f32 dt) { stirrupStep(*s, dt); }
