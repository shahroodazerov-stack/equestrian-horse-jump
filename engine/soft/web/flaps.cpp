// The other side is web/engine/flaps.ts.
#include "anim/keeper.h"
#include "soft/flaps.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Flaps* eq_flaps_make() { return anim::create<Flaps>(own()); }
EQ_EXPORT void eq_flaps_free(Flaps* f) { anim::destroy(own(), f); }
EQ_EXPORT void* eq_flaps_part(Flaps* f, int i) { return i ? static_cast<void*>(&f->now) : &f->made; }
EQ_EXPORT void eq_flaps_begin(Flaps* f, f32 dt) { flapsBegin(*f, dt); }
EQ_EXPORT void eq_flaps_step(Flaps* f, f32 dt) { flapsStep(*f, dt); }
