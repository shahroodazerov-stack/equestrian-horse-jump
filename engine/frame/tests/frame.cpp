#include "core/random.h"
#include "core/test.h"
#include "frame/journal.h"
#include "frame/loop.h"
#include "frame/snapshot.h"
namespace eq::frame {
struct Contacts {}; struct Forces {}; struct Poses {};
struct Toy { // a small simulation that forgives nothing
  Vec3 p{0, 1, 0}, v;
  Quat q;
  Random chance{5};
  u32 hits = 0;
  f32 push = 0;
  void step(f32 dt) {
    v += Vec3{push, -9.81f, chance.between(-1, 1)} * dt;
    p += v * dt;
    q = integrate(q, v, dt);
    if (p.y < 0) p.y = -p.y, v.y = -v.y * .8f, hits++;
  }
};
struct Log {
  std::atomic<u32> now{0};
  u32 at[4] = {};
};
EQ_TEST(who_may_work_together) {
  Loop loop;
  static Log log;
  loop.add("ground", Phase::Collide, writes<Contacts>(), &log, [](Log& l, const Tick&) { l.at[0] = ++l.now; });
  loop.add("legs", Phase::Collide, reads<Contacts>() | writes<Forces>(), &log, [](Log& l, const Tick&) { l.at[1] = ++l.now; });
  loop.add("hooves", Phase::Collide, reads<Contacts>() | writes<Poses>(), &log, [](Log& l, const Tick&) { l.at[2] = ++l.now; });
  loop.add("early", Phase::Input, writes<Contacts>(), &log, [](Log& l, const Tick&) { l.at[3] = ++l.now; });
  EXPECT(loop.waveOf("ground") == 0 && loop.waveOf("legs") == 1 && loop.waveOf("hooves") == 1 && loop.waveOf("early") == 0);
  for (int i = 0; i < 200; i++) {
    log.now = 0;
    loop.step();
    EXPECT(log.at[3] == 1 && log.at[0] == 2 && log.at[1] > 2 && log.at[2] > 2);
  }
  loop.enable("early", false), log.now = 0, loop.step();
  EXPECT(log.at[0] == 1);
}
EQ_TEST(steps_do_not_depend_on_the_pictures) {
  Toy one, other;
  Loop a, b;
  const auto step = [](Toy& t, const Tick& k) { t.step(k.dt); };
  a.add("toy", Phase::Solve, writes<Toy>(), &one, step), b.add("toy", Phase::Solve, writes<Toy>(), &other, step);
  Random r(3);
  f64 time = 0;
  while (time < 20) {
    const f64 d = f64(r.between(.001f, .05f));
    time += d, a.advance(d);
    EXPECT(a.between() >= 0 && a.between() <= 1);
  }
  while (b.number() < a.number()) b.advance(1 / 60.);
  while (a.number() < b.number()) a.step();
  EXPECT_NEAR(f64(a.number()) / 120, time, .02);
  EXPECT(!std::memcmp(&one, &other, sizeof(Toy)) && one.hits > 5);
  // A stall is not made up for.
  const u64 n = a.number();
  EXPECT(a.advance(5) == 8 && a.number() == n + 8 && a.dropped() > 4.8 && a.between() < 1);
}
EQ_TEST(states_as_bytes) {
  Toy t;
  u32 score = 3;
  Array<u8> list(memory::heap(MemTag::Frame));
  Snapshots s(memory::heap(MemTag::Frame));
  s.add("toy", &t, sizeof t), s.add("score", &score, sizeof score);
  s.add("list", &list, [](const void* w, Array<u8>& out) { out.append(static_cast<const Array<u8>*>(w)->span()); },
        [](void* w, Span<const u8> in) { return static_cast<Array<u8>*>(w)->clear(), static_cast<Array<u8>*>(w)->append(in), true; });
  Array<u8> at(memory::heap(MemTag::Frame)), broken(memory::heap(MemTag::Frame));
  list.push(1), list.push(2);
  s.save(at);
  const u64 h = s.hash();
  EXPECT(!s.compare(at.span()).part);
  for (int i = 0; i < 50; i++) t.step(1 / 120.f);
  EXPECT(s.hash() != h && !std::strcmp(s.compare(at.span()).part, "toy"));
  EXPECT(s.restore(at.span()) && s.hash() == h);
  score = 4, list.push(3);
  const auto w = s.compare(at.span());
  EXPECT(!std::strcmp(w.part, "score") && w.byte == 0);
  for (u32 n = 0; n < at.count(); n++) EXPECT(!s.restore({at.data(), n}));
  EXPECT(score == 4 && list.count() == 3); // untouched by what did not fit
  EXPECT(s.restore(at.span()) && score == 3 && list.count() == 2);
}
EQ_TEST(going_back) {
  Allocator& m = memory::heap(MemTag::Frame);
  Random r(4);
  for (const usize room : {usize(1) << 30, usize(40000)}) {
    History h(m, room);
    Array<u8> state(m), back(m);
    Array<Array<u8>> truth(m);
    state.resize(6000);
    for (u32 i = 0; i < 1000; i++) {
      for (u32 k = 0; k < 40; k++) state[r.below(2000)] = u8(r.next());
      h.push(i * 2, state.span());
      truth.emplace(m).append(state.span());
    }
    EXPECT(room > 40000 ? h.count() == 1000 && h.bytes() < 1000 * 1200 : h.count() < 400 && h.count() > 10 && h.bytes() <= room + 16 * 1000);
    u32 found = 0;
    for (u32 i = 0; i < 2100; i += 7) {
      u64 step;
      if (!h.at(i, back, step)) continue;
      found++;
      EXPECT(step == min(1998u, i / 2 * 2) && !std::memcmp(back.data(), truth[u32(step / 2)].data(), 6000));
    }
    EXPECT(found > 3 && (room > 40000) == (found == 300));
    if (room > 40000) {
      h.cut(100);
      u64 step;
      EXPECT(h.count() == 51 && h.at(5000, back, step) && step == 100);
      h.push(101, truth[3].span());
      EXPECT(h.at(101, back, step) && step == 101 && !std::memcmp(back.data(), truth[3].data(), 6000));
    }
  }
  // A difference that is cut or bent never writes outside.
  Array<u8> a(m), b(m), d(m);
  a.resize(300), b.resize(300);
  for (u8& x : b) x = u8(r.below(3));
  packDifference(a.span(), b.span(), d);
  for (u32 i = 0; i < 2000; i++) {
    Array<u8> bad(m), to(m);
    bad.append(d.span()), to.resize(300);
    bad[r.below(bad.count())] = u8(r.next());
    applyDifference({bad.data(), r.below(bad.count() + 1)}, to.span());
  }
}
struct Input { f32 steer = 0; u32 buttons = 0; f32 leg = 0; };
EQ_TEST(a_ride_plays_again) {
  Allocator& m = memory::heap(MemTag::Frame);
  Toy t;
  JournalWriter w(m, {34, sizeof(Input), 120, 5, 77});
  Random r(9);
  Input in;
  const auto play = [](Toy& toy, const Input& i) { toy.push = i.steer + (i.buttons & 1 ? 2.f : 0.f), toy.step(1 / 120.f); };
  for (u32 i = 0; i < 5000; i++) {
    if (r.chance(.1f)) in.steer = r.between(-1, 1);
    if (r.chance(.01f)) in.buttons ^= 1;
    if (i > 4000) in = {};
    w.input(&in), play(t, in);
    if (w.wantsCheck()) w.check(hashOf(t));
  }
  Array<u8> bytes(m);
  w.finish(bytes);
  EXPECT(bytes.count() < 5000);
  JournalReader j(m);
  EXPECT(j.open(bytes.span()) && j.steps() == 5000 && j.head().simulation == 34 && j.head().place == 77);
  Toy again;
  Verdict v = replay(j, [&](const void* p) { Input i; std::memcpy(&i, p, sizeof i); play(again, i); }, [&] { return hashOf(again); });
  EXPECT(v.same && v.steps == 5000 && !std::memcmp(&again, &t, sizeof t));
  // The smallest push in the middle, and it says in which second.
  Toy third;
  u32 n = 0;
  v = replay(j, [&](const void* p) { Input i; std::memcpy(&i, p, sizeof i); if (++n == 1000) third.v.x += 1e-6f; play(third, i); }, [&] { return hashOf(third); });
  EXPECT(!v.same && v.rightUntil == 960 && v.wrongBy == 1080);
  for (u32 i = 0; i < 500; i++) {
    Array<u8> bad(m);
    bad.append(bytes.span());
    bad[r.below(bad.count())] ^= u8(1 << r.below(8));
    EXPECT(!j.open(bad.span()));
    EXPECT(!j.open({bytes.data(), r.below(bytes.count())}));
  }
  SAME_BITS("ride", hash64(bytes.data(), bytes.count()));
}
}  // namespace eq::frame
