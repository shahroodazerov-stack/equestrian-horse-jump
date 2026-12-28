#include "world/world.h"

namespace eq::world {
using namespace detail;

World::World(MemTag tag) : memory_(memory::heap(tag)), kinds_(memory_), tables_(memory_), byKinds_(memory_), records_(memory_), spare_(memory_) {}
World::~World() {
  for (Table* t : tables_) {
    for (Block& b : t->blocks) memory_.free(b.memory, kBlockBytes);
    t->~Table();
    memory_.free(t, sizeof(Table));
  }
  for (u8* b : spare_) memory_.free(b, kBlockBytes);
}

u32 World::learn(const void* key, const char* name, u32 bytes, u32 align) {
  const u64 id = hashText(name, std::strlen(name));
  for (const Kind& k : kinds_) EQ_CHECK(k.id != id, "two components with one name");
  EQ_CHECK(kinds_.count() < kKinds, "too many kinds of components");
  EQ_CHECK(align <= 16 && bytes <= kBlockBytes / 8, "a component this large is a thing of its own: keep a handle to it");
  kinds_.push({key, name, id, bytes, align});
  return kinds_.count() - 1;
}

u32 World::tableOf(const Set& s) {
  if (const u32* had = byKinds_.find(s)) return *had;
  Table* t = new (memory_.alloc(sizeof(Table), alignof(Table))) Table;
  t->set = s;
  t->blocks.init(memory_), t->versions.init(memory_);
  std::memset(t->place, 255, sizeof t->place);
  usize each = sizeof(Entity);
  for (u32 k = 0; k < kinds_.count(); k++)
    if (s.has(k)) t->kind[t->kinds] = u8(k), t->place[k] = u8(t->kinds++), each += kinds_[k].bytes;
  // As many as fit, with every row starting at 16 bytes.
  for (t->room = u32(kBlockBytes / each);; t->room--) {
    usize at = alignUp(sizeof(Entity) * t->room, 16);
    for (u32 p = 0; p < t->kinds; p++) t->offset[p] = u32(at), at = alignUp(at + usize(kinds_[t->kind[p]].bytes) * t->room, 16);
    if (at <= kBlockBytes) break;
  }
  EQ_CHECK(t->room, "the components of one entity do not fit into a block");
  tables_.push(t);
  byKinds_.set(s, tables_.count() - 1);
  return tables_.count() - 1;
}

u32 World::addRow(u32 table, Entity e) {
  EQ_CHECK(!going_.load(std::memory_order_relaxed), "somebody goes through the world: use Commands");
  Table& t = *tables_[table];
  const u32 row = t.count++, b = row / t.room, i = row % t.room;
  if (b == t.blocks.count()) {
    u8* m;
    if (spare_.empty()) m = static_cast<u8*>(memory_.alloc(kBlockBytes, 64));
    else m = spare_.last(), spare_.pop();
    // Noughts, so that a snapshot has no leftovers in the gaps between the rows.
    std::memset(m, 0, kBlockBytes);
    t.blocks.push({m, 0});
    for (u32 k = 0; k < t.kinds; k++) t.versions.push(0);
    blockCount_++;
  }
  Block& block = t.blocks[b];
  block.count++;
  reinterpret_cast<Entity*>(block.memory)[i] = e;
  ++version_;
  for (u32 k = 0; k < t.kinds; k++) t.versions[b * t.kinds + k] = version_;
  records_[e.index].table = table, records_[e.index].row = row;
  return row;
}

// The last one of the table takes the empty place, so there are never holes.
void World::removeRow(u32 table, u32 row) {
  EQ_CHECK(!going_.load(std::memory_order_relaxed), "somebody goes through the world: use Commands");
  Table& t = *tables_[table];
  const u32 last = --t.count, b = row / t.room, i = row % t.room, lb = last / t.room, li = last % t.room;
  u8 *to = t.blocks[b].memory, *from = t.blocks[lb].memory;
  if (row != last) {
    const Entity moved = reinterpret_cast<Entity*>(from)[li];
    reinterpret_cast<Entity*>(to)[i] = moved;
    records_[moved.index].row = row;
    ++version_;
  }
  reinterpret_cast<Entity*>(from)[li] = {};
  for (u32 p = 0; p < t.kinds; p++) {
    const usize n = kinds_[t.kind[p]].bytes;
    u8* gone = from + t.offset[p] + n * li;
    if (row != last) std::memcpy(to + t.offset[p] + n * i, gone, n), t.versions[b * t.kinds + p] = version_;
    std::memset(gone, 0, n);
  }
  if (!--t.blocks[lb].count) {
    spare_.push(from);
    t.blocks.pop();
    t.versions.resize(t.versions.count() - t.kinds);
    blockCount_--;
  }
}

Entity World::createIn(u32 table) {
  u32 i = free_;
  if (i != kNone) free_ = records_[i].row;
  else i = records_.count(), records_.push({});
  Record& r = records_[i];
  r.generation++;
  const Entity e{i, r.generation};
  addRow(table, e);
  alive_++;
  return e;
}
bool World::destroy(Entity e) {
  if (!alive(e)) return false;
  Record& r = records_[e.index];
  removeRow(r.table, r.row);
  r.generation++, r.table = kNone, r.row = free_;
  free_ = e.index, alive_--;
  return true;
}
void World::move(Entity e, u32 to) {
  const Record from = records_[e.index];
  if (from.table == to) return;
  const u32 row = addRow(to, e);
  Table &a = *tables_[from.table], &b = *tables_[to];
  const u8* s = a.blocks[from.row / a.room].memory;
  u8* d = b.blocks[row / b.room].memory;
  for (u32 p = 0; p < a.kinds; p++) {
    const u32 k = a.kind[p], q = b.place[k];
    const usize n = kinds_[k].bytes;
    if (q != 255) std::memcpy(d + b.offset[q] + n * (row % b.room), s + a.offset[p] + n * (from.row % a.room), n);
  }
  removeRow(from.table, from.row);
}
void World::clear() {
  EQ_CHECK(!going_.load(), "somebody goes through the world");
  for (Table* t : tables_) {
    for (Block& b : t->blocks) spare_.push(b.memory);
    t->blocks.clear(), t->versions.clear(), t->count = 0;
  }
  records_.clear();
  free_ = kNone, alive_ = blockCount_ = 0, version_++;
}

// ---- As bytes: the kinds by name, the records, then each table with its rows.

namespace {
constexpr u32 kMark = 0x31575145; // "EQW1"
struct TableHead {
  Set set;
  u32 count;
};
}  // namespace
void World::save(Array<u8>& out) const {
  Writer w(out);
  const auto number = [&](u32 x) { w.raw(&x, 4); };
  number(kMark), number(kinds_.count());
  for (const Kind& k : kinds_) w.raw(&k.id, 8), number(k.bytes);
  number(records_.count()), number(free_), number(alive_);
  w.raw(records_.data(), sizeof(Record) * records_.count());
  number(tables_.count());
  for (const Table* t : tables_) {
    const TableHead h{t->set, t->count};
    w.raw(&h.set, sizeof h.set), number(h.count);
    for (const Block& b : t->blocks) {
      w.raw(b.memory, sizeof(Entity) * b.count);
      for (u32 p = 0; p < t->kinds; p++) w.raw(b.memory + t->offset[p], usize(kinds_[t->kind[p]].bytes) * b.count);
    }
  }
}
bool World::load(Span<const u8> in) {
  clear();
  Reader r(in);
  const auto number = [&] {
    u32 x;
    r.raw(&x, 4);
    return x;
  };
  const auto refuse = [&] {
    clear();
    return false;
  };
  if (number() != kMark) return refuse();
  const u32 kinds = number();
  if (kinds > kKinds) return refuse();
  u32 here[kKinds]; // his number of a kind, and ours
  for (u32 i = 0; i < kinds; i++) {
    u64 id;
    r.raw(&id, 8);
    const u32 bytes = number();
    here[i] = kNone;
    for (u32 k = 0; k < kinds_.count(); k++)
      if (kinds_[k].id == id && kinds_[k].bytes == bytes) here[i] = k;
    // A kind that is not known here only matters if somebody has it, see below.
  }
  const u32 records = number(), first = number(), living = number();
  if (!r.good() || records > r.left() / sizeof(Record)) return refuse();
  records_.resize(records);
  r.raw(records_.data(), sizeof(Record) * records);
  const u32 tables = number();
  // Every living entity has to be in its table once, and the free ones hang together.
  for (Record& x : records_) x.table = kNone;
  u32 seen = 0;
  for (u32 i = 0; i < tables && r.good(); i++) {
    TableHead h;
    r.raw(&h.set, sizeof h.set), h.count = number();
    if (!r.good()) return refuse();
    Set s;
    u32 order[kKinds], n = 0;
    for (u32 k = 0; k < kKinds; k++)
      if (h.set.has(k)) {
        if (k >= kinds) return refuse();
        if (here[k] == kNone) {
          if (h.count) return refuse();
          continue;
        }
        s.add(here[k]), order[n++] = here[k];
      }
    const u32 at = tableOf(s);
    if (!h.count) continue;
    Table& t = *tables_[at];
    if (t.count) return refuse();
    for (u32 row = 0; row < h.count;) {
      const u32 c = min(t.room, h.count - row);
      ScratchScope scratch;
      if (usize(c) * sizeof(Entity) > r.left()) return refuse();
      Span<Entity> e = scratch.make<Entity>(c);
      r.raw(e.data, e.bytes());
      for (const Entity x : e) {
        if (x.index >= records || records_[x.index].generation != x.generation || !(x.generation & 1) || records_[x.index].table != kNone) return refuse();
        addRow(at, x), seen++;
      }
      Block& b = t.blocks[row / t.room];
      for (u32 q = 0; q < n; q++) r.raw(b.memory + t.offset[t.place[order[q]]], usize(kinds_[order[q]].bytes) * c);
      row += c;
    }
  }
  if (!r.finished() || seen != living) return refuse();
  u32 loose = 0;
  for (u32 i = first; i != kNone; i = records_[i].row)
    if (i >= records || records_[i].table != kNone || ++loose > records) return refuse();
  if (loose + seen != records) return refuse();
  free_ = first, alive_ = living;
  return true;
}
u64 World::hash() const {
  Array<u8> b(memory_);
  save(b);
  return hash64(b.data(), b.count());
}
}  // namespace eq::world
