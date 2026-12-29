// The whole state of a ride as bytes: to put it back, to compare it, to run
// back through it in a replay. Every part registers its block once, in an order
// that never changes, because the name and the order are what a save knows.
#pragma once
#include "core/containers.h"
#include "core/name.h"

namespace eq::frame {
class Snapshots {
 public:
  explicit Snapshots(Allocator& a) : parts_(a), memory_(a) {}
  // A block of plain data that stays where it is.
  void add(const char* name, void* data, usize bytes);
  // Something that has to be written out, such as a World. `load` says false if the bytes are not whole.
  using Save = void (*)(const void* who, Array<u8>& out);
  using Load = bool (*)(void* who, Span<const u8> in);
  void add(const char* name, void* who, Save save, Load load);

  void save(Array<u8>& out) const; // replaces what is in it
  // All or nothing: if the bytes do not fit, nothing is changed, except where a
  // Load says no by itself.
  bool restore(Span<const u8> in);
  u64 hash() const;                // of all parts
  // The first part and byte in which the present state differs from a saved one.
  struct Where {
    const char* part = nullptr; // nothing: no difference
    usize byte = 0;
  };
  Where compare(Span<const u8> with) const;
  u32 count() const { return parts_.count(); }
  const char* nameOf(u32 i) const { return parts_[i].name; }
  u64 hashOf(u32 i) const;

 private:
  struct Part {
    const char* name;
    void* who;
    usize bytes; // of a block, or 0 with the two functions
    Save save;
    Load load;
  };
  struct Head {
    u64 name;
    u64 bytes;
  };
  Array<Part> parts_;
  Allocator& memory_;
};

// Many states one after the other, for going back in a replay. Most of a state
// is the same as a moment before, so only the difference is kept, and every
// `whole` states one in full. When the room is used up, the oldest leave.
// It may be exceeded by what comes between two full ones.
class History {
 public:
  History(Allocator& a, usize room, u32 whole = 16) : memory_(a), entries_(a), last_(a), work_(a), room_(room), whole_(whole) {}
  ~History() { clear(); }
  History(const History&) = delete;
  History& operator=(const History&) = delete;
  void push(u64 step, Span<const u8> state);  // steps only grow
  // The newest state at or before `step`. False if it goes back further than that.
  bool at(u64 step, Array<u8>& state, u64& found);
  void cut(u64 after); // forgets everything after this step
  void clear();
  u32 count() const { return entries_.count() - gone_; }
  usize bytes() const { return used_; }

 private:
  struct Entry {
    u64 step;
    u8* data;
    u32 bytes, size; // packed, and of the state
    bool full;
  };
  bool drop();
  Allocator& memory_;
  Array<Entry> entries_;
  Array<u8> last_, work_;
  usize room_, used_ = 0;
  u32 whole_, since_ = 0, gone_ = 0;
};

// The difference between two states of one size, in few bytes: long runs of what
// is the same cost next to nothing. `before` may be empty, which counts as noughts.
void packDifference(Span<const u8> before, Span<const u8> now, Array<u8>& out);
// Turns `state` from before into now. False if the bytes are not whole.
bool applyDifference(Span<const u8> packed, Span<u8> state);
}  // namespace eq::frame
