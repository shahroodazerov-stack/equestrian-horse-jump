// The other side is web/engine/rug.ts.
#include "soft/rug.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Rug* eq_rug_make(int strips, int rows, int bones) {
  return strips < 3 || rows < 2 || bones < 1 ? nullptr : rugMake(own(), strips, rows, bones);
}
EQ_EXPORT void eq_rug_free(Rug* r) { anim::destroy(own(), r); }
EQ_EXPORT void* eq_rug_part(Rug* r, int i) {
  void* const p[] = {r->cut, r->face, r->strip, r->joint, &r->now, r->place, r->normal, r->spot};
  return p[i];
}
EQ_EXPORT void eq_rug_ready(Rug* r) { rugReady(*r); }
EQ_EXPORT void eq_rug_lay(Rug* r, jobs::Errand* errand) {
  errand->begin([=] { rugLay(*r); });
}
