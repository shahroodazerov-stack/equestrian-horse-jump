// The other side is web/engine/mane.ts.
#include "anim/skeleton.h"
#include "soft/mane.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::soft;
static Allocator& own() { return memory::heap(MemTag::Soft); }
EQ_EXPORT Mane* eq_mane_make(int rows, int crest, int n, int bones) { return maneMake(own(), rows, crest, n, bones); }
EQ_EXPORT void eq_mane_free(Mane* m) { anim::destroy(own(), m); }
EQ_EXPORT void* eq_mane_part(Mane* m, int i) {
  void* const p[] = {m->step,    m->own, m->half,  m->room,  m->share, m->at,   m->skin, m->out,     m->bone,   m->string, m->hangs,
                     m->seconds, m->now, m->joint, m->world, m->line,  m->fist, m->p,    m->skinNow, m->outNow, m->curves};
  return p[i];
}
EQ_EXPORT void eq_mane_bind(Mane* m, anim::Skeleton* skel) {
  if (m && skel && skel->bones >= m->bones) m->joint = skel->local;
}
EQ_EXPORT void eq_mane_ready(Mane* m, f32 root, f32 end, f32 air, f32 pace) {
  m->hangs[0] = root, m->hangs[1] = end, m->air = air, m->pace = pace, m->ready();
}
EQ_EXPORT void eq_mane_lay(Mane* m, jobs::Errand* errand) {
  errand->begin([=] { m->lay(); });
}
