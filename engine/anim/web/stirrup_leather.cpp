// The other side is web/engine/stirrup-leather.ts.
#include "anim/stirrup_leather.h"
using namespace eq;
using namespace eq::anim;
static Allocator& own() { return memory::heap(MemTag::Anim); }
EQ_EXPORT StirrupLeather* eq_leather_make(int links) { return links < 2 ? nullptr : create<StirrupLeather>(own(), own(), links); }
EQ_EXPORT void eq_leather_free(StirrupLeather* l) { destroy(own(), l); }
EQ_EXPORT void* eq_leather_part(StirrupLeather* l, int i) {
  void* const p[] = {l->at, l->iron, l->place, l->normal};
  return p[i];
}
EQ_EXPORT void eq_leather_lay(StirrupLeather* l, f32 side, int hangs) {
  const Quat turn(l->iron[0], l->iron[1], l->iron[2], l->iron[3]);
  l->lay(side, hangs ? &turn : nullptr);
}
