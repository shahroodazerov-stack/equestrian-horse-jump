// Where memory comes from. Four ways, and the first that fits is the right one:
//
//   Scratch  gone at the end of the block, for lists that a function needs
//   Arena    gone all at once, for a picture, a place, a ride
//   Pool     things of one kind that come and go, named by handles
//   Heap     everything else, while a place is loaded
//
// Every one of them carries a tag, so that memory::used(tag) says who has what.
// None of them may be used by two threads at once, except the heap of
// memory::heap(), which has a lock.
#pragma once
#include "core/base.h"
#include <new>

namespace eq {
enum class MemTag : u8 { Core, World, Frame, Physics, Horse, Anim, Soft, Render, Stream, Audio, Tools, Count };

struct Allocator {
  virtual void* alloc(usize bytes, usize align = 16) = 0; // never nothing: without room the program stops
  virtual void free(void* p, usize bytes) = 0;            // with the size that was asked for. Nothing may be freed
  template <class T> Span<T> make(usize count) {          // set to noughts or to what T starts with
    EQ_CHECK(count <= (~usize(0) >> 1) / sizeof(T), "too many");
    T* p = static_cast<T*>(alloc(count * sizeof(T), alignof(T) < 16 ? 16 : alignof(T)));
    if constexpr (std::is_trivially_default_constructible_v<T>) {
      if (count) std::memset(static_cast<void*>(p), 0, count * sizeof(T));
    } else
      for (usize i = 0; i < count; i++) new (p + i) T();
    return {p, count};
  }

 protected:
  ~Allocator() = default;
};

namespace memory {
struct Use {
  usize now, most, budget; // bytes that were taken from the system. A budget of 0 is none
};
Use used(MemTag tag);
void setBudget(MemTag tag, usize bytes);
bool overBudget(MemTag tag);
const char* nameOf(MemTag tag);
void add(MemTag tag, usize bytes);  // for memory that does not come from here, such as a mapped file
void take(MemTag tag, usize bytes); // and when it is given back

// One general heap for each tag. Any thread may use it.
Allocator& heap(MemTag tag);
}  // namespace memory

// Hands out in order and takes back all at once. The room is reserved when it
// is made and taken from the system as it fills, so nothing ever moves. In the
// browser the whole room is taken at once: ask for what is needed there.
class Arena final : public Allocator {
 public:
  Arena() = default;
  Arena(MemTag tag, usize room) { init(tag, room); }
  Arena(void* memory, usize bytes) { initOver(memory, bytes); } // somebody else's memory
  ~Arena() { shutdown(); }
  Arena(const Arena&) = delete;
  Arena& operator=(const Arena&) = delete;
  void init(MemTag tag, usize room);
  void initOver(void* memory, usize bytes);
  void shutdown();

  void* alloc(usize bytes, usize align = 16) override {
    const usize at = alignUp(reinterpret_cast<usize>(base_) + used_, align) - reinterpret_cast<usize>(base_);
    if (EQ_UNLIKELY(at > room_ || bytes > room_ - at)) full(bytes);
    if (EQ_UNLIKELY(at + bytes > committed_)) more(at + bytes);
    used_ = at + bytes;
    if (used_ > most_) most_ = used_;
    return base_ + at;
  }
  // Gives back only the newest piece. The rest waits for reset().
  void free(void* p, usize bytes) override {
    if (p && static_cast<u8*>(p) + bytes == base_ + used_) used_ -= bytes;
  }
  usize mark() const { return used_; }
  void rewind(usize mark);
  void reset() { rewind(0); }
  void trim(); // what lies beyond the mark goes back to the system
  usize used() const { return used_; }
  usize most() const { return most_; }
  usize room() const { return room_; }
  bool owns(const void* p) const { return p >= base_ && p < base_ + room_; }
  u8* base() const { return base_; }

 private:
  [[noreturn]] void full(usize bytes) const;
  void more(usize upTo);
  u8* base_ = nullptr;
  usize used_ = 0, committed_ = 0, room_ = 0, most_ = 0;
  MemTag tag_ = MemTag::Core;
  bool ours_ = false;
};

// Two arenas in turn: what one picture made can still be read in the next one.
class PictureArena {
 public:
  void init(MemTag tag, usize room) { a_[0].init(tag, room), a_[1].init(tag, room); }
  void next() { a_[at_ ^= 1].reset(); }
  Arena& now() { return a_[at_]; }
  Arena& before() { return a_[at_ ^ 1]; }

 private:
  Arena a_[2];
  u32 at_ = 0;
};

// Every thread has one. What was made in the block is gone at its end:
//   ScratchScope s; Span<u32> list = s.make<u32>(n);
class ScratchScope {
 public:
  ScratchScope();
  ~ScratchScope() { arena_.rewind(mark_); }
  ScratchScope(const ScratchScope&) = delete;
  ScratchScope& operator=(const ScratchScope&) = delete;
  template <class T> Span<T> make(usize count) { return arena_.make<T>(count); }
  Arena& arena() { return arena_; }

