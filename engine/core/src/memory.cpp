#include "core/memory.h"
#include "core/lock.h"
#include "core/os.h"
#include <atomic>
#include <cstdio>

namespace eq {
namespace memory {
namespace {
constexpr usize kTags = usize(MemTag::Count);
struct Tally {
  std::atomic<usize> now{0}, most{0}, budget{0};
};
Tally tallies[kTags];
struct LockedHeap final : Allocator {
  Heap heap;
  Lock lock;
  void* alloc(usize bytes, usize align) override {
    LockScope hold(lock);
    return heap.alloc(bytes, align);
  }
  void free(void* p, usize bytes) override {
    LockScope hold(lock);
    heap.free(p, bytes);
  }
};
}  // namespace
Use used(MemTag t) {
  const Tally& a = tallies[usize(t)];
  return {a.now.load(std::memory_order_relaxed), a.most.load(std::memory_order_relaxed), a.budget.load(std::memory_order_relaxed)};
}
void setBudget(MemTag t, usize bytes) { tallies[usize(t)].budget.store(bytes, std::memory_order_relaxed); }
bool overBudget(MemTag t) {
  const Use u = used(t);
  return u.budget && u.now > u.budget;
}
const char* nameOf(MemTag t) {
  static const char* const names[kTags] = {"core", "world", "frame", "physics", "horse", "anim", "soft", "render", "stream", "audio", "tools"};
  return names[usize(t)];
}
void add(MemTag t, usize bytes) {
  Tally& a = tallies[usize(t)];
  const usize now = a.now.fetch_add(bytes, std::memory_order_relaxed) + bytes;
  usize most = a.most.load(std::memory_order_relaxed);
  while (now > most && !a.most.compare_exchange_weak(most, now, std::memory_order_relaxed)) {}
}
void take(MemTag t, usize bytes) { tallies[usize(t)].now.fetch_sub(bytes, std::memory_order_relaxed); }
Allocator& heap(MemTag t) {
  // Never taken down: something may still give memory back while the program ends.
  alignas(LockedHeap) static u8 room[kTags][sizeof(LockedHeap)];
  static const bool made = [] {
    for (usize i = 0; i < kTags; i++) (new (room[i]) LockedHeap)->heap.init(MemTag(i), EQ_WEB ? usize(256) << 10 : usize(1) << 20);
    return true;
  }();
  (void)made;
  return *std::launder(reinterpret_cast<LockedHeap*>(room[usize(t)]));
}
}  // namespace memory

// ---- Arena

void Arena::init(MemTag tag, usize room) {
  EQ_CHECK(!base_, "already made");
  room_ = alignUp(room, os::pageSize()), tag_ = tag, ours_ = true;
  base_ = static_cast<u8*>(os::reserve(room_));
  used_ = most_ = 0, committed_ = os::lazyMemory ? 0 : room_;
  if (committed_) memory::add(tag_, committed_);
}
void Arena::initOver(void* at, usize bytes) {
  EQ_CHECK(!base_, "already made");
  base_ = static_cast<u8*>(at), room_ = committed_ = bytes, used_ = most_ = 0, ours_ = false;
}
void Arena::shutdown() {
  if (ours_) {
    memory::take(tag_, committed_);
    os::release(base_, room_);
  }
  base_ = nullptr, used_ = committed_ = room_ = most_ = 0, ours_ = false;
}
void Arena::more(usize upTo) {
  // In growing steps, so that filling an arena asks the system only a few times.
  const usize step = clamp<usize>(committed_ / 2, 256 << 10, 16 << 20);
  const usize next = min(room_, alignUp(max(upTo, committed_ + step), os::pageSize()));
  os::commit(base_ + committed_, next - committed_);
  memory::add(tag_, next - committed_);
  committed_ = next;
}
void Arena::rewind(usize mark) {
  EQ_ASSERT(mark <= used_, "an arena only goes back");
#if EQ_ASSERTS
  if (used_ > mark) std::memset(base_ + mark, 0xdd, used_ - mark); // who still reads it sees it at once
#endif
  used_ = mark;
}
void Arena::trim() {
  if (!ours_ || !os::lazyMemory) return;
  const usize keep = alignUp(used_, os::pageSize());
  if (keep >= committed_) return;
  os::decommit(base_ + keep, committed_ - keep);
  memory::take(tag_, committed_ - keep);
  committed_ = keep;
}
void Arena::full(usize bytes) const {
  char text[160];
  std::snprintf(text, sizeof text, "an arena of '%s' is full: %llu of %llu bytes used, %llu more wanted", memory::nameOf(tag_),
                static_cast<unsigned long long>(used_), static_cast<unsigned long long>(room_), static_cast<unsigned long long>(bytes));
  fail(__FILE__, __LINE__, text);
}

// ---- Scratch

static std::atomic<usize> scratchRoom{EQ_WEB ? usize(4) << 20 : usize(64) << 20};
void setScratchRoom(usize bytes) { scratchRoom.store(bytes, std::memory_order_relaxed); }
static Arena& scratch() {
  thread_local Arena a;
  if (EQ_UNLIKELY(!a.base())) a.init(MemTag::Core, scratchRoom.load(std::memory_order_relaxed));
  return a;
}
ScratchScope::ScratchScope() : arena_(scratch()), mark_(arena_.mark()) {}

// ---- Heap
//
// Every block begins with a head of 16 bytes. `before` is the block that ends
// where this one begins, so that neighbours can be joined. A free block keeps
// its two links where the data was.

struct Heap::Block {
  Block* before;
  usize size;          // of the data. Lowest bit: free. Second: the last one of its piece
  Block *next, *prev;  // only in a free block
  static constexpr usize kFree = 1, kLast = 2, kBits = 3;
  usize bytes() const { return size & ~kBits; }
  bool isFree() const { return size & kFree; }
  bool isLast() const { return size & kLast; }
  u8* data() { return reinterpret_cast<u8*>(this) + 16; }
  Block* after() { return isLast() ? nullptr : reinterpret_cast<Block*>(data() + bytes()); }
  static Block* of(void* p) { return reinterpret_cast<Block*>(static_cast<u8*>(p) - 16); }
};
struct Heap::Piece {
  Piece *next, *before;
  usize bytes, unused;
  Block* first() { return reinterpret_cast<Block*>(reinterpret_cast<u8*>(this) + sizeof(Piece)); }
  static Piece* of(Block* first) { return reinterpret_cast<Piece*>(reinterpret_cast<u8*>(first) - sizeof(Piece)); }
};
static constexpr usize kHead = 16, kLeast = 32;

// Where a size belongs: `a` for the power of two, `b` for the 32 steps within it.
void Heap::place(usize size, u32& a, u32& b) {
  if (size < kSmall) {
    a = 0, b = u32(size / (kSmall / kFineCount));
    return;
  }
  const u32 top = highestBit(size);
  a = top - kFirst + 1, b = u32(size >> (top - kFine)) ^ kFineCount;
  EQ_CHECK(a < kCoarse, "a block larger than the heap can name");
}
void Heap::link(Block* b) {
  u32 i, j;
  place(b->bytes(), i, j);
  b->size |= Block::kFree;
  b->prev = nullptr, b->next = free_[i][j];
  if (b->next) b->next->prev = b;
  free_[i][j] = b;
  coarse_ |= 1u << i, fine_[i] |= 1u << j;
}
void Heap::unlink(Block* b) {
  u32 i, j;
  place(b->bytes(), i, j);
  if (b->next) b->next->prev = b->prev;
  if (b->prev) b->prev->next = b->next;
  else if (!(free_[i][j] = b->next)) {
    fine_[i] &= ~(1u << j);
    if (!fine_[i]) coarse_ &= ~(1u << i);
  }
  b->size &= ~Block::kFree;
}
Heap::Block* Heap::find(usize size) {
  // Rounded up to the next step, so that whatever lies there is large enough.
  const usize up = size + (size < kSmall ? kSmall / kFineCount - 1 : (usize(1) << (highestBit(size) - kFine)) - 1);
  u32 i, j;
  place(up, i, j);
  u32 row = fine_[i] & (~0u << j);
  if (!row) {
    const u32 rest = i + 1 < 32 ? coarse_ & (~0u << (i + 1)) : 0;
    if (!rest) return nullptr;
    i = lowestBit(rest), row = fine_[i];
  }
  return free_[i][lowestBit(row)];
}
void Heap::init(MemTag tag, usize piece) { tag_ = tag, piece_ = alignUp(max<usize>(piece, 4096), os::pageSize()); }
void Heap::grow(usize size) {
  // Room for the head of the piece, one block and what find() rounds up.
  const usize bytes = alignUp(max(piece_, size + size / 16 + 256), os::pageSize());
  u8* at = static_cast<u8*>(os::reserve(bytes));
  os::commit(at, bytes);
  memory::add(tag_, bytes);
  taken_ += bytes;
  Piece* p = reinterpret_cast<Piece*>(at);
  *p = {pieces_, nullptr, bytes, 0};
  if (pieces_) pieces_->before = p;
  pieces_ = p;
  Block* b = p->first();
  b->before = nullptr, b->size = (bytes - sizeof(Piece) - kHead) | Block::kLast;
  link(b);
}
// Nothing lies in this piece any more. One of the usual size stays, for whoever asks next. All others go back to the
// system: what a place needed while it was built would otherwise stay with this part of the engine for good, and no other
// part could have it.
void Heap::empty(Piece* p) {
  if (p->bytes == piece_ && (!spare_ || spare_ == p)) {
    spare_ = p;
    return;
  }
  unlink(p->first());
  (p->before ? p->before->next : pieces_) = p->next;
  if (p->next) p->next->before = p->before;
  const usize bytes = p->bytes;
  taken_ -= bytes;
  memory::take(tag_, bytes);
  os::release(p, bytes);
}
void Heap::shutdown() {
  while (pieces_) {
    Piece* p = pieces_;
    pieces_ = p->next;
    memory::take(tag_, p->bytes);
    const usize bytes = p->bytes;
    os::release(p, bytes);
  }
  spare_ = nullptr;
  used_ = taken_ = 0, coarse_ = 0;
  std::memset(fine_, 0, sizeof fine_), std::memset(free_, 0, sizeof free_);
}
void* Heap::alloc(usize bytes, usize align) {
  EQ_ASSERT(isPowerOfTwo(align), "not a power of two");
  EQ_CHECK(bytes < (usize(1) << (sizeof(usize) == 8 ? 38 : 30)), "a block of an impossible size");
  const usize size = max(alignUp(bytes, 16), kLeast);
  // For a wider step a block in front has to fit too, which goes back to the heap.
  const usize want = align <= 16 ? size : size + align + kHead + kLeast;
  Block* b = find(want);
  if (!b) grow(want), b = find(want);
  EQ_CHECK(b, "the heap did not grow");
  unlink(b);
  if (spare_ && spare_->first() == b) spare_ = nullptr;
  if (align > 16) {
    const usize data = reinterpret_cast<usize>(b->data());
    usize to = alignUp(data, align);
    if (to != data && to - data < kHead + kLeast) to = alignUp(data + kHead + kLeast, align);
    if (to != data) {
      Block* c = Block::of(reinterpret_cast<void*>(to));
      const usize front = to - data - kHead;
      c->before = b, c->size = (b->bytes() - front - kHead) | (b->size & Block::kLast);
      if (Block* n = c->after()) n->before = c;
      b->size = front;
      link(b);
      b = c;
    }
  }
  if (b->bytes() >= size + kHead + kLeast) { // the rest is a block of its own
    Block* c = reinterpret_cast<Block*>(b->data() + size);
    c->before = b, c->size = (b->bytes() - size - kHead) | (b->size & Block::kLast);
    b->size = size;
    if (Block* n = c->after()) n->before = c;
    link(c);
  }
  used_ += b->bytes() + kHead;
  return b->data();
}
void Heap::free(void* p, usize bytes) {
  if (!p) return;
  Block* b = Block::of(p);
  EQ_CHECK(!b->isFree() && b->bytes() >= bytes, "given back twice, or with the wrong size");
  used_ -= b->bytes() + kHead;
#if EQ_ASSERTS
  std::memset(p, 0xdd, b->bytes());
#endif
  if (Block* n = b->after(); n && n->isFree()) {
    unlink(n);
    b->size = (b->bytes() + kHead + n->bytes()) | (n->size & Block::kLast);
    if (Block* m = b->after()) m->before = b;
  }
  if (Block* q = b->before; q && q->isFree()) {
    unlink(q);
    q->size = (q->bytes() + kHead + b->bytes()) | (b->size & Block::kLast);
    if (Block* m = q->after()) m->before = q;
    b = q;
  }
  link(b);
  if (!b->before && b->isLast()) empty(Piece::of(b));
}
bool Heap::check() const {
  usize used = 0, freeBlocks = 0, linked = 0;
  for (Piece* p = pieces_; p; p = p->next) {
    Block *b = p->first(), *before = nullptr;
    usize sum = sizeof(Piece);
    for (; b; before = b, b = b->after()) {
      if (b->before != before) return false;
      if (before && before->isFree() && b->isFree()) return false; // should have been joined
      b->isFree() ? void(freeBlocks++) : void(used += b->bytes() + kHead);
      sum += b->bytes() + kHead;
    }
    if (sum != p->bytes) return false;
  }
  for (u32 i = 0; i < kCoarse; i++)
    for (u32 j = 0; j < kFineCount; j++) {
      if (!free_[i][j] != !(fine_[i] >> j & 1)) return false;
      for (Block* b = free_[i][j]; b; b = b->next) {
        u32 a, c;
        place(b->bytes(), a, c);
        if (a != i || c != j || !b->isFree()) return false;
        linked++;
      }
    }
  return used == used_ && linked == freeBlocks;
}
}  // namespace eq
