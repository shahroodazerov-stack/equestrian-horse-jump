// The things of the game and what is known about them. An entity is a handle, a
// component is plain data, and entities with the same kinds of components lie
// together, each component in a row of its own. Going through all fences or all
// leaves then reads memory from front to back and nothing else.
//
//   EQ_COMPONENT(Sway, "nature.sway");
//   Entity e = world.create(Local{...}, Sway{.stiffness = 3});
//   world.each<Local, const Sway>([&](Local& l, const Sway& s) { ... });
//
// A const component is only read. The others count as changed, and whoever asks
// with changedSince() skips the blocks where nothing was.
//
// While someone goes through the world, nobody is made or removed: write that
// into Commands and play them afterwards. In a parallel loop only what the loop
// hands out may be written, others may be read with read() if no one writes them.
#pragma once
#include "core/archive.h"
#include "core/jobs.h"
#include "core/name.h"
#include <tuple>

namespace eq::world {
struct EntityTag;
using Entity = Handle<EntityTag>;

// What the world knows of a kind of component. The name is what counts in a
// snapshot, so it may not change once there are saves.
template <class T> struct ComponentName;
#define EQ_COMPONENT(T, text)                                                                   \
  template <> struct eq::world::ComponentName<T> {                                              \
    static_assert(eq::Plain<T>, "a component is plain data");                                   \
    static constexpr const char* name = text;                                                   \
  }

namespace detail {
constexpr u32 kKinds = 128, kBlockBytes = 16 << 10, kNone = ~u32(0);
struct Kind {
  const void* key; // one address for each type
  const char* name;
  u64 id;
  u32 bytes, align;
};
struct Set { // of kinds
  u64 w[kKinds / 64] = {};
  void add(u32 k) { w[k / 64] |= u64(1) << (k % 64); }
  void remove(u32 k) { w[k / 64] &= ~(u64(1) << (k % 64)); }
  bool has(u32 k) const { return w[k / 64] >> (k % 64) & 1; }
  bool holds(const Set& s) const { return (w[0] & s.w[0]) == s.w[0] && (w[1] & s.w[1]) == s.w[1]; }
  bool meets(const Set& s) const { return (w[0] & s.w[0]) | (w[1] & s.w[1]); }
  friend bool operator==(const Set&, const Set&) = default;
};
struct Block {
  u8* memory; // the entities, then one row for each component
  u32 count;
};
struct Table { // all entities with the same kinds of components
  Set set;
  u32 kinds = 0, room = 0, count = 0; // room of one block
  u8 kind[kKinds];
  u8 place[kKinds];    // of a kind in this table, or 255
  u32 offset[kKinds];  // of its row in a block, by place
  Array<Block> blocks;
  Array<u32> versions; // blocks * kinds: when it was last written
};
template <class T> inline const char keyOf = 0;
template <class T> using Bare = std::remove_const_t<T>;
}  // namespace detail

// What a loop asks for. Fill `without` with has not<T>().
struct Filter {
  detail::Set without;
  u32 since = 0; // only blocks in which one of `watched` was written after this version
  detail::Set watched;
};

class World {
 public:
  explicit World(MemTag tag = MemTag::World);
  ~World();
  World(const World&) = delete;
  World& operator=(const World&) = delete;

  template <class... T> Entity create(const T&... values) {
    detail::Set s;
    (s.add(kind<T>()), ...);
    const Entity e = createIn(tableOf(s));
    (void(std::memcpy(find(e, kind<T>()), &values, sizeof(T))), ...);
    return e;
  }
  bool destroy(Entity e);
  bool alive(Entity e) const { return e.index < records_.count() && records_[e.index].generation == e.generation && (e.generation & 1); }
  u32 count() const { return alive_; }
  void clear();

  template <class T> bool has(Entity e) const {
    const u32 k = known<T>();
    return alive(e) && k != detail::kNone && tables_[records_[e.index].table]->set.has(k);
  }
  // Nothing if he is gone or has none. The address is good until somebody is made, removed or changed in kind.
  template <class T> const T* read(Entity e) const {
    const u32 k = known<T>();
    return k == detail::kNone || !alive(e) ? nullptr : static_cast<const T*>(find(e, k));
  }
  template <class T> T* write(Entity e) {
    const u32 k = known<T>();
    if (k == detail::kNone || !alive(e)) return nullptr;
    T* p = static_cast<T*>(find(e, k));
    if (p) touch(e, k);
    return p;
  }
  template <class T> const T& get(Entity e) const {
    const T* p = read<T>(e);
    EQ_CHECK(p, "the entity is gone or has no such component");
    return *p;
  }
  // Adds it or writes over it.
  template <class T> T& set(Entity e, const T& value) {
    EQ_CHECK(alive(e), "the entity is gone");
    const u32 k = kind<T>();
    if (!find(e, k)) {
      detail::Set s = tables_[records_[e.index].table]->set;
      s.add(k);
      move(e, tableOf(s));
    }
    T* p = static_cast<T*>(find(e, k));
    *p = value;
    touch(e, k);
    return *p;
  }
  template <class T> bool remove(Entity e) {
    const u32 k = known<T>();
    if (k == detail::kNone || !alive(e) || !find(e, k)) return false;
    detail::Set s = tables_[records_[e.index].table]->set;
    s.remove(k);
    move(e, tableOf(s));
    return true;
  }