 private:
  Arena& arena_;
  usize mark_;
};
// Room of each thread's scratch, before the first use on that thread. 64 MB natively, 4 MB in the browser.
void setScratchRoom(usize bytes);

// A general heap: any size, given back in any order, always in the same short
// time, and what lies empty goes back to the system. "Two-level segregated fit" after Masmano, Ripoll, Crespo and Real,
// "TLSF: a new dynamic memory allocator for real-time systems", ECRTS 2004.
class Heap final : public Allocator {
 public:
  Heap() = default;
  Heap(MemTag tag, usize piece) { init(tag, piece); }
  ~Heap() { shutdown(); }
  Heap(const Heap&) = delete;
  Heap& operator=(const Heap&) = delete;
  void init(MemTag tag, usize piece); // takes memory from the system in pieces of this size, or larger for a large thing
  void shutdown();
  void* alloc(usize bytes, usize align = 16) override;
  void free(void* p, usize bytes) override;
  usize used() const { return used_; }   // with the heads of the blocks
  usize taken() const { return taken_; } // from the system
  bool check() const;                    // walks through everything. For tests

 private:
  struct Block;
  struct Piece;
  static constexpr u32 kFine = 5, kFineCount = 1u << kFine, kFirst = 9, kCoarse = 40 - kFirst;
  static constexpr usize kSmall = usize(1) << kFirst; // below it the steps are even
  static void place(usize size, u32& a, u32& b);
  void link(Block* b);
  void unlink(Block* b);
  Block* find(usize size);
  void grow(usize size);
  void empty(Piece* p);
  MemTag tag_ = MemTag::Core;
  usize piece_ = 0, used_ = 0, taken_ = 0;
  Piece *pieces_ = nullptr, *spare_ = nullptr;
  u32 coarse_ = 0, fine_[kCoarse] = {};
  Block* free_[kCoarse][kFineCount] = {};
};

// Things of one kind that come and go. They never move. Handles are given out
// in the same order for the same calls, so a pool may be part of a simulation.
template <class T> class Pool {
 public:
  using Ref = Handle<T>;
  Pool() = default;
  Pool(Allocator& from, u32 room) { init(from, room); }
  ~Pool() { shutdown(); }
  Pool(const Pool&) = delete;
  Pool& operator=(const Pool&) = delete;
  void init(Allocator& from, u32 room) {
    EQ_ASSERT(!from_, "already made");
    from_ = &from, room_ = room;
    slots_ = static_cast<Slot*>(from.alloc(sizeof(Slot) * room, alignof(Slot)));
    for (u32 i = 0; i < room; i++) slots_[i].generation = 0;
    fresh_ = count_ = 0, free_ = kNone;
  }
  void shutdown() {
    if (!from_) return;
    clear();
    from_->free(slots_, sizeof(Slot) * room_);
    from_ = nullptr, slots_ = nullptr;
  }
  void clear() {
    for (u32 i = 0; i < fresh_; i++)
      if (alive(i)) remove({i, slots_[i].generation});
  }
  template <class... A> Ref add(A&&... a) {
    u32 i = free_;
    if (i != kNone) free_ = slots_[i].next;
    else {
      EQ_CHECK(fresh_ < room_, "the pool is full");
      i = fresh_++;
    }
    Slot& s = slots_[i];
    s.generation++; // odd: somebody lives here
    new (s.bytes) T{static_cast<A&&>(a)...};
    count_++;
    return {i, s.generation};
  }
  bool remove(Ref r) {
    T* p = get(r);
    if (!p) return false;
    p->~T();
    Slot& s = slots_[r.index];
    s.generation++;
    if (s.generation != ~u32(0) - 1) s.next = free_, free_ = r.index; // a slot whose numbers have run out is not used again
    count_--;
    return true;
  }
  T* get(Ref r) const {
    if (r.index >= fresh_ || !(r.generation & 1) || slots_[r.index].generation != r.generation) return nullptr;
    return at(r.index);
  }
  T& operator[](Ref r) const {
    T* p = get(r);
    EQ_CHECK(p, "the thing is gone");
    return *p;
  }
  u32 count() const { return count_; }
  u32 room() const { return room_; }
  // In the order of the slots.
  template <class F> void each(F&& f) const {
    for (u32 i = 0; i < fresh_; i++)
      if (alive(i)) f(Ref{i, slots_[i].generation}, *at(i));
  }

 private:
  static constexpr u32 kNone = ~u32(0);
  struct Slot {
    union {
      alignas(T) u8 bytes[sizeof(T)];
      u32 next;
    };
    u32 generation;
  };
  bool alive(u32 i) const { return slots_[i].generation & 1; }
  T* at(u32 i) const { return std::launder(reinterpret_cast<T*>(slots_[i].bytes)); }
  Allocator* from_ = nullptr;
  Slot* slots_ = nullptr;
  u32 room_ = 0, fresh_ = 0, count_ = 0, free_ = kNone;
};
}  // namespace eq
