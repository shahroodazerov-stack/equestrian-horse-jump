// What animation asks of four numbers at once beyond core/simd.h and core/wide_math.h.
#pragma once
#include "core/math.h"
#include "core/memory.h"
#include "core/wide_math.h"

namespace eq::anim {
EQ_INLINE F4 saturate(F4 v) { return clamp(v, F4::zero(), F4(1.f)); }
// 3t^2 - 2t^3 of whatever is cut to 0..1 first, for one number and for four.
EQ_INLINE F4 ease(F4 v) {
  const F4 u = saturate(v);
  return u * u * (F4(3.f) - u * 2.f);
}
EQ_INLINE f32 ease(f32 v) {
  const f32 u = eq::saturate(v);
  return u * u * (3 - 2 * u);
}
EQ_INLINE F4 tanh(F4 x) {
  const F4 a = abs(x), z = x * x;
  // A short series where the two exponentials would cancel each other.
  const F4 near = x + x * z * ((((F4(-5.70498872745e-3f) * z + F4(2.06390887954e-2f)) * z + F4(-5.37397155531e-2f)) * z + F4(1.33314422036e-1f)) * z + F4(-3.33332819422e-1f));
  return select(a < F4(.625f), near, copySign(F4(1.f) - F4(2.f) / (exp(a + a) + F4(1.f)), x));
}
// Of length one. What has no length stays as it is.
EQ_INLINE V3x4 normalize(V3x4 a) {
  const F4 l = length(a);
  return a * (F4(1.f) / select(l == F4::zero(), F4(1.f), l));
}
EQ_INLINE V3x4 lerp(V3x4 a, V3x4 b, F4 t) { return a + (b - a) * t; }
EQ_INLINE V3x4 operator*(V3x4 a, f32 s) { return a * F4(s); }
// Four loose places, each three numbers in a row, into lanes. Reads one number past each.
EQ_INLINE V3x4 gather(const f32* a, const f32* b, const f32* c, const f32* d) {
  F4 p = F4::load(a), q = F4::load(b), r = F4::load(c), s = F4::load(d);
  transpose(p, q, r, s);
  return {p, q, r};
}
EQ_INLINE void scatter(f32* to, usize step, V3x4 v) {
  for (int k = 0; k < 4; k++, to += step) to[0] = v.x[k], to[1] = v.y[k], to[2] = v.z[k];
}

// All that belongs to one owner (a tail, a coat), given back together.
class Keeper final : public Allocator {
 public:
  explicit Keeper(Allocator& from) : from_(from) {}
  ~Keeper() {
    while (last_) {
      Head* h = last_;
      last_ = h->before;
      from_.free(h, h->bytes);
    }
  }
  Keeper(const Keeper&) = delete;
  Keeper& operator=(const Keeper&) = delete;
  void* alloc(usize bytes, usize = 16) override {
    Head* h = static_cast<Head*>(from_.alloc(bytes + sizeof(Head), 16));
    h->before = last_, h->bytes = bytes + sizeof(Head), last_ = h;
    return h + 1;
  }
  void free(void*, usize) override {}

 private:
  struct alignas(16) Head {
    Head* before;
    usize bytes;
  };
  Allocator& from_;
  Head* last_ = nullptr;
};
}  // namespace eq::anim
