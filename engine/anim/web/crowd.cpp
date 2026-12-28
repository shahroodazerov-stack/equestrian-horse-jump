// The other side is web/people/crowd-body.ts.
#include "anim/crowd.h"
#include "anim/keeper.h"
#include "core/jobs.h"
#include "core/profile.h"
using namespace eq;
using namespace eq::anim;
namespace {
struct Crowd {
  Keeper keep;
  Bystander* ask = nullptr;
  f32 *laid = nullptr, *where = nullptr;
  explicit Crowd(Allocator& from) : keep(from) {}
};
static_assert(sizeof(void*) != 4 || sizeof(Bystander) == 111 * 4);
Allocator& own() { return memory::heap(MemTag::Anim); }
} // namespace
EQ_EXPORT Crowd* eq_crowd_make(int most) {
  if (most < 1) return nullptr;
  Crowd* c = create<Crowd>(own(), own());
  c->ask = c->keep.make<Bystander>(usize(most)).data;
  c->laid = c->keep.make<f32>(usize(most) * 8 * Bystander::kBones).data, c->where = c->keep.make<f32>(usize(most) * 3 * Bystander::kBones).data;
  return c;
}
EQ_EXPORT void eq_crowd_free(Crowd* c) { destroy(own(), c); }
EQ_EXPORT void* eq_crowd_part(Crowd* c, int i) {
  void* const p[] = {c->ask, c->laid, c->where};
  return p[i];
}
EQ_EXPORT void eq_crowd_lay(Crowd* c, int n) {
  EQ_PROFILE("anim: near figures");
  for (int i = 0; i < n; i++) lay(c->ask[i], c->laid + i * 8 * Bystander::kBones, c->where + i * 3 * Bystander::kBones);
}
