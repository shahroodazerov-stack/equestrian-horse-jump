// The other side is web/engine/person.ts.
#include "fall/person.h"
#include "anim/keeper.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::fall;
namespace {
struct Fallen {
  Person person;
  Lengths bones = {};
  f32 kg[kParts] = {};
};
static_assert(sizeof(Bar) == 27 * sizeof(f32) && sizeof(Grip) == 15 * sizeof(f32)); // web/engine/person.ts
Allocator& own() { return memory::heap(MemTag::Physics); }
} // namespace
EQ_EXPORT Fallen* eq_person_make() { return anim::create<Fallen>(own()); }
EQ_EXPORT void eq_person_free(Fallen* f) { anim::destroy(own(), f); }
EQ_EXPORT void* eq_person_part(Fallen* f, int i) {
  void* const p[] = {&f->bones, f->person.part, f->person.blow, &f->person.ground, f->kg, f->person.bar, f->person.grip};
  return p[i];
}
EQ_EXPORT void eq_person_build(Fallen* f) {
  f->person.make(f->bones);
  for (int i = 0; i < kParts; i++) f->kg[i] = f->person.weighs(i);
}
EQ_EXPORT void eq_person_begin(Fallen* f) { f->person.begin(); }
EQ_EXPORT void eq_person_want(Fallen* f, int k, f32 x, f32 y, f32 z, f32 w, f32 tone) { f->person.want(k, {x, y, z, w}, tone); }
EQ_EXPORT void eq_person_help(Fallen* f, int i, f32 x, f32 y, f32 z, f32 w, f32 most) { f->person.help(i, {x, y, z, w}, most); }
EQ_EXPORT int eq_person_step(Fallen* f) { return f->person.step(), int(f->person.met); }
EQ_EXPORT void eq_person_bars(Fallen* f, int n) { f->person.bars = clamp(n, 0, Person::kBars); }
EQ_EXPORT void eq_person_grips(Fallen* f, int n) { f->person.grips = clamp(n, 0, Person::kGrips); }
EQ_EXPORT int eq_person_struck(Fallen* f) { return int(f->person.struck); }
EQ_EXPORT void eq_person_brace(Fallen* f, f32 most) { f->person.brace(most); }
