// Memory of things that live and go as one: a tail, a coat, a crowd.
#pragma once
#include "core/memory.h"
#include <utility>

namespace eq::anim {
template <class T, class... A>
T* create(Allocator& from, A&&... a) {
  return new (from.alloc(sizeof(T), alignof(T) < 16 ? 16 : alignof(T))) T(std::forward<A>(a)...);
}
template <class T>
void destroy(Allocator& from, T* p) {
  if (!p) return;
  p->~T();
  from.free(p, sizeof(T));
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
} // namespace eq::anim
