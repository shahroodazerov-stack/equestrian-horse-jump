// The other side is web/engine/tail.ts.
#include "anim/skeleton.h"
#include "anim/tail.h"
#include "core/jobs.h"
#include <cstring>
using namespace eq;
using namespace eq::anim;
EQ_EXPORT Tail* eq_tail_make(int count, int joints, int wisps, int which, int low, int level, int ropes, f32 full) {
  return tailMake(memory::heap(MemTag::Anim), {count, joints, 4 * (joints - 1), wisps, which, low != 0, level != 0, ropes != 0, full});
}
EQ_EXPORT void eq_tail_free(Tail* t) { destroy(memory::heap(MemTag::Anim), t); }
// Where script finds each part: first what it writes once, then what it writes for each picture, then what comes out.
EQ_EXPORT void* eq_tail_part(Tail* t, int i) {
  Locks& l = *t->locks;
  void* const p[] = {l.given,  l.steps, l.lock,     t->wisp,  t->reach, t->root,  &t->rest, t->hang.flesh,
                     &t->wide, &t->now, l.position, l.normal, l.flow,   l.curves, l.ends};
  return p[i];
}
EQ_EXPORT void eq_tail_pull_joints(Tail* t, const Skeleton* skel, i32 j0, i32 j1, i32 j2, i32 j3, i32 j4) {
  if (!t || !skel) return;
  const i32 idx[5] = {j0, j1, j2, j3, j4};
  for (int k = 0; k < 5; k++) {
    if (idx[k] >= 0 && idx[k] < skel->bones) std::memcpy(t->now.joints[k], &skel->local[idx[k]], 64);
  }
}
EQ_EXPORT void eq_tail_ready(Tail* t) { tailReady(*t); }
EQ_EXPORT int eq_tail_begin(Tail* t) { return tailBegin(*t); }
EQ_EXPORT void eq_tail_lay(Tail* t, jobs::Errand* errand) {
  errand->begin([=] { tailLay(*t); });
}
