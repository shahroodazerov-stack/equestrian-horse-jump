// The other side is web/engine/flesh.ts.
#include "anim/skeleton.h"
#include "soft/flesh.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::soft;
namespace {
struct Body {
  Flesh flesh;
  f64 seconds = 0;
  Mat4 world;
  Mat4* joint = nullptr;
  const anim::Skeleton* skel = nullptr;
  anim::Keeper keep;
  explicit Body(Allocator& from) : keep(from) {}
};
Allocator& own() { return memory::heap(MemTag::Soft); }
} // namespace
EQ_EXPORT Body* eq_flesh_make(int lumps, int bones) {
  if (lumps < 1 || lumps > Flesh::kMost || bones < 1) return nullptr;
  Body* b = anim::create<Body>(own(), own());
  b->joint = b->keep.make<Mat4>(usize(bones)).data, b->flesh.count = lumps;
  return b;
}
EQ_EXPORT void eq_flesh_free(Body* b) { anim::destroy(own(), b); }
EQ_EXPORT void* eq_flesh_part(Body* b, int i) {
  void* const p[] = {b->flesh.lump, b->flesh.foot, b->flesh.sole, b->flesh.out, &b->seconds, &b->world, b->joint};
  return p[i];
}
EQ_EXPORT void eq_flesh_bind(Body* b, const anim::Skeleton* skel) {
  if (b) b->skel = skel;
}
EQ_EXPORT void eq_flesh_step(Body* b) { b->flesh.step(b->seconds, b->world, b->skel ? b->skel->local : b->joint); }
