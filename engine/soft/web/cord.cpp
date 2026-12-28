// The other side is web/engine/cord.ts.
#include "soft/cord.h"
using namespace eq;
using namespace eq::soft;
namespace {
Allocator& own() { return memory::heap(MemTag::Soft); }
struct Tied {
  static constexpr int most = 6;
  struct Now {
    f32 hold[2][3], held[2];
    f32 goes[3], wind[3]; // metres a second, in the world: that which it hangs on, and the air
    f32 up[3], ground;    // it stays on this side of a plane
    f32 rounds;
    Round now[most], before[most]; // what it may not go into
    f32 dt, steps, shift[3];       // after the step it is counted from there
    f32 seconds, whirl, size;      // of the air, see wind.h. The clock at nought: no whirls
  };
  anim::Keeper keep;
  Leather made;
  Now now = {};
  int places;
  Vec3 *at, *out;
  Cord* cord = nullptr;
  Tied(Allocator& from, int n) : keep(from), places(n), at(keep.make<Vec3>(usize(n)).data), out(keep.make<Vec3>(usize(n)).data) {}
  ~Tied() { anim::destroy(own(), cord); }
  void tell() {
    for (int i = 0; i < places; i++) at[i] = cord->at(i), out[i] = cord->out(i);
  }
};
} // namespace
EQ_EXPORT Tied* eq_cord_make(int places) { return places < 3 ? nullptr : anim::create<Tied>(own(), own(), places); }
EQ_EXPORT void eq_cord_free(Tied* t) { anim::destroy(own(), t); }
EQ_EXPORT void* eq_cord_part(Tied* t, int i) {
  void* const p[] = {&t->made, &t->now, t->at, t->out};
  return p[i];
}
// Through the places in `at`, as long as the way between them, and as fast as what it hangs on.
EQ_EXPORT void eq_cord_begin(Tied* t) {
  const usize n = usize(t->places);
  anim::destroy(own(), t->cord);
  t->cord = Cord::make(own(), {t->at, n}, t->made);
  for (Vec3& o : Span<Vec3>{t->out, n}) o = Vec3(t->now.goes[0], t->now.goes[1], t->now.goes[2]);
  t->cord->go({t->out, n});
  t->tell();
}
EQ_EXPORT void eq_cord_step(Tied* t) {
  const Tied::Now& w = t->now;
  for (int e = 0; e < 2; e++) {
    if (w.held[e] != 0) t->cord->hold(e, {w.hold[e][0], w.hold[e][1], w.hold[e][2]});
    else t->cord->drop(e);
  }
  Around around;
  const Vec3 air(w.wind[0], w.wind[1], w.wind[2]);
  const usize rounds = usize(clamp(int(w.rounds), 0, Tied::most));
  around.wind.speed = length(air), around.wind.way = normalize(air, {1, 0, 0});
  around.wind.seconds = f64(w.seconds), around.wind.whirl = w.whirl, around.wind.size = max(.05f, w.size);
  around.goes = {w.goes[0], w.goes[1], w.goes[2]}, around.up = {w.up[0], w.up[1], w.up[2]}, around.ground = w.ground;
  around.rounds = {w.now, rounds}, around.before = {w.before, rounds};
  t->cord->step(w.dt, max(1, int(w.steps)), around);
  t->cord->shift(-Vec3(w.shift[0], w.shift[1], w.shift[2]));
  t->tell();
}
