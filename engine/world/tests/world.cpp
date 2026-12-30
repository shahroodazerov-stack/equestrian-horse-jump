#include "core/random.h"
#include "core/test.h"
#include "world/ground.h"
#include "world/water.h"
#include "world/world.h"
namespace eq::world {
struct Place { Vec3 p; };
struct Speed { Vec3 v; };
struct Fence { u32 number; };
struct Tag { u8 on; };
struct Unknown { u32 x; };
}  // namespace eq::world
EQ_COMPONENT(eq::world::Place, "test.place");
EQ_COMPONENT(eq::world::Speed, "test.speed");
EQ_COMPONENT(eq::world::Fence, "test.fence");
EQ_COMPONENT(eq::world::Tag, "test.tag");
EQ_COMPONENT(eq::world::Unknown, "test.unknown");
namespace eq::world {
EQ_TEST(things_and_their_parts) {
  World w;
  const Entity a = w.create(Place{{1, 2, 3}}, Fence{7}), b = w.create(Place{{4, 5, 6}});
  EXPECT(w.count() == 2 && w.alive(a) && w.get<Fence>(a).number == 7 && !w.has<Fence>(b) && !w.read<Speed>(a));
  w.set(b, Fence{8});
  EXPECT(w.get<Place>(b).p == Vec3(4, 5, 6) && w.get<Fence>(b).number == 8 && w.countOf<Fence>() == 2);
  EXPECT(w.remove<Place>(a) && !w.remove<Place>(a) && w.get<Fence>(a).number == 7 && w.countOf<Place>() == 1);
  EXPECT(w.destroy(a) && !w.destroy(a) && !w.alive(a) && !w.read<Fence>(a) && w.count() == 1);
  const Entity c = w.create(Fence{9});
  EXPECT(c.index == a.index && !(c == a) && !w.alive(a) && w.get<Fence>(c).number == 9);
}
EQ_TEST(a_long_life_agrees_with_a_plain_list) {
  struct Truth { Entity e; bool place, fence, speed; u32 n; };
  World w;
  Array<Truth> all(memory::heap(MemTag::Tools));
  Random r(21);
  for (u32 i = 0; i < 60000; i++) {
    const u32 what = r.below(10);
    if (what < 4 || all.empty()) {
      Truth t{{}, r.chance(.8f), true, r.chance(.5f), i};
      const Place p{{f32(i), 0, 0}};
      const Speed s{{0, f32(i), 0}};
      t.e = t.place && t.speed ? w.create(p, Fence{i}, s) : t.place ? w.create(p, Fence{i}) : t.speed ? w.create(s, Fence{i}) : w.create(Fence{i});
      all.push(t);
    } else {
      const u32 k = r.below(all.count());
      Truth& t = all[k];
      if (what < 7) w.destroy(t.e), all.removeSwap(k);
      else if (what < 8) w.remove<Speed>(t.e), t.speed = false;
      else w.set(t.e, Speed{{0, f32(t.n), 0}}), t.speed = true;
    }
  }
  bool ok = w.count() == all.count();
  u32 speeds = 0;
  for (const Truth& t : all) {
    speeds += t.speed;
    ok &= w.alive(t.e) && w.get<Fence>(t.e).number == t.n && w.has<Place>(t.e) == t.place && w.has<Speed>(t.e) == t.speed;
    if (t.place) ok &= w.get<Place>(t.e).p.x == f32(t.n);
    if (t.speed) ok &= w.get<Speed>(t.e).v.y == f32(t.n);
  }
  EXPECT(ok && w.countOf<Speed>() == speeds);
  u32 n = 0;
  w.each<const Fence, const Speed>([&](Entity e, const Fence& f, const Speed& s) { ok &= s.v.y == f32(f.number) && w.alive(e), n++; });
  EXPECT(ok && n == speeds);
  EXPECT(w.countOf<Fence>(w.without<Speed>()) == all.count() - speeds);

  // As bytes and back: the same handles, the same order, the same life afterwards.
  Array<u8> bytes(memory::heap(MemTag::Tools));
  w.save(bytes);
  World v;
  v.know<Speed, Tag, Fence, Place>(); // learned in another order
  EXPECT(v.load(bytes.span()) && v.count() == w.count());
  for (const Truth& t : all) ok &= v.get<Fence>(t.e).number == t.n && v.has<Speed>(t.e) == t.speed;
  EXPECT(ok && v.create(Fence{1}) == w.create(Fence{1}));
  SAME_BITS("world", w.hash());
  // Whatever is broken in it, it is refused or read, and never more than that.
  World u;
  u.know<Speed, Fence, Place>();
  for (u32 i = 0; i < 300; i++) EXPECT(!u.load(Span<const u8>(bytes.data(), r.below(bytes.count()))) && u.count() == 0);
  for (u32 i = 0; i < 300; i++) {
    const u32 at = r.below(i < 150 ? 200 : bytes.count());
    const u8 was = bytes[at];
    bytes[at] ^= u8(1 << r.below(8));
    if (u.load(bytes.span())) u.each<Place>([](Entity, Place& p) { p.p.x += 1; });
    bytes[at] = was;
  }
  World stranger; // knows none of these
  EXPECT(!stranger.load(bytes.span()) && stranger.count() == 0);
}
EQ_TEST(only_what_changed) {
  World w;
  Entity some;
  for (u32 i = 0; i < 5000; i++) {
    const Entity e = w.create(Place{{f32(i), 0, 0}}, Speed{});
    if (i == 4000) some = e;
  }
  const u32 before = w.version();
  u32 blocks = 0, all = 0;
  w.blocks<const Place>({}, [&](u32, const Entity*, const Place*) { all++; });
  w.blocks<const Place>(w.changedSince<Place>(before), [&](u32, const Entity*, const Place*) { blocks++; });
  EXPECT(all > 5 && blocks == 0);
  w.write<Place>(some)->p.x = -1;
  bool found = false;
  w.blocks<const Place>(w.changedSince<Place>(before), [&](u32 n, const Entity* e, const Place*) {
    blocks++;
    for (u32 i = 0; i < n; i++) found |= e[i] == some;
  });
  EXPECT(blocks == 1 && found);
  w.blocks<const Speed>(w.changedSince<Speed>(before), [&](u32, const Entity*, const Speed*) { blocks++; });
  EXPECT(blocks == 1);
  w.each<Speed>([](Speed& s) { s.v.x = 1; });
  w.blocks<const Speed>(w.changedSince<Speed>(before), [&](u32, const Entity*, const Speed*) { blocks++; });
  EXPECT(blocks == 1 + all);
}
EQ_TEST(side_by_side_gives_the_same_world) {
  u64 hash[2];
  for (u32 way = 0; way < 2; way++) {
    World w;
    for (u32 i = 0; i < 20000; i++) i % 3 ? w.create(Place{{f32(i), 0, 0}}, Speed{{1, f32(i % 7), 0}}) : w.create(Place{{f32(i), 0, 0}}, Speed{{1, 2, 3}}, Tag{1});
    const auto step = [](Entity, Place& p, const Speed& s) { p.p += s.v * (1 / 120.f); };
    for (int k = 0; k < 20; k++) way ? w.eachParallel<Place, const Speed>(step) : w.each<Place, const Speed>(step);
    Commands c(memory::heap(MemTag::World));
    w.each<const Speed>([&](Entity e, const Speed& s) {
      if (s.v.y == 3) c.destroy(e), c.create(Fence{e.index}, Tag{2});
      if (s.v.y == 4) c.set(e, Fence{1});
      if (s.v.z == 3) c.remove<Tag>(e);
    });
    c.play(w);
    EXPECT(c.empty() && w.countOf<Tag>() == w.countOf<Fence>(w.without<Place>()) && w.countOf<Tag>() > 100);
    hash[way] = w.hash();
  }
  EXPECT(hash[0] == hash[1]);
  SAME_BITS("moved", hash[0]);
}
EQ_TEST(ground_and_water_determinism) {
  Allocator& a = memory::heap(MemTag::World);
  Ground* g = groundMake(a);
  const GroundSoil sand{.030f, .95f, .011f, .72f, .62f, 0.f};
  for (i32 tick = 1; tick <= 60; tick++) {
    const f32 t = f32(tick) / 120.f;
    for (i32 k = 0; k < 4; k++) {
      const bool on = ((tick + k * 7) % 18) < 10;
      g->press(k, {t * 5.f + f32(k) * .35f, f32(k) * .2f, 1.f, 0.f, sand, 5.f, .4f, .1f, 0.f, on}, tick);
    }
  }
  EXPECT(g->count > 4);
  const f32 h0 = g->height(g->print[0].x, g->print[0].v, 60.f);
  EXPECT(h0 < 0.f);
  const u64 gh = hash64(g->print, usize(g->count) * sizeof(GroundPrint));
  SAME_BITS("world.ground", gh);
  g->back(20);
  EXPECT(g->count >= 1);
  groundFree(a, g);

  Water* w = waterMake(a);
  for (i32 k = 0; k < Water::kAll; k++) w->rest[k] = .14f;
  w->x0 = -64, w->v0 = -64;
  for (i32 step = 0; step < 30; step++) {
    w->now = 2;
    w->thing[0] = {f32(step) * .05f, 0.f, -.04f, .05f};
    w->thing[1] = {f32(step) * .05f - .4f, .3f, -.02f, .05f};
    w->step();
  }
  EXPECT(w->drag > 0.f);
  const f32 wh = w->height(.5f, 0.f);
  EXPECT(isFinite(wh));
  SAME_BITS("world.water", combine(hash64(w->high, sizeof(w->high)), hash64(w->foam, sizeof(w->foam))));
  waterFree(a, w);
}
}  // namespace eq::world
