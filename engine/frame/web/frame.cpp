// WASM exports for engine/frame: 120 Hz fixed-step Loop, delta-compressed flat History ring buffer,
// Snapshots, and deterministic JournalWriter/JournalReader.
#include "frame/journal.h"
#include "frame/loop.h"
#include "frame/snapshot.h"
#include "core/memory.h"
#include <cstring>

namespace {
using namespace eq;
using namespace eq::frame;

Allocator& own() { return memory::heap(MemTag::Frame); }

struct HistoryWrap {
  History history;
  Array<u8> scratch;
  u32 lastFound = 0;
  HistoryWrap(usize room, u32 whole) : history(own(), room, whole), scratch(own()) {}
};

struct SnapWrap {
  Snapshots snaps;
  Array<u8> buf;
  Array<char*> names;
  SnapWrap() : snaps(own()), buf(own()), names(own()) {}
  ~SnapWrap() {
    for (char* s : names) own().free(s, std::strlen(s) + 1);
  }
};

struct JournalWriteWrap {
  JournalWriter writer;
  Array<u8> out;
  explicit JournalWriteWrap(const JournalHead& h) : writer(own(), h), out(own()) {}
};

struct JournalReadWrap {
  JournalReader reader;
  Array<u8> bytes;
  JournalReadWrap() : reader(own()), bytes(own()) {}
};
}  // namespace

// ---- Fixed-step Loop ----

EQ_EXPORT Loop* eq_frame_loop_make(f32 hz, u32 mostSteps) {
  return new (own().alloc(sizeof(Loop), alignof(Loop))) Loop(hz > 0.f ? hz : 120.f, mostSteps > 0 ? mostSteps : 8u);
}
EQ_EXPORT void eq_frame_loop_free(Loop* l) {
  if (!l) return;
  l->~Loop();
  own().free(l, sizeof(Loop));
}
EQ_EXPORT u32 eq_frame_loop_advance(Loop* l, f64 seconds) { return l->advance(seconds); }
EQ_EXPORT u32 eq_frame_loop_step(Loop* l) {
  l->step();
  return u32(l->number());
}
EQ_EXPORT void eq_frame_loop_picture(Loop* l, f32 seconds) { l->picture(seconds); }
EQ_EXPORT f32 eq_frame_loop_between(const Loop* l) { return l->between(); }
EQ_EXPORT u32 eq_frame_loop_number(const Loop* l) { return u32(l->number()); }
EQ_EXPORT void eq_frame_loop_set_number(Loop* l, u32 n) { l->setNumber(n); }
EQ_EXPORT f64 eq_frame_loop_dropped(const Loop* l) { return l->dropped(); }

// ---- Delta-compressed flat Snapshot History (replaces JS structuredClone checkpoints) ----

EQ_EXPORT HistoryWrap* eq_history_make(u32 roomBytes, u32 wholeEvery) {
  const usize room = roomBytes ? usize(roomBytes) : (usize(4) << 20);
  const u32 whole = wholeEvery ? wholeEvery : 16u;
  return new (own().alloc(sizeof(HistoryWrap), alignof(HistoryWrap))) HistoryWrap(room, whole);
}
EQ_EXPORT void eq_history_free(HistoryWrap* h) {
  if (!h) return;
  h->~HistoryWrap();
  own().free(h, sizeof(HistoryWrap));
}
EQ_EXPORT u8* eq_history_scratch(HistoryWrap* h, u32 minBytes) {
  if (h->scratch.count() < minBytes) h->scratch.resize(minBytes);
  return h->scratch.data();
}
EQ_EXPORT void eq_history_push(HistoryWrap* h, u32 step, u32 bytes) {
  if (bytes > h->scratch.count()) return;
  h->history.push(u64(step), {h->scratch.data(), bytes});
}
EQ_EXPORT u32 eq_history_at(HistoryWrap* h, u32 step) {
  u64 found = 0;
  if (!h->history.at(u64(step), h->scratch, found)) return 0u;
  h->lastFound = u32(found);
  return h->scratch.count();
}
EQ_EXPORT u32 eq_history_found(const HistoryWrap* h) { return h->lastFound; }
EQ_EXPORT void eq_history_cut(HistoryWrap* h, u32 afterStep) { h->history.cut(u64(afterStep)); }
EQ_EXPORT void eq_history_clear(HistoryWrap* h) { h->history.clear(); }
EQ_EXPORT u32 eq_history_count(const HistoryWrap* h) { return h->history.count(); }
EQ_EXPORT u32 eq_history_bytes(const HistoryWrap* h) { return u32(h->history.bytes()); }

