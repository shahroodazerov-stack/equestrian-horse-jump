#include "frame/snapshot.h"

namespace eq::frame {
void Snapshots::add(const char* name, void* data, usize bytes) {
  for (const Part& p : parts_) EQ_CHECK(std::strcmp(p.name, name), "two parts with one name");
  EQ_CHECK(bytes, "a part without bytes");
  parts_.push({name, data, bytes, nullptr, nullptr});
}
void Snapshots::add(const char* name, void* who, Save saves, Load loads) {
  for (const Part& p : parts_) EQ_CHECK(std::strcmp(p.name, name), "two parts with one name");
  parts_.push({name, who, 0, saves, loads});
}
static u64 idOf(const char* name) { return hashText(name, std::strlen(name)); }
void Snapshots::save(Array<u8>& out) const {
  out.clear();
  for (const Part& p : parts_) {
    const u32 at = out.count();
    out.extend(sizeof(Head));
    if (p.bytes) std::memcpy(out.extend(u32(p.bytes)), p.who, p.bytes);
    else p.save(p.who, out);
    const Head h{idOf(p.name), out.count() - at - sizeof(Head)};
    std::memcpy(out.data() + at, &h, sizeof h);
  }
}
bool Snapshots::restore(Span<const u8> in) {
  // First a look at all of it, then the change.
  usize at = 0;
  for (const Part& p : parts_) {
    Head h;
    if (in.count - at < sizeof h) return false;
    std::memcpy(&h, in.data + at, sizeof h), at += sizeof h;
    if (h.name != idOf(p.name) || h.bytes > in.count - at || (p.bytes && h.bytes != p.bytes)) return false;
    at += usize(h.bytes);
  }
  if (at != in.count) return false;
  at = 0;
  for (Part& p : parts_) {
    Head h;
    std::memcpy(&h, in.data + at, sizeof h), at += sizeof h;
    if (p.bytes) std::memcpy(p.who, in.data + at, p.bytes);
    else if (!p.load(p.who, in.part(at, usize(h.bytes)))) return false;
    at += usize(h.bytes);
  }
  return true;
}
u64 Snapshots::hashOf(u32 i) const {
  const Part& p = parts_[i];
  if (p.bytes) return hash64(p.who, p.bytes);
  Array<u8> b(memory_);
  p.save(p.who, b);
  return hash64(b.data(), b.count());
}
u64 Snapshots::hash() const {
  u64 h = kHashStart;
  for (u32 i = 0; i < parts_.count(); i++) h = combine(h, hashOf(i));
  return h;
}
Snapshots::Where Snapshots::compare(Span<const u8> with) const {
  Array<u8> now(memory_);
  save(now);
  usize at = 0;
  for (const Part& p : parts_) {
    Head h;
    std::memcpy(&h, now.data() + at, sizeof h);
    const usize end = at + sizeof h + usize(h.bytes);
    for (usize i = at; i < end; i++)
      if (i >= with.count || with[i] != now[i]) return {p.name, i < at + sizeof h ? 0 : i - at - sizeof h};
    at = end;
  }
  return {};
}

// ---- Difference: again and again a count of bytes that are the same, a count
// of others, and those others, mixed with what was there before (xor).

static void number(Array<u8>& out, usize n) {
  for (; n > 127; n >>= 7) out.push(u8(n | 128));
  out.push(u8(n));
}
static bool number(Span<const u8> in, usize& at, usize& n) {
  n = 0;
  for (u32 shift = 0; at < in.count && shift < 32; shift += 7) {
    const u8 b = in.data[at++];
    n |= usize(b & 127) << shift;
    if (!(b & 128)) return true;
  }
  return false;
}
void packDifference(Span<const u8> before, Span<const u8> now, Array<u8>& out) {
  EQ_CHECK(before.empty() || before.count == now.count, "two states of different size");
  const u8 *a = before.empty() ? nullptr : before.data, *b = now.data;
  const usize n = now.count;
  const auto differs = [&](usize i) { return b[i] != (a ? a[i] : 0); };
  const auto word = [&](usize i) { // eight at once, nought if they are the same
    u64 x = 0, y;
    if (a) std::memcpy(&x, a + i, 8);
    std::memcpy(&y, b + i, 8);
    return x ^ y;
  };
  for (usize i = 0; i < n;) {
    const usize from = i;
    while (i + 8 <= n && !word(i)) i += 8;
    while (i < n && !differs(i)) i++;
    number(out, i - from);
    if (i == n) return;
    // Ends only where four in a row are the same: a new pair of counts would cost more than carrying them along.
    const usize start = i;
    usize end = i;
    for (; i < n && i - end < 4; i++)
      if (differs(i)) end = i + 1;
    i = end;
    number(out, end - start);
    u8* to = out.extend(u32(end - start));
    for (usize k = start; k < end; k++) *to++ = u8(b[k] ^ (a ? a[k] : 0));
  }
}
bool applyDifference(Span<const u8> packed, Span<u8> state) {
  usize at = 0, i = 0;
  while (i < state.count) {
    usize same, other;
    if (!number(packed, at, same) || same > state.count - i) return false;
    i += same;
    if (i == state.count) break;
    if (!number(packed, at, other) || other > state.count - i || other > packed.count - at) return false;
    for (usize k = 0; k < other; k++) state.data[i++] ^= packed.data[at++];
  }
  return at == packed.count;
}

void History::push(u64 step, Span<const u8> state) {
  EQ_CHECK(!count() || step > entries_.last().step, "steps only grow");
  const bool full = !count() || since_ >= whole_ || state.count != last_.count();
  work_.clear();
  packDifference(full ? Span<const u8>() : last_.span(), state, work_);
  u8* data = static_cast<u8*>(memory_.alloc(work_.count()));
  std::memcpy(data, work_.data(), work_.count());
  entries_.push({step, data, work_.count(), u32(state.count), full});
  used_ += work_.count();
  since_ = full ? 1 : since_ + 1;
  last_.clear(), last_.append(state);
  while (used_ > room_ && drop()) {}
}
// The oldest goes, and with it those that are only told as differences from it.
// The newest full one always stays.
bool History::drop() {
  u32 next = gone_ + 1;
  while (next < entries_.count() && !entries_[next].full) next++;
  if (next == entries_.count()) {
    // Everything hangs on the oldest one: the next state is kept in full, and then this can go.
    since_ = whole_;
    return false;
  }
  for (; gone_ < next; gone_++) used_ -= entries_[gone_].bytes, memory_.free(entries_[gone_].data, entries_[gone_].bytes);
  if (gone_ > 256 && gone_ > entries_.count() / 2) { // only now and then, because all the others move up
    Array<Entry> rest(memory_, entries_.count() - gone_ + 64);
    rest.append({entries_.data() + gone_, entries_.count() - gone_});
    entries_ = static_cast<Array<Entry>&&>(rest), gone_ = 0;
  }
  return true;
}
bool History::at(u64 step, Array<u8>& state, u64& found) {
  u32 a = gone_, b = entries_.count();
  while (a < b) { // the first one after `step`
    const u32 m = (a + b) / 2;
    if (entries_[m].step <= step) a = m + 1;
    else b = m;
  }
  if (a == gone_) return false;
  const u32 at = a - 1;
  u32 from = at;
  while (!entries_[from].full) from--;
  state.clear();
  if (entries_[at].size) std::memset(state.extend(entries_[at].size), 0, entries_[at].size);
  for (u32 i = from; i <= at; i++)
    if (!applyDifference({entries_[i].data, entries_[i].bytes}, state.span())) return false;
  found = entries_[at].step;
  return true;
}
void History::cut(u64 after) {
  while (count() && entries_.last().step > after) {
    used_ -= entries_.last().bytes;
    memory_.free(entries_.last().data, entries_.last().bytes);
    entries_.pop();
  }
  since_ = whole_; // what is remembered as the last state is gone: the next one is kept in full
}
void History::clear() {
  for (u32 i = gone_; i < entries_.count(); i++) memory_.free(entries_[i].data, entries_[i].bytes);
  entries_.clear(), last_.clear();
  used_ = 0, since_ = gone_ = 0;
}
}  // namespace eq::frame