  template <class... T> Filter without() {
    Filter f;
    (f.without.add(kind<T>()), ...);
    return f;
  }
  template <class... T> Filter changedSince(u32 version) {
    Filter f;
    f.since = version;
    (f.watched.add(kind<T>()), ...);
    return f;
  }
  // Goes up by one with every loop that writes. Keep it and ask changedSince() with it next time.
  u32 version() const { return version_; }

  // f(A&, B&) or f(Entity, A&, B&). In the order of the blocks.
  template <class... T, class F> void each(F&& f, const Filter& filter = {}) {
    blocks<T...>(filter, [&](u32 n, const Entity* e, T*... rows) {
      for (u32 i = 0; i < n; i++) call(f, e[i], rows[i]...);
    });
  }
  // f(count, entities, A* row, B* row): a block at a time, for work with four at once.
  template <class... T, class F> void blocks(const Filter& filter, F&& f) {
    const Going g(*this);
    const u32 k[] = {kind<detail::Bare<T>>()...};
    const bool w[] = {!std::is_const_v<T>...};
    version_ += (!std::is_const_v<T> || ...);
    match({k, sizeof...(T)}, {w, sizeof...(T)}, filter, [&](detail::Table& t, u32 b) { inBlock<T...>(t, b, k, f, std::index_sequence_for<T...>{}); });
  }
  // The same, blocks side by side on all cores. Each block to itself, so the result does not depend on the cores.
  template <class... T, class F> void eachParallel(F&& f, const Filter& filter = {}) {
    blocksParallel<T...>(filter, [&](u32 n, const Entity* e, T*... rows) {
      for (u32 i = 0; i < n; i++) call(f, e[i], rows[i]...);
    });
  }
  template <class... T, class F> void blocksParallel(const Filter& filter, F&& f) {
    const Going g(*this);
    const u32 k[] = {kind<detail::Bare<T>>()...};
    const bool w[] = {!std::is_const_v<T>...};
    version_ += (!std::is_const_v<T> || ...);
    struct Item {
      detail::Table* t;
      u32 b;
    };
    ScratchScope s;
    Span<Item> items = s.make<Item>(blockCount_);
    u32 n = 0;
    match({k, sizeof...(T)}, {w, sizeof...(T)}, filter, [&](detail::Table& t, u32 b) { items[n++] = {&t, b}; });
    jobs::parallelFor(n, 1, [&](u32 a, u32 z, u32) {
      for (u32 i = a; i < z; i++) inBlock<T...>(*items[i].t, items[i].b, k, f, std::index_sequence_for<T...>{});
    });
  }
  template <class... T> u32 countOf(const Filter& filter = {}) {
    u32 n = 0;
    blocks<const T...>(filter, [&](u32 c, const Entity*, const T*...) { n += c; });
    return n;
  }

  // Everything as bytes, and back. A world that is read has the same handles and
  // the same order. False if the bytes are not whole or hold a kind that is not
  // known here: then the world is empty. know<T>() says a kind without using it.
  template <class... T> void know() { (void(kind<T>()), ...); }
  void save(Array<u8>& out) const;
  bool load(Span<const u8> in);
  u64 hash() const;
  usize bytes() const { return usize(blockCount_) * detail::kBlockBytes; }

