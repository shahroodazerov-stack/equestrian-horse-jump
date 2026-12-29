// The other side is web/engine/reins.ts.
#include "soft/reins.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Reins* eq_reins_make(const anim::Neck* neck, anim::Rein* left, anim::Bight* loose, anim::Rein* right, int bars) {
  return reinsMake(own(), neck, &left->strap, &loose->strap, &right->strap, bars);
}
EQ_EXPORT void eq_reins_free(Reins* r) { reinsFree(own(), r); }
EQ_EXPORT void* eq_reins_part(Reins* r, int i) { return i ? static_cast<void*>(&r->now) : r->bar; }
EQ_EXPORT void eq_reins_drop(Reins* r) { reinsDrop(*r); }
EQ_EXPORT void eq_reins_lay(Reins* r) { reinsLay(*r); }
