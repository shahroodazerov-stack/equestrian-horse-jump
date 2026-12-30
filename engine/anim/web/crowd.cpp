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
  if (n >= 8) {
    jobs::parallelFor(u32(n), 4, [c](u32 a, u32 z, u32) {
      for (u32 i = a; i < z; i++) lay(c->ask[i], c->laid + usize(i) * 8 * Bystander::kBones, c->where + usize(i) * 3 * Bystander::kBones);
    });
  } else {
    for (int i = 0; i < n; i++) lay(c->ask[i], c->laid + usize(i) * 8 * Bystander::kBones, c->where + usize(i) * 3 * Bystander::kBones);
  }
}
// Parallel SIMD stage packing + scanned quaternion remapping + shadow joint scatter + eye sight.
EQ_EXPORT void eq_crowd_settle(const f32* laid, const f32* where, const CrowdSettleItem* items, int n, f32* stage, f32* thenStage, u32 wideFloats, f32 now) {
  EQ_PROFILE("anim: crowd settle");
  if (n <= 0 || !laid || !where || !items || !stage) return;
  if (n >= 8) {
    jobs::parallelFor(u32(n), 4, [=](u32 a, u32 z, u32) {
      for (u32 i = a; i < z; i++) {
        settleOne(laid + usize(i) * 8 * Bystander::kBones, where + usize(i) * 3 * Bystander::kBones, items[i], stage, thenStage, wideFloats, now);
      }
    });
  } else {
    for (int i = 0; i < n; i++) {
      settleOne(laid + usize(i) * 8 * Bystander::kBones, where + usize(i) * 3 * Bystander::kBones, items[i], stage, thenStage, wideFloats, now);
    }
  }
}
