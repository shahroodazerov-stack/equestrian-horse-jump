// The other side is web/engine/neck.ts.
#include "anim/neck.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::anim;
static Allocator& own() { return memory::heap(MemTag::Anim); }
EQ_EXPORT Neck* eq_neck_make(int spots, int bones) { return neckMake(own(), spots, bones); }
EQ_EXPORT void eq_neck_free(Neck* n) { destroy(own(), n); }
EQ_EXPORT void* eq_neck_part(Neck* n, int i) {
  void* const p[] = {n->spot, n->crest, n->in, n->lens, n->swell};
  return p[i];
}
EQ_EXPORT void eq_neck_bind(Neck* n, const Skeleton* skel) {
  if (n) n->skel = skel;
}
EQ_EXPORT void eq_neck_bones(Neck* n) { neckBones(*n); }
EQ_EXPORT void eq_neck_fit(Neck* n) { neckFit(*n); }
EQ_EXPORT void eq_neck_crest(Neck* n) { neckCrest(*n); }
EQ_EXPORT f32 eq_neck_middle(Neck* n) { return n->middle; }
EQ_EXPORT f32 eq_neck_out(Neck* n, f32 x, f32 y, f32 side, f32 free, int widest) { return n->out(x, y, side, free, widest != 0); }
EQ_EXPORT f32 eq_neck_seen(Neck* n, f32 x, f32 y, f32 side, f32 free) { return n->seen(x, y, side, free); }

// The arrays of a strap, in the order of its attributes, then what is written before each picture and what is read after.
static void* partOf(const Strap& s, int i) {
  void* const p[] = {s.position, s.normal, s.core, s.face, s.uv, s.trim};
  return p[i];
}
EQ_EXPORT Rein* eq_rein_make(const Neck* n, f32 side) { return reinMake(own(), n, side); }
EQ_EXPORT void eq_rein_free(Rein* r) { destroy(own(), r); }
EQ_EXPORT void* eq_rein_part(Rein* r, int i) { return i < 6 ? partOf(r->strap, i) : i == 6 ? static_cast<void*>(&r->now) : r->off; }
EQ_EXPORT void eq_rein_lay(Rein* r) { reinLay(*r); }
EQ_EXPORT f32 eq_rein_high(const Rein* r) { return r->high; }
EQ_EXPORT Bight* eq_bight_make(const Neck* n, int rings, f32 hair) { return bightMake(own(), n, rings, hair); }
EQ_EXPORT void eq_bight_free(Bight* b) { destroy(own(), b); }
EQ_EXPORT void* eq_bight_part(Bight* b, int i) {
  return i < 6 ? partOf(b->strap, i) : i == 6 ? static_cast<void*>(&b->now) : i == 7 ? static_cast<void*>(b->ends) : b->points;
}
EQ_EXPORT void eq_bight_lay(Bight* b, jobs::Errand* errand) {
  errand->begin([=] { bightLay(*b); });
}