// ---- Snapshots ----

EQ_EXPORT SnapWrap* eq_snapshots_make() { return new (own().alloc(sizeof(SnapWrap), alignof(SnapWrap))) SnapWrap; }
EQ_EXPORT void eq_snapshots_free(SnapWrap* s) {
  if (!s) return;
  s->~SnapWrap();
  own().free(s, sizeof(SnapWrap));
}
EQ_EXPORT void eq_snapshots_add(SnapWrap* s, const char* name, void* data, u32 bytes) {
  const usize len = std::strlen(name) + 1;
  char* copy = static_cast<char*>(own().alloc(len, 1));
  std::memcpy(copy, name, len);
  s->names.push(copy);
  s->snaps.add(copy, data, bytes);
}
EQ_EXPORT const u8* eq_snapshots_save(SnapWrap* s, u32* outBytes) {
  s->snaps.save(s->buf);
  if (outBytes) *outBytes = s->buf.count();
  return s->buf.data();
}
EQ_EXPORT u32 eq_snapshots_restore(SnapWrap* s, const u8* data, u32 bytes) { return s->snaps.restore({data, bytes}) ? 1u : 0u; }
EQ_EXPORT u32 eq_snapshots_hash_lo(const SnapWrap* s) { return u32(s->snaps.hash() & 0xffffffffu); }
EQ_EXPORT u32 eq_snapshots_hash_hi(const SnapWrap* s) { return u32(s->snaps.hash() >> 32); }

// ---- Journal ----

EQ_EXPORT JournalWriteWrap* eq_journal_writer_make(u32 simVer, u32 inputBytes, u32 checkEvery, u32 seedLo, u32 seedHi, u32 placeLo, u32 placeHi) {
  JournalHead h{simVer, inputBytes, checkEvery ? checkEvery : 120u, u64(seedLo) | (u64(seedHi) << 32), u64(placeLo) | (u64(placeHi) << 32)};
  return new (own().alloc(sizeof(JournalWriteWrap), alignof(JournalWriteWrap))) JournalWriteWrap(h);
}
EQ_EXPORT void eq_journal_writer_free(JournalWriteWrap* j) {
  if (!j) return;
  j->~JournalWriteWrap();
  own().free(j, sizeof(JournalWriteWrap));
}
EQ_EXPORT void eq_journal_writer_input(JournalWriteWrap* j, const u8* bytes) { j->writer.input(bytes); }
EQ_EXPORT u32 eq_journal_writer_wants_check(const JournalWriteWrap* j) { return j->writer.wantsCheck() ? 1u : 0u; }
EQ_EXPORT void eq_journal_writer_check(JournalWriteWrap* j, u32 lo, u32 hi) { j->writer.check(u64(lo) | (u64(hi) << 32)); }
EQ_EXPORT const u8* eq_journal_writer_finish(JournalWriteWrap* j, u32* outBytes) {
  j->writer.finish(j->out);
  if (outBytes) *outBytes = j->out.count();
  return j->out.data();
}
EQ_EXPORT JournalReadWrap* eq_journal_reader_make() { return new (own().alloc(sizeof(JournalReadWrap), alignof(JournalReadWrap))) JournalReadWrap; }
EQ_EXPORT void eq_journal_reader_free(JournalReadWrap* j) {
  if (!j) return;
  j->~JournalReadWrap();
  own().free(j, sizeof(JournalReadWrap));
}
EQ_EXPORT u32 eq_journal_reader_open(JournalReadWrap* j, const u8* data, u32 bytes) {
  j->bytes.clear();
  j->bytes.append({data, bytes});
  return j->reader.open(j->bytes.span()) ? 1u : 0u;
}
EQ_EXPORT u32 eq_journal_reader_steps(const JournalReadWrap* j) { return u32(j->reader.steps()); }
EQ_EXPORT u32 eq_journal_reader_input(JournalReadWrap* j, u8* outBytes) { return j->reader.input(outBytes) ? 1u : 0u; }
EQ_EXPORT void eq_journal_reader_rewind(JournalReadWrap* j) { j->reader.rewind(); }