 private:
  friend class Commands;
  struct Record {
    u32 generation = 0, table = detail::kNone, row = 0; // row: over all blocks. Without a table: the next free one
  };
  struct Going { // somebody goes through the world
    explicit Going(World& w) : world(w) { world.going_++; }
    ~Going() { world.going_--; }
    Going(const Going&) = delete;
    Going& operator=(const Going&) = delete;
    World& world;
  };
  template <class T> u32 kind() {
    const u32 k = known<T>();
    return EQ_LIKELY(k != detail::kNone) ? k : learn(&detail::keyOf<T>, ComponentName<T>::name, sizeof(T), alignof(T));
  }
  template <class T> u32 known() const {
    const void* key = &detail::keyOf<T>;
    for (u32 i = 0; i < kinds_.count(); i++)
      if (kinds_[i].key == key) return i;
    return detail::kNone;
  }
  u32 learn(const void* key, const char* name, u32 bytes, u32 align);
  u32 tableOf(const detail::Set& s);
  Entity createIn(u32 table);
  u32 addRow(u32 table, Entity e);
  void removeRow(u32 table, u32 row);
  void move(Entity e, u32 to);
  void* find(Entity e, u32 kind) const {
    const Record& r = records_[e.index];
    const detail::Table& t = *tables_[r.table];
    const u32 p = t.place[kind];
    return p == 255 ? nullptr : t.blocks[r.row / t.room].memory + t.offset[p] + usize(r.row % t.room) * kinds_[kind].bytes;
  }
  void touch(Entity e, u32 kind) {
    const Record& r = records_[e.index];
    detail::Table& t = *tables_[r.table];
    t.versions[r.row / t.room * t.kinds + t.place[kind]] = ++version_;
  }
  template <class F> void match(Span<const u32> k, Span<const bool> w, const Filter& filter, F&& f) {
    detail::Set s;
    for (u32 i : k) s.add(i);
    for (u32 i = 0; i < tables_.count(); i++) {
      detail::Table& t = *tables_[i];
      if (!t.count || !t.set.holds(s) || t.set.meets(filter.without)) continue;
      for (u32 b = 0; b < t.blocks.count(); b++) {
        u32* v = &t.versions[b * t.kinds];
        if (filter.since) {
          bool news = false;
          for (u32 p = 0; p < t.kinds; p++) news |= filter.watched.has(t.kind[p]) && v[p] > filter.since;
          if (!news) continue;
        }
        for (u32 q = 0; q < k.count; q++)
          if (w[q]) v[t.place[k[q]]] = version_;
        f(t, b);
      }
    }
  }
  template <class... T, class F, usize... I> void inBlock(detail::Table& t, u32 b, const u32* k, F& f, std::index_sequence<I...>) {
    u8* m = t.blocks[b].memory;
    f(t.blocks[b].count, reinterpret_cast<const Entity*>(m), reinterpret_cast<T*>(m + t.offset[t.place[k[I]]])...);
  }
  template <class F, class... T> static EQ_INLINE void call(F& f, Entity e, T&... c) {
    if constexpr (std::is_invocable_v<F&, Entity, T&...>) f(e, c...);
    else f(c...);
  }

  Allocator& memory_;
  Array<detail::Kind> kinds_;
  Array<detail::Table*> tables_;
  HashMap<detail::Set, u32> byKinds_;
  Array<Record> records_;
  Array<u8*> spare_; // blocks that are empty again
  u32 free_ = detail::kNone, alive_ = 0, blockCount_ = 0, version_ = 1;
  std::atomic<u32> going_{0};
};

// What is to be made, changed and removed after a loop. One for each chunk of a
// parallel loop, played in the order of the chunks, gives the same world on any
// number of cores.
class Commands {
 public:
  explicit Commands(Allocator& a) : bytes_(a) {}
  template <class... T> void create(const T&... v) {
    note([](World& w, const u8* p) { std::apply([&](const T&... c) { w.create(c...); }, take<T...>(p)); }, v...);
  }
  void destroy(Entity e) {
    note([](World& w, const u8* p) { w.destroy(std::get<0>(take<Entity>(p))); }, e);
  }
  // An entity that is gone by then is left alone.
  template <class T> void set(Entity e, const T& v) {
    note([](World& w, const u8* p) {
      const auto c = take<Entity, T>(p);
      if (w.alive(std::get<0>(c))) w.set(std::get<0>(c), std::get<1>(c));
    }, e, v);
  }
  template <class T> void remove(Entity e) {
    note([](World& w, const u8* p) { w.remove<T>(std::get<0>(take<Entity>(p))); }, e);
  }
  bool empty() const { return bytes_.empty(); }
  void play(World& w) { // and forgets them
    for (u32 at = 0; at < bytes_.count();) {
      Head h;
      std::memcpy(&h, bytes_.data() + at, sizeof h);
      h.fn(w, bytes_.data() + at + sizeof h);
      at += h.bytes;
    }
    bytes_.clear();
  }

 private:
  struct Head {
    void (*fn)(World&, const u8*);
    u32 bytes;
  };
  template <class... T> void note(void (*fn)(World&, const u8*), const T&... v) {
    const Head h{fn, u32(sizeof(Head) + (sizeof(T) + ... + 0))};
    u8* p = bytes_.extend(h.bytes);
    std::memcpy(p, &h, sizeof h), p += sizeof h;
    (void((std::memcpy(p, &v, sizeof(T)), p += sizeof(T))), ...);
  }
  template <class T> static T one(const u8*& p) {
    T v;
    std::memcpy(static_cast<void*>(&v), p, sizeof(T));
    p += sizeof(T);
    return v;
  }
  template <class... T> static std::tuple<T...> take(const u8* p) { return std::tuple<T...>{one<T>(p)...}; } // braces: from left to right
  Array<u8> bytes_;
};
}  // namespace eq::world
