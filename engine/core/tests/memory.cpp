#include "core/containers.h"
#include "core/memory.h"
#include "core/name.h"
#include "core/os.h"
#include "core/random.h"
#include "core/test.h"
namespace eq {
EQ_TEST(arena_hands_out_and_takes_back) {
  const usize others = memory::used(MemTag::Tools).now;
  Arena a(MemTag::Tools, 1 << 20);
  u8* p = static_cast<u8*>(a.alloc(10));
  u8* q = static_cast<u8*>(a.alloc(100, 64));
  EXPECT(usize(q) % 64 == 0 && q >= p + 10);
  const usize m = a.mark();
  Span<u32> list = a.make<u32>(1000);
  bool zero = true;
  for (u32 x : list) zero &= x == 0;
  EXPECT(zero && a.owns(list.data));
  a.rewind(m);
  EXPECT(a.make<u32>(1000).data == list.data && a.most() >= a.used());
  std::memset(a.make<u8>(700000).data, 7, 700000);
  EXPECT(memory::used(MemTag::Tools).now - others >= 700000);
  a.reset(), a.trim();
  if (os::lazyMemory) EXPECT(memory::used(MemTag::Tools).now - others < 700000);
  EXPECT(a.make<u32>(4)[3] == 0);
}
EQ_TEST(scratch_nests) {
  ScratchScope outer;
  Span<u32> a = outer.make<u32>(8);
  a[7] = 5;
  u32* place;
  {
    ScratchScope inner;
    place = inner.make<u32>(100).data;
    place[0] = 9;
  }
  ScratchScope again;
  EXPECT(again.make<u32>(100).data == place && a[7] == 5);
}
EQ_TEST(heap_survives_a_hard_life) {
  const usize before = memory::used(MemTag::Tools).now;
  {
    Heap h(MemTag::Tools, 1 << 18);
    struct Held {
      u8* p;
      usize n;
      u8 mark;
    };
    Array<Held> held(memory::heap(MemTag::Core));
    Random r(11);
    for (int i = 0; i < 40000; i++) {
      if (held.count() < 300 && r.chance(.6f)) {
        const usize n = r.chance(.02f) ? r.below(300000) : r.below(2000);
        const usize align = usize(16) << r.below(5);
        u8* p = static_cast<u8*>(h.alloc(n, align));
        if (usize(p) % align) EXPECT_NEVER("not where it was asked for");
        std::memset(p, i & 255, n);
        held.push({p, n, u8(i)});
      } else if (held.count()) {
        const u32 k = r.below(held.count());
        const Held x = held[k];
        for (usize j = 0; j < x.n; j += 37) if (x.p[j] != x.mark) EXPECT_NEVER("somebody else wrote here");
        h.free(x.p, x.n);
        held.removeSwap(k);
      }
      if (i % 1000 == 0) EXPECT(h.check());
    }
    for (Held& x : held) h.free(x.p, x.n);
    EXPECT(h.check() && h.used() == 0);
    // Everything has grown together again: the largest piece can be had without asking the system.
    const usize taken = h.taken();
    h.free(h.alloc(200000), 200000);
    EXPECT(h.taken() == taken);
    // No more than one empty piece stays, however much there was.
    EXPECT(taken == usize(1) << 18);
    void* big = h.alloc(5 << 20);
    EXPECT(h.taken() > (5u << 20) && memory::used(MemTag::Tools).now == before + h.taken() && h.check());
    void* small = h.alloc(100);
    h.free(big, 5 << 20);
    EXPECT(h.taken() == taken && h.check());
    h.free(small, 100);
    EXPECT(h.taken() == taken && h.check() && h.used() == 0);
  }
  EXPECT(memory::used(MemTag::Tools).now == before);
}
EQ_TEST(pool_keeps_strangers_out) {
  struct Thing {
    int x = 0;
    int* gone = nullptr;
    ~Thing() { if (gone) ++*gone; }
  };
  int gone = 0;
  {
    Pool<Thing> p(memory::heap(MemTag::Tools), 4);
    const auto a = p.add(1, &gone), b = p.add(2, &gone);
    EXPECT(p[a].x == 1 && p[b].x == 2 && p.count() == 2 && !p.get({}));
    EXPECT(p.remove(a) && !p.remove(a) && !p.get(a) && gone == 1);
    const auto c = p.add(3, &gone);
    EXPECT(c.index == a.index && !(c == a) && !p.get(a) && p[c].x == 3);
    int sum = 0;
    p.each([&](Handle<Thing>, Thing& t) { sum = sum * 10 + t.x; });
    EXPECT(sum == 32); // by the slot
  }
  EXPECT(gone == 3);
}

struct Whole { // owns something, so it may not be copied as bytes
  u32* p;
  Allocator* a;
  explicit Whole(u32 x = 0) : p(static_cast<u32*>(memory::heap(MemTag::Tools).alloc(4))), a(&memory::heap(MemTag::Tools)) { *p = x; }
  Whole(Whole&& o) noexcept : p(o.p), a(o.a) { o.p = nullptr; }
  Whole& operator=(Whole&& o) noexcept { return std::swap(p, o.p), *this; }
  ~Whole() { if (p) a->free(p, 4); }
};
EQ_TEST(lists) {
  Allocator& h = memory::heap(MemTag::Tools);
  Array<u32> a(h);
  for (u32 i = 0; i < 1000; i++) a.push(i);
  a.push(a[3]); // from inside itself, maybe while it grows
  EXPECT(a.count() == 1001 && a[999] == 999 && a.last() == 3);
  a.removeSwap(0);
  EXPECT(a[0] == 3 && a.count() == 1000);
  a.removeOrdered(0);
  EXPECT(a[0] == 1 && a[1] == 2 && a.count() == 999);
  Array<Whole> w(h);
  for (u32 i = 0; i < 100; i++) w.push(Whole(i));
  w.removeOrdered(10), w.removeSwap(0), w.resize(50);
  EXPECT(*w[9].p == 9 && *w[10].p == 11 && w.count() == 50);
  Array<Whole> v = static_cast<Array<Whole>&&>(w);
  EXPECT(v.count() == 50 && w.count() == 0);
  RingBuffer<u32, 4> r;
  for (u32 i = 0; i < 6; i++) r.push(i);
  u32 x;
  EXPECT(r.count() == 4 && r[0] == 2 && r.pop(x) && x == 2 && r.count() == 3);
  FixedArray<u32, 2> f;
  EXPECT(f.push(1) && f.push(2) && !f.push(3) && f.count == 2);
  BitSet s(h, 200);
  s.set(3), s.set(64), s.set(199), s.set(64, false);
  u32 sum = 0;
  s.each([&](u32 i) { sum += i; });
  EXPECT(sum == 202 && s.count() == 2 && s[3] && !s[64]);
}
EQ_TEST(table_agrees_with_a_plain_list) {
  Allocator& h = memory::heap(MemTag::Tools);
  HashMap<u32, u32> m(h);
  Array<u32> truth(h);
  truth.resize(500); // 0 is absent
  Random r(4);
  u32 count = 0;
  for (int i = 0; i < 50000; i++) {
    const u32 k = r.below(500);
    if (r.chance(.5f)) {
      if (!truth[k]) count++;
      m.set(k, truth[k] = 1 + r.below(1000));
    } else {
      if (m.remove(k) != (truth[k] != 0)) EXPECT_NEVER("removed what was not there");
      if (truth[k]) count--, truth[k] = 0;
    }
    const u32 q = r.below(500);
    const u32* v = m.find(q);
    if ((v ? *v : 0) != truth[q]) EXPECT_NEVER("another value");
  }
  EXPECT(m.count() == count);
  m.clear();
  EXPECT(!m.find(3) && m.count() == 0);
  for (u32 i = 0; i < 100; i++) m.set(i * 7919, i);
  u32 at = 0;
  bool order = true;
  for (auto& e : m) order &= e.value == at++;
  EXPECT(order && at == 100);
}
EQ_TEST(sorting) {
  ScratchScope s;
  Random r(12);
  for (u32 n : {0u, 1u, 2u, 30u, 48u, 1000u, 20000u}) {
    Span<Keyed> a = s.make<Keyed>(n), spare = s.make<Keyed>(n);
    Span<f32> f = s.make<f32>(n);
    for (u32 i = 0; i < n; i++) a[i] = {n > 100 ? r.below(n / 4) : r.next(), i}, f[i] = r.between(-1, 1);
    radixSort(a, spare);
    bool ok = true;
    for (u32 i = 1; i < n; i++) ok &= a[i - 1].key < a[i].key || (a[i - 1].key == a[i].key && a[i - 1].value < a[i].value);
    sort(f, [](f32 x, f32 y) { return x < y; });
    for (u32 i = 1; i < n; i++) ok &= f[i - 1] <= f[i] && sortBits(f[i - 1]) <= sortBits(f[i]);
    // Lists that hurt a careless quicksort.
    for (u32 i = 0; i < n; i++) f[i] = f32(i % 3);
    sort(f, [](f32 x, f32 y) { return x < y; });
    for (u32 i = 1; i < n; i++) ok &= f[i - 1] <= f[i];
    EXPECT(ok);
  }
}
EQ_TEST(names) {
  constexpr Name a = "saddle";
  static_assert(a == "saddle"_name && !(a == "girth"_name));
  EXPECT(internName("saddle") == a && !std::strcmp(nameText(a), "saddle") && !std::strcmp(nameText("nobody said this"_name), "?"));
}
EQ_TEST(hash_and_chance_have_the_same_bits) {
  u8 b[100];
  for (u32 i = 0; i < 100; i++) b[i] = u8(i * 7);
  u64 h = 0;
  for (u32 n = 0; n <= 100; n++) h = combine(h, hash64(b, n));
  for (u32 i = 0; i < 100; i++) {
    const u64 a = hash64(b, 100);
    b[i] ^= 1;
    EXPECT(hash64(b, 100) != a);
    b[i] ^= 1;
  }
  Random r(77), other = r.fork("wind"_name.id);
  f64 mean = 0, spread = 0;
  for (u32 i = 0; i < 100000; i++) {
    const f64 n = r.normal();
    mean += n, spread += n * n;
    h = combine(h, other.below(1000));
  }
  EXPECT_NEAR(mean / 1e5, 0, .015), EXPECT_NEAR(spread / 1e5, 1, .02);
  SAME_BITS("hash", h);
  SAME_BITS("normal", bitCast<u64>(mean));
}
}  // namespace eq
