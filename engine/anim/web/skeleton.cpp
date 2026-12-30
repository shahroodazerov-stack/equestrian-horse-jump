// WASM exports for the unified canonical Skeleton buffer.
#include "anim/skeleton.h"
#include <cstring>

using namespace eq;
using namespace eq::anim;

static Allocator& own() { return memory::heap(MemTag::Anim); }

EQ_EXPORT Skeleton* eq_skeleton_make(int bones) { return skeletonMake(own(), bones); }
EQ_EXPORT void eq_skeleton_free(Skeleton* s) { destroy(own(), s); }
EQ_EXPORT f32* eq_skeleton_ptr(Skeleton* s) { return s ? &s->local[0].c[0].x : nullptr; }
EQ_EXPORT f32* eq_skeleton_inverses_ptr(Skeleton* s) { return s ? &s->inverses[0].c[0].x : nullptr; }
EQ_EXPORT f32* eq_skeleton_skin_ptr(Skeleton* s) { return s ? &s->skin[0].c[0].x : nullptr; }
EQ_EXPORT void eq_skeleton_sync_frames(Skeleton* s) {
  if (s) s->syncFrames();
}
EQ_EXPORT void eq_skeleton_skin_update(Skeleton* s, const f32* rootWorld16) {
  if (!s || !rootWorld16) return;
  Mat4 rw;
  std::memcpy(&rw, rootWorld16, sizeof(Mat4));
  s->computeSkin(rw);
}
