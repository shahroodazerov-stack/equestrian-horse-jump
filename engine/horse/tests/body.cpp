#include "core/hash.h"
#include "core/test.h"
#include "horse/body.h"
#include <cstdio>
#include <cstring>

// What anybody who knows horses would look for: he stands still, he goes at the speed he is asked for in every
// gait, a shove does not throw him, he comes up and down through the gaits, and in the air nothing but gravity
// has a say. How well he does it is measured by horse/tools/learn.cpp, over many more of each.
namespace eq::horse {
namespace {
constexpr f32 kTick = 1.f / 120;
Room room;
struct Ride {
  Body b;
  Order o;
  Told t;
  f32 hoof = 0;    // N, the most under any, without the knock as it comes down
  f32 mean[kLegs] = {};
  f32 lowest = 9;  // m, the middle of his trunk
  f32 sways = 0;   // rad to a side, the most
  void begin(Gait gait, f32 speed) {
    o.wish.gait = gait, o.wish.speed = speed;
    if (gait == Gait::Halt) place(b, warmblood(), 0, 0, 0, {});
    else enter(room, b, warmblood(), o, 0, 0, {});
  }
  void go(f32 seconds) {
    for (u32 i = 0, n = u32(seconds * 120 + .5f); i < n; i++) {
      o.yaw += o.turn * kTick;
      step(room, b, warmblood(), o, {}, kTick, &t);
      for (u32 k = 0; k < kLegs; k++) mean[k] = lerp(mean[k], b.hoof[k].load, .2f), hoof = max(hoof, mean[k]);
      lowest = min(lowest, b.state.p.y), sways = max(sways, abs(asin(clamp(rotate(b.state.q, {1, 0, 0}).y, -1.f, 1.f))));
    }
  }
  // Over whole seconds, along the way he is asked to go.
  f32 speed(f32 seconds) {
    const Vec3 from = b.state.p;
    go(seconds);
    const Vec3 way = b.state.p - from;
    return length(Vec3{way.x, 0, way.z}) / seconds;
  }
  void shove(f32 right, f32 ahead) { b.state.speed[0] += right, b.state.speed[2] -= ahead; }
};
}  // namespace

EQ_TEST(he_stands_still) {
  static Ride r;
  r.begin(Gait::Halt, 0);
  r.go(4);
  const Vec3 was = r.b.state.p;
  r.go(4);
  EXPECT(r.b.fall.part == Feet::On);
  EXPECT_NEAR(length(r.b.state.p - was), 0, .02f);
  f32 all = 0;
  for (const Hoof& h : r.b.hoof) all += h.load, EXPECT(h.load > 300);
  EXPECT_NEAR(all, warmblood().model.mass * kGravity, 60);
  // More than half of a horse that stands is carried by his forelegs.
  EXPECT((r.b.hoof[1].load + r.b.hoof[3].load) / all > .5f && (r.b.hoof[1].load + r.b.hoof[3].load) / all < .68f);
}

EQ_TEST(he_goes_as_fast_as_he_is_asked) {
  const struct { Gait gait; f32 speed, most; } want[] = {{Gait::Walk, 1.6f, 6000}, {Gait::Trot, 3.4f, 9500}, {Gait::Canter, 5.4f, 13000}};
  for (const auto& w : want) {
    static Ride r;
    r = {};
    r.begin(w.gait, w.speed);
    r.go(2);
    EXPECT_NEAR(r.speed(5), w.speed, .12f * w.speed);
    EXPECT(r.b.fall.part == Feet::On && r.sways < .2f);
    EXPECT(r.hoof < w.most);
  }
}

EQ_TEST(a_shove_does_not_throw_him) {
  for (const Gait gait : {Gait::Halt, Gait::Walk, Gait::Trot, Gait::Canter}) {
    static Ride r;
    r = {};
    r.begin(gait, gait == Gait::Halt ? 0.f : gait == Gait::Walk ? 1.6f : gait == Gait::Trot ? 3.4f : 5.4f);
    for (const f32 side : {.4f, -.4f}) r.shove(side, 0), r.go(2.5f), r.shove(0, side), r.go(2.5f);
    EXPECT(r.b.fall.part == Feet::On && r.lowest > .95f);
  }
}

EQ_TEST(up_and_down_through_the_gaits) {
  static Ride r;
  r.begin(Gait::Halt, 0);
  r.go(1);
  const struct { Gait gait; f32 speed, secs; } way[] = {{Gait::Walk, 1.6f, 3}, {Gait::Trot, 3.4f, 3}, {Gait::Canter, 5.4f, 4}, {Gait::Trot, 3.2f, 4}, {Gait::Halt, 0, 5}};
  for (const auto& w : way) {
    const f32 was = r.o.wish.speed;
    r.o.wish.gait = w.gait;
    for (u32 i = 0; i < 60; i++) r.o.wish.speed = was + (w.speed - was) * f32(i + 1) / 60, r.go(kTick);
    r.go(w.secs);
    EXPECT(r.b.gait == w.gait);
  }
  EXPECT(r.b.fall.part == Feet::On);
  EXPECT_NEAR(length(r.t.goes), 0, .05f);
}

// Down a hill he has to reach lower with his forefeet, and what pulls him down does not make him run away. The country has up to nine in a hundred.
EQ_TEST(he_goes_up_and_down_a_hill) {
  const struct { Gait gait; f32 speed; } ways[] = {{Gait::Walk, 1.5f}, {Gait::Trot, 3.2f}, {Gait::Canter, 5}};
  for (f32 slope : {-.15f, .15f})
    for (const auto& way : ways)
      for (i32 k = 0; k < 6; k++) {
        const Ground g{[](const void* is, f32, f32 z, Turf& t) {
                         const f32 up = *static_cast<const f32*>(is);
                         t.height = -up * z, t.normal = normalize(Vec3{0, 1, up});
                       },
                       &slope, {}};
        static Body b;
        b = {};
        Order o;
        o.wish.gait = way.gait, o.wish.speed = way.speed, o.slope = slope, o.phase = f32(k) / 6;
        enter(room, b, warmblood(), o, 0, 0, g);
        o.phase = -1;
        f32 low = 9;
        for (u32 i = 0; i < 480; i++) step(room, b, warmblood(), o, g, kTick), low = min(low, b.state.p.y + slope * b.state.p.z);
        EXPECT(b.fall.part == Feet::On && low > .85f);
        EXPECT_NEAR(-b.state.p.z / 4, way.speed, .16f * way.speed);
      }
}

EQ_TEST(in_the_air_only_gravity_has_a_say) {
  static Ride r;
  r.begin(Gait::Canter, 5.8f);
  r.go(1.2f);
  r.o.fence = {.high = 1.1f, .ahead = .01f};
  u32 flew = 0;
  f32 top = 0;
  Vec3 goes{}, turns{}, last{}, still{};
  for (u32 i = 0; i < 300 && !(flew && r.b.leap.part != Air::Fly); i++) {
    r.go(kTick);
    if (r.b.leap.part != Air::None) r.o.fence = {};
    bool touches = false;
    for (const Hoof& h : r.b.hoof) touches |= h.down;
    if (r.b.leap.part != Air::Fly || touches) continue;
    Work w;
    for (Spatial& p : w.pushed) p = {};
    place(warmblood().model, r.b.state, w);
    const Spatial m = momentum(warmblood().model, w);
    last = m.v / warmblood().model.mass, still = m.w, top = max(top, r.t.centre.y);
    if (!flew++) goes = last, turns = still;
  }
  EXPECT(flew > 40);
  EXPECT(top > 1.55f);
  // Whatever his legs do up there, his way and his swing are those with which he left the ground.
  EXPECT_NEAR(last.x, goes.x, .05f);
  EXPECT_NEAR(last.y, goes.y - kGravity * kTick * f32(flew - 1), .05f);
  EXPECT_NEAR(last.z, goes.z, .05f);
  EXPECT_NEAR(length(still - turns), 0, 25);
}

EQ_TEST(he_falls_and_gets_up_again) {
  static Ride r;
  r.begin(Gait::Trot, 3.4f);
  r.go(.6f);
  r.shove(3.6f, 0), r.b.state.speed[5] -= 2.9f;
  r.o.wish = {};
  r.go(2);
  EXPECT(r.b.fall.part != Feet::On);
  EXPECT(r.b.state.p.y < .5f);
  r.go(12);
  EXPECT(r.b.fall.part == Feet::On);
  r.lowest = 9, r.sways = 0;
  r.go(3);
  EXPECT(r.lowest > 1.05f && r.sways < .1f);
}

EQ_TEST(he_jumps_and_canters_on) {
  const struct { f32 speed, high, turn; } ways[] = {{5.2f, .7f, 0}, {5.6f, 1, .1f}, {5.8f, 1.2f, 0}, {6, 1.3f, -.1f}};
  u32 well = 0;
  for (const auto& w : ways) {
    static Ride r;
    r = {};
    r.o.turn = w.turn, r.o.wish.lead = w.turn < 0 ? -1 : 1;
    r.begin(Gait::Canter, w.speed);
    r.go(1.2f);
    r.o.fence = {.high = w.high, .ahead = .01f};
    Vec3 fence{}, on{};
    f32 low = 9;
    for (u32 i = 0; i < 480; i++) {
      r.go(kTick);
      if (r.b.leap.part == Air::None) continue;
      if (r.o.fence.high > 0) r.o.fence = {}, on = {sin(r.o.yaw), 0, -cos(r.o.yaw)}, fence = r.t.centre + on * r.b.leap.far;
      static Work v;
      place(warmblood().model, r.b.state, v);
      for (const Limb& l : warmblood().leg) {
        const Vec3 q = pointOn(v, l.first + l.count - 1u, (l.toe + l.heel) * .5f);
        if (abs(dot(q - fence, on)) < .1f) low = min(low, q.y);
      }
    }
    well += r.b.fall.part == Feet::On && r.b.leap.part == Air::None && low > w.high - .08f && dot(r.t.goes, on) > 3;
  }
  EXPECT(well >= 3);  // one may be a pole
}

// The drawing gives him to his own weight high over a log. He goes over it and down, never into it or into the ground, and gets up.
EQ_TEST(he_falls_over_a_log_and_gets_up) {
  static Ride r;
  r = {};
  r.begin(Gait::Canter, 6);
  State s = r.b.state;
  s.p.y += .75f, s.speed[1] = .6f;
  const Block log[1] = {{{s.p.x, .5f, s.p.z - .9f}, 0, {1.8f, .5f, .2f}}};
  Ground g;
  g.blocks = log;
  take(r.b, warmblood(), s, 1.1f);
  EXPECT(r.b.fall.part == Feet::Falls);
  static Work w;
  f32 deep = 0;
  bool up = false;
  for (u32 i = 0; i < 1920 && !up; i++) {
    Order o;
    o.yaw = r.b.fall.yaw;
    step(room, r.b, warmblood(), o, g, kTick);
    place(warmblood().model, r.b.state, w);
    for (u32 k = 0; k < warmblood().spots; k++) {
      const Spot& x = warmblood().spot[k];
      const Vec3 c = pointOn(w, x.link, x.at), in = c - log[0].at;
      deep = min(deep, c.y - x.round);
      if (i > 30 && abs(in.x) < 1.8f) deep = min(deep, max(max(abs(in.y) - .5f, abs(in.z) - .2f) - x.round, -1.f));
    }
    up = i > 240 && r.b.fall.part == Feet::On;
  }
  EXPECT(deep > -.12f);
  EXPECT(up);
}

// He lies beside a log, against it or half over it, on either side and any way round. He gets himself off it and up.
EQ_TEST(he_gets_up_from_against_a_log) {
  static Body b;
  u32 up = 0, seed = 7;
  const auto any = [&] { return f32((seed = seed * 1664525u + 1013904223u) >> 8) / 16777216.f; };
  for (u32 i = 0; i < 40; i++) {
    b = {};
    Order o;
    o.wish.gait = Gait::Canter, o.wish.speed = 4.5f + 2.5f * any(), o.wish.lead = i % 2 ? 1 : -1;
    enter(room, b, warmblood(), o, 0, 0, {});
    for (u32 k = 0, n = 60 + u32(60 * any()); k < n; k++) step(room, b, warmblood(), o, {}, kTick);
    State s = b.state;
    s.p.y += .2f + .6f * any(), s.speed[1] = .6f * any(), s.speed[3] += 3 * any() - 1.5f, s.speed[4] += 2 * any() - 1, s.speed[5] += 4 * any() - 2;
    const Block log[1] = {{{s.p.x, .5f, s.p.z - .7f - 1.2f * any()}, .6f * any() - .3f, {1.8f, .5f, .2f}}};
    Ground g;
    g.blocks = log;
    take(b, warmblood(), s, 1.1f);
    for (u32 k = 0; k < 1900; k++) {
      Order still;
      still.yaw = b.fall.yaw;
      step(room, b, warmblood(), still, g, kTick);
      if (k > 120 && b.fall.part == Feet::On) { up++; break; }
    }
  }
  std::printf("%u of 40 up again within 16 s\n", up);
  EXPECT(up >= 36);
}

// Everything at once, down to the last bit: gaits, a fence, a rider, a fall and getting up. `littered`: before every tick
// somebody else has worked in the room and left it as he liked.
static void everything(bool littered, u64& rides, u64& falls) {
  static Body b;
  static Rider rider;
  b = {}, rider = {};
  Order o;
  o.wish.gait = Gait::Canter, o.wish.speed = 5.4f, o.turn = .1f;
  enter(room, b, warmblood(), o, 0, 0, {});
  Up up{rider, usualRider(), {}};
  up.seat.rises = .6f, up.seat.lean = .35f;
  mount(rider, usualRider(), warmblood(), b.state, up.seat);
  for (u32 i = 0; i < 1200; i++) {
    if (littered) std::memset(static_cast<void*>(&room), 0x3c, sizeof room);
    o.yaw += o.turn * kTick;
    o.fence = {};
    if (i > 150 && i < 230 && b.leap.part == Air::None) o.fence = {.high = 1, .ahead = .01f};
    if (i == 480) o.shove = {2400, 0, 0}, o.wish = {};
    step(room, b, warmblood(), o, {}, kTick, nullptr, &up);
    o.shove = {};
    if (i == 470) rides = hashOf(b.state) ^ hashOf(rider.state);
  }
  falls = hashOf(b.state) ^ hashOf(rider.state);
}
EQ_TEST(the_same_on_every_machine) {
  u64 rides = 0, falls = 0;
  everything(false, rides, falls);
  SAME_BITS("horse.rides", rides);
  SAME_BITS("horse.falls", falls);
}
// All that he remembers is in his body. Else a ride taken up again from a snapshot would go another way.
EQ_TEST(nothing_is_kept_in_the_room) {
  u64 one[2] = {}, two[2] = {};
  everything(false, one[0], one[1]), everything(true, two[0], two[1]);
  EXPECT(one[0] == two[0]);
  EXPECT(one[1] == two[1]);
}
}  // namespace eq::horse
