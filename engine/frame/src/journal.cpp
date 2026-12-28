#include "frame/journal.h"
#include "core/archive.h"

// The bytes: mark, head, the number of steps, the inputs, the hashes, and at the
// end a hash of everything before it. An input is told by a count of steps in
// which nothing changed and then a mask of the bytes that did, with those bytes.
namespace eq::frame {
template <class A> static void describe(A& a, JournalHead& h) {
  a("simulation", h.simulation), a("inputBytes", h.inputBytes), a("checkEvery", h.checkEvery), a("seed", h.seed), a("place", h.place);
}
namespace {
constexpr u32 kMark = 0x314a5145, kMostInput = 256; // "EQJ1"
void number(Array<u8>& out, u64 n) {
  for (; n > 127; n >>= 7) out.push(u8(n | 128));
  out.push(u8(n));
}
bool number(Span<const u8> in, usize& at, u64& n) {
  n = 0;
  for (u32 shift = 0; at < in.count && shift < 64; shift += 7) {
    const u8 b = in.data[at++];
    n |= u64(b & 127) << shift;
    if (!(b & 128)) return true;
  }
  return false;
}
}  // namespace

JournalWriter::JournalWriter(Allocator& a, const JournalHead& head) : head_(head), inputs_(a), last_(a), checks_(a) {
  EQ_CHECK(head.inputBytes && head.inputBytes <= kMostInput && head.checkEvery, "an input of an impossible size");
  last_.resize(head.inputBytes);
}
void JournalWriter::input(const void* bytes) {
  const u8* p = static_cast<const u8*>(bytes);
  steps_++;
  if (!std::memcmp(p, last_.data(), head_.inputBytes)) {
    same_++;
    return;
  }
  number(inputs_, same_);
  same_ = 0;
  for (u32 i = 0; i < head_.inputBytes; i += 8) {
    const u32 n = min(8u, head_.inputBytes - i), at = inputs_.count();
    u8 mask = 0;
    inputs_.push(0);
    for (u32 k = 0; k < n; k++)
      if (p[i + k] != last_[i + k]) mask |= u8(1 << k), inputs_.push(last_[i + k] = p[i + k]);
    inputs_[at] = mask;
  }
}
void JournalWriter::check(u64 hash) {
  EQ_CHECK(wantsCheck() && checks_.count() == steps_ / head_.checkEvery - 1, "a check at the wrong step");
  checks_.push(hash);
}
void JournalWriter::finish(Array<u8>& out) const {
  out.clear();
  Writer w(out);
  u32 mark = kMark;
  JournalHead h = head_;
  w.put(mark), w.put(h);
  number(out, steps_);
  number(out, inputs_.count()), out.append(inputs_.span());
  number(out, checks_.count());
  w.raw(checks_.data(), sizeof(u64) * checks_.count());
  u64 all = hash64(out.data(), out.count());
  w.put(all);
}

bool JournalReader::open(Span<const u8> bytes) {
  steps_ = 0, inputs_ = checks_ = {};
  if (bytes.count < 8) return false;
  u64 all;
  std::memcpy(&all, bytes.data + bytes.count - 8, 8);
  if (hash64(bytes.data, bytes.count - 8) != all) return false;
  const Span<const u8> in(bytes.data, bytes.count - 8);
  Reader r(in);
  u32 mark = 0;
  JournalHead h;
  r.put(mark), r.put(h);
  if (!r.good() || mark != kMark || !h.inputBytes || h.inputBytes > kMostInput || !h.checkEvery) return false;
  usize at = in.count - r.left();
  u64 steps, n, m;
  if (!number(in, at, steps) || !number(in, at, n) || n > in.count - at) return false;
  const Span<const u8> inputs = in.part(at, usize(n));
  at += usize(n);
  if (!number(in, at, m) || m != (in.count - at) / 8 || (in.count - at) % 8 || m > steps / h.checkEvery) return false;
  head_ = h, steps_ = steps, inputs_ = inputs, checks_ = in.part(at, in.count - at);
  rewind();
  return true;
}
void JournalReader::rewind() {
  now_ = 0, at_ = 0, same_ = 0;
  last_.clear(), last_.resize(head_.inputBytes);
  u64 n;
  same_ = number(inputs_, at_, n) ? u32(n) : ~u32(0);
}
bool JournalReader::input(void* bytes) {
  if (now_ == steps_) return false;
  now_++;
  if (same_) {
    if (same_ != ~u32(0)) same_--;
  } else {
    for (u32 i = 0; i < head_.inputBytes; i += 8) {
      if (at_ >= inputs_.count) return false;
      const u8 mask = inputs_.data[at_++];
      for (u32 k = 0; k < 8 && i + k < head_.inputBytes; k++)
        if (mask >> k & 1) {
          if (at_ >= inputs_.count) return false;
          last_[i + k] = inputs_.data[at_++];
        }
    }
    u64 n;
    same_ = number(inputs_, at_, n) ? u32(n) : ~u32(0); // after the last change it stays like this
  }
  std::memcpy(bytes, last_.data(), head_.inputBytes);
  return true;
}
bool JournalReader::check(u64& hash) const {
  if (!now_ || now_ % head_.checkEvery) return false;
  const u64 i = now_ / head_.checkEvery - 1;
  if (i >= checks_.count / 8) return false;
  std::memcpy(&hash, checks_.data + i * 8, 8);
  return true;
}
Verdict replay(JournalReader& j, FunctionRef<void(const void*)> step, FunctionRef<u64()> hash) {
  j.rewind();
  Verdict v;
  alignas(16) u8 input[kMostInput];
  while (j.input(input)) {
    step(input);
    v.steps++;
    u64 want;
    if (!j.check(want)) continue;
    if (hash() != want) {
      v.wrongBy = v.steps;
      return v;
    }
    v.rightUntil = v.steps;
  }
  v.same = v.steps == j.steps();
  return v;
}
}  // namespace eq::frame
