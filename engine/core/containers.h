// Lists and tables for code that runs in a step or a picture. They live on an
// Allocator that is named when they are made, and they keep an order that is
// the same for the same calls. What is in them may be moved as bytes.
#pragma once
#include "core/hash.h"
#include "core/memory.h"

namespace eq {
// Things that may be carried to another place by copying their bytes. That holds for nearly everything here.
template <class T> inline constexpr bool kMoves = std::is_trivially_copyable_v<T>;

// A list that grows. After it has grown, addresses into it are no longer good.
template <class T> class Array {
 public:
  Array() = default;
  explicit Array(Allocator& from, u32 room = 0) : from_(&from) { reserve(room); }
  Array(Array&& o) noexcept : from_(o.from_), data_(o.data_), count_(o.count_), room_(o.room_) { o.data_ = nullptr, o.count_ = o.room_ = 0; }
  Array& operator=(Array&& o) noexcept {
    if (this != &o) {
      release();
      from_ = o.from_, data_ = o.data_, count_ = o.count_, room_ = o.room_;
      o.data_ = nullptr, o.count_ = o.room_ = 0;
    }
    return *this;
  }
  Array(const Array&) = delete;
  Array& operator=(const Array&) = delete;
  ~Array() { release(); }
  void init(Allocator& from, u32 room = 0) {
    EQ_ASSERT(!data_, "already in use");
    from_ = &from;
    reserve(room);
  }
  void release() {
    clear();
    if (data_) from_->free(data_, sizeof(T) * room_);
    data_ = nullptr, room_ = 0;
  }

  u32 count() const { return count_; }
  u32 room() const { return room_; }
  bool empty() const { return !count_; }
  T* data() { return data_; }
  const T* data() const { return data_; }
  T* begin() { return data_; }
  T* end() { return data_ + count_; }
  const T* begin() const { return data_; }
  const T* end() const { return data_ + count_; }
  EQ_INLINE T& operator[](usize i) {
    EQ_ASSERT(i < count_, "outside of the list");
    return data_[i];
  }
  EQ_INLINE const T& operator[](usize i) const {
    EQ_ASSERT(i < count_, "outside of the list");
    return data_[i];
  }
  T& last() { return (*this)[count_ - 1]; }
  Span<T> span() { return {data_, count_}; }
  Span<const T> span() const { return {data_, count_}; }

  void reserve(u32 room) {
    if (room <= room_) return;
    EQ_ASSERT(from_, "a list without an allocator");
    T* to = static_cast<T*>(from_->alloc(sizeof(T) * usize(room), max<usize>(16, alignof(T))));
    if constexpr (kMoves<T>) {
      if (count_) std::memcpy(static_cast<void*>(to), data_, sizeof(T) * usize(count_));
    } else
      for (u32 i = 0; i < count_; i++) new (to + i) T(static_cast<T&&>(data_[i])), data_[i].~T();
    if (data_) from_->free(data_, sizeof(T) * usize(room_));
    data_ = to, room_ = room;
  }
  T& push(const T& x) { return emplace(x); }
  T& push(T&& x) { return emplace(static_cast<T&&>(x)); }
  template <class... A> T& emplace(A&&... a) {
    if (EQ_UNLIKELY(count_ == room_)) {
      T held{static_cast<A&&>(a)...}; // what is added may lie in this list
      reserve(room_ ? room_ + room_ / 2 + 1 : 8);
      return *new (data_ + count_++) T(static_cast<T&&>(held));
    }
    return *new (data_ + count_++) T{static_cast<A&&>(a)...};
  }
  // Room for n more, not yet set to anything. For lists of plain data.
  T* extend(u32 n) {
    static_assert(kMoves<T>);
    if (count_ + n > room_) reserve(max(count_ + n, room_ + room_ / 2));
    T* at = data_ + count_;
    count_ += n;
    return at;
  }
  void append(Span<const T> more) {
    const u32 n = u32(more.count);
    EQ_ASSERT(!n || more.data + n <= data_ || more.data >= data_ + room_, "from the same list");
    if (n) std::memcpy(static_cast<void*>(extend(n)), more.data, sizeof(T) * n);
  }
  void resize(u32 n) {
    if (n > room_) reserve(n);
    for (u32 i = count_; i < n; i++) new (data_ + i) T();
    for (u32 i = n; i < count_; i++) data_[i].~T();
    count_ = n;
  }
  void pop() {
    EQ_ASSERT(count_, "the list is empty");
    data_[--count_].~T();
  }
  // The last one takes the place. Quick, and the order changes.
  void removeSwap(u32 i) {
    EQ_ASSERT(i < count_, "outside of the list");
    if (i != count_ - 1) data_[i] = static_cast<T&&>(data_[count_ - 1]);
    pop();
  }
  void removeOrdered(u32 i) {
    EQ_ASSERT(i < count_, "outside of the list");
    for (u32 k = i; k + 1 < count_; k++) data_[k] = static_cast<T&&>(data_[k + 1]);
    pop();
  }
  void clear() {
    if constexpr (!std::is_trivially_destructible_v<T>)
      for (u32 i = 0; i < count_; i++) data_[i].~T();
    count_ = 0;
  }

 private:
  Allocator* from_ = nullptr;
  T* data_ = nullptr;
  u32 count_ = 0, room_ = 0;
};

// A list with a fixed room, plain data, fit for a snapshot.
template <Plain T, u32 N> struct FixedArray {
  T items[N];
  u32 count = 0;
  bool full() const { return count == N; }
  bool push(const T& x) { // false when it is full
    if (count == N) return false;
    items[count++] = x;
    return true;
  }
  void removeSwap(u32 i) { items[i] = items[--count]; }
  void clear() { count = 0; }
  T& operator[](u32 i) {
    EQ_ASSERT(i < count, "outside of the list");
    return items[i];
  }
  const T& operator[](u32 i) const {
    EQ_ASSERT(i < count, "outside of the list");
    return items[i];
  }
  T* begin() { return items; }
  T* end() { return items + count; }
  const T* begin() const { return items; }
  const T* end() const { return items + count; }
  Span<T> span() { return {items, count}; }
};

// The newest N, oldest first. Plain data.
template <Plain T, u32 N> struct RingBuffer {
  static_assert(isPowerOfTwo(N));
  T items[N];
  u32 head = 0, tail = 0; // both only grow
  u32 count() const { return head - tail; }
  bool full() const { return count() == N; }
  void push(const T& x) { // the oldest makes room
    if (full()) tail++;
    items[head++ & (N - 1)] = x;
  }
  bool pop(T& out) {
    if (head == tail) return false;
    out = items[tail++ & (N - 1)];
    return true;
  }
  T& operator[](u32 i) { // 0 is the oldest
    EQ_ASSERT(i < count(), "outside of the ring");
    return items[(tail + i) & (N - 1)];
  }
};

template <class K> struct Hasher {
  static u64 of(const K& k) {
    if constexpr (std::is_integral_v<K> || std::is_enum_v<K>) return mixBits(u64(k) + kHashStart);
    else {
      static_assert(std::has_unique_object_representations_v<K>, "a key with holes needs its own Hasher");
      return hashOf(k);
    }
  }
};

// A table. Walking through it goes in the order in which the keys came, as long
// as nothing is removed; removing puts the last one in the empty place.
template <class K, class V> class HashMap {
 public:
  struct Entry {
    K key;
    V value;
  };
  HashMap() = default;
  explicit HashMap(Allocator& from, u32 room = 0) { init(from, room); }
  HashMap(HashMap&&) = default;
  HashMap& operator=(HashMap&&) = default;
  void init(Allocator& from, u32 room = 0) {
    entries_.init(from, room), slots_.init(from);
    if (room) rehash(slotsFor(room));
  }
  void release() { entries_.release(), slots_.release(); }
  u32 count() const { return entries_.count(); }
  V* find(const K& key) {
    const u32 s = slot(key);
    return s == kNone ? nullptr : &entries_[slots_[s].entry].value;
  }
  const V* find(const K& key) const { return const_cast<HashMap*>(this)->find(key); }
  bool has(const K& key) const { return find(key) != nullptr; }
  // The value of the key, made with what V starts with if it is new.
  V& at(const K& key) {
    if (V* v = find(key)) return *v;
    if ((entries_.count() + 1) * 4 > slots_.count() * 3) rehash(slotsFor(entries_.count() + 1));
    place({mark(key), entries_.count()});
    return entries_.emplace(Entry{key, V{}}).value;
  }
  void set(const K& key, V value) { at(key) = static_cast<V&&>(value); }
  bool remove(const K& key) {
    u32 s = slot(key);
    if (s == kNone) return false;
    const u32 gone = slots_[s].entry, last = entries_.count() - 1;
    if (gone != last) slots_[slot(entries_[last].key)].entry = gone;
    entries_.removeSwap(gone);
    // Those behind it move up, so that no holes are left.
    const u32 wrap = slots_.count() - 1;
    for (u32 n = (s + 1) & wrap; slots_[n].entry != kNone && ((n - slots_[n].mark) & wrap) != 0; s = n, n = (n + 1) & wrap) slots_[s] = slots_[n];
    slots_[s] = {0, kNone};
    return true;
  }
  void clear() {
    entries_.clear();
    for (Slot& s : slots_) s = {0, kNone};
  }
  Entry* begin() { return entries_.begin(); }
  Entry* end() { return entries_.end(); }
  const Entry* begin() const { return entries_.begin(); }
  const Entry* end() const { return entries_.end(); }

 private:
  static constexpr u32 kNone = ~u32(0);
  struct Slot {
    u32 mark = 0, entry = kNone;
  };
  static u32 mark(const K& k) { return u32(Hasher<K>::of(k)); }
  static u32 slotsFor(u32 n) { return max<u32>(8, nextPowerOfTwo(n + n / 2)); }
  u32 slot(const K& key) const {
    if (!slots_.count()) return kNone;
    const u32 m = mark(key), wrap = slots_.count() - 1;
    for (u32 i = m & wrap, far = 0;; i = (i + 1) & wrap, far++) {
      const Slot& s = slots_[i];
      if (s.entry == kNone || ((i - s.mark) & wrap) < far) return kNone;
      if (s.mark == m && entries_[s.entry].key == key) return i;
    }
  }
  // Robin Hood: whoever is further from home keeps the place.
  void place(Slot s) {
    const u32 wrap = slots_.count() - 1;
    for (u32 i = s.mark & wrap, far = 0;; i = (i + 1) & wrap, far++) {
      Slot& here = slots_[i];
      if (here.entry == kNone) {
        here = s;
        return;
      }
      const u32 his = (i - here.mark) & wrap;
      if (his < far) {
        const Slot t = here;
        here = s, s = t, far = his;
      }
    }
  }
  void rehash(u32 slots) {
    slots_.clear();
    slots_.resize(slots);
    for (u32 i = 0; i < entries_.count(); i++) place({mark(entries_[i].key), i});
  }
  Array<Entry> entries_;
  Array<Slot> slots_;
};

// Yes or no for many things.
class BitSet {
 public:
  BitSet() = default;
  explicit BitSet(Allocator& from, u32 bits = 0) { init(from, bits); }
  void init(Allocator& from, u32 bits = 0) {
    words_.init(from);
    resize(bits);
  }
  void resize(u32 bits) {
    words_.resize((bits + 63) / 64);
    if (bits < bits_ && bits & 63) words_[bits / 64] &= (u64(1) << (bits & 63)) - 1;
    bits_ = bits;
  }
  u32 size() const { return bits_; }
  bool operator[](u32 i) const {
    EQ_ASSERT(i < bits_, "outside of the set");
    return words_[i >> 6] >> (i & 63) & 1;
  }
  void set(u32 i, bool on = true) {
    EQ_ASSERT(i < bits_, "outside of the set");
    const u64 b = u64(1) << (i & 63);
    on ? words_[i >> 6] |= b : words_[i >> 6] &= ~b;
  }
  void clear() {
    for (u64& w : words_) w = 0;
  }
  u32 count() const {
    u32 n = 0;
    for (u64 w : words_) n += countBits(w);
    return n;
  }
  template <class F> void each(F&& f) const { // the set ones, lowest first
    for (u32 i = 0; i < words_.count(); i++)
      for (u64 w = words_[i]; w; w &= w - 1) f(i * 64 + lowestBit(w));
  }
  Span<u64> words() { return words_.span(); }

 private:
  Array<u64> words_;
  u32 bits_ = 0;
};

// Sorts 32-bit keys with a value each, equal keys keep their order. `spare` has room for as many.
struct Keyed {
  u32 key, value;
};
void radixSort(Span<Keyed> items, Span<Keyed> spare);
struct Keyed64 {
  u64 key;
  u32 value, more;
};
void radixSort(Span<Keyed64> items, Span<Keyed64> spare);
// Bits of a number of f32 that sort like the number.
EQ_INLINE u32 sortBits(f32 x) {
  const u32 b = bitCast<u32>(x);
  return b & 0x80000000u ? ~b : b | 0x80000000u;
}
// Any order, always the same steps for the same list. Equal ones may change places: give `before` a last word.
template <class T, class Before> void sort(Span<T> s, Before&& before);
}  // namespace eq
#include "core/sort.inl"
