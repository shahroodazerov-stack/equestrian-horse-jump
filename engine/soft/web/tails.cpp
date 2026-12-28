// The other side is web/engine/tails.ts.
#include "anim/keeper.h"
#include "soft/tails.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Tails* eq_tails_make() { return anim::create<Tails>(own()); }
EQ_EXPORT void eq_tails_free(Tails* t) { anim::destroy(own(), t); }
EQ_EXPORT void* eq_tails_part(Tails* t, int i) { return i ? static_cast<void*>(&t->now) : &t->made; }
EQ_EXPORT void eq_tails_begin(Tails* t, f32 dt) { tailsBegin(*t, dt); }
EQ_EXPORT void eq_tails_step(Tails* t, f32 dt) { tailsStep(*t, dt); }
