// The other side is web/engine/rope.ts.
#include "soft/rope.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Rope* eq_rope_make(int rows, int ring) { return rows < 8 || ring < 3 ? nullptr : ropeMake(own(), rows, ring); }
EQ_EXPORT void eq_rope_free(Rope* r) { anim::destroy(own(), r); }
EQ_EXPORT void* eq_rope_part(Rope* r, int i) {
  void* const p[] = {&r->look, &r->now, r->place, r->normal, r->tone, &r->wound};
  return p[i];
}
EQ_EXPORT void eq_rope_lay(Rope* r, jobs::Errand* errand) {
  errand->begin([=] { ropeLay(*r); });
}
