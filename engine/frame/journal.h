// A ride as it was played: what it started from and what the player did in each
// step. With the same simulation it plays out the same again, bit for bit. Every
// second the hash of the state is noted, so that a replay that goes wrong says
// when it did, and not only that the end is another one.
#pragma once
#include "core/containers.h"

namespace eq::frame {
struct JournalHead {
  u32 simulation = 0; // its version. A finished one never changes
  u32 inputBytes = 0; // of one step
  u32 checkEvery = 120;
  u64 seed = 0, place = 0; // place: hash of the course and everything else that was given at the start
};

class JournalWriter {
 public:
  JournalWriter(Allocator& a, const JournalHead& head);
  // Before each step what the player does, and after every `checkEvery`th the hash of the state.
  void input(const void* bytes);
  bool wantsCheck() const { return steps_ && steps_ % head_.checkEvery == 0; }
  void check(u64 hash);
  u64 steps() const { return steps_; }
  // The finished journal. More may be written afterwards, and this may be asked again.
  void finish(Array<u8>& out) const;

 private:
  JournalHead head_;
  Array<u8> inputs_, last_;
  Array<u64> checks_;
  u64 steps_ = 0;
  u32 same_ = 0; // steps in a row in which nothing changed
};

class JournalReader {
 public:
  explicit JournalReader(Allocator& a) : last_(a) {}
  bool open(Span<const u8> bytes); // false: not a journal, or not a whole one
  const JournalHead& head() const { return head_; }
  u64 steps() const { return steps_; }
  // The input of the next step, or false at the end.
  bool input(void* bytes);
  // Whether the step that was just played has a hash noted, and which.
  bool check(u64& hash) const;
  void rewind();

 private:
  Span<const u8> inputs_, checks_;
  Array<u8> last_;
  JournalHead head_;
  u64 steps_ = 0, now_ = 0;
  usize at_ = 0;
  u32 same_ = 0;
};

// Plays a journal through and says where it leaves the road.
struct Verdict {
  bool same = false;
  u64 steps = 0;       // played
  u64 wrongBy = 0;     // the first check that differs: it went wrong in the steps up to here,
  u64 rightUntil = 0;  // and after this one
};
Verdict replay(JournalReader& j, FunctionRef<void(const void* input)> step, FunctionRef<u64()> hash);
}  // namespace eq::frame
