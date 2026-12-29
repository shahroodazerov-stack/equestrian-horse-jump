// The horse learns to go, to jump and to carry, and the rider to sit: a search over the
// numbers of habits.h. Many tries around a middle, the best of them make the next middle and
// say in which directions it goes on: Hansen, "The CMA Evolution Strategy: A Tutorial",
// arXiv:1604.00772. Not part of the game. tools/learn.sh builds and runs it.
//
//   learn both|gaits|gallop|jumps|seat|pairs|roll|rise file rounds spread seed tries [wild]     rounds 0: only show how it goes
//
// both: gaits and jumps together, their two rows one after the other. He lands into the canter that he has.
// The file holds the best row so far, tools/keep.py writes it into habits.h.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstddef>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <random>
#include <string>
#include <thread>
#include <vector>

#include "horse/treads.h"

using namespace eq;
using namespace eq::horse;
namespace {
constexpr float kTick = 1.f / 120;
struct Turn { float t; Gait gait; float speed, turn; };
struct Lesson {
  const char* name;
  float secs;
  std::vector<Turn> way;                 // what he is asked, from when on
  float fence = 0, at = 0;               // m high, and when he is let go at it
  float shove = 0;                       // m/s, every second and a half, from another side each time
  float rises = -1;                      // a rider: how far he stands in the stirrups. -1: none
  float slope = 0;                       // m up for each metre to the north
  float dives = 0;                       // rad/s that his nose goes down all at once, every second and a half
  phys::Footing on = phys::Footing::Turf;
  float wet = .3f;                       // 0 dry, 1 soaked
  float slides = 0;                      // s that a hoof finds no hold, every second and a half
  float phase = -1;                      // where in the stride he begins, below nought: where it suits him
};
void hill(const void* self, f32, f32 z, Turf& t) {
  const float s = *static_cast<const float*>(self);
  t.height = -s * z, t.normal = normalize(Vec3{0, 1, s});
}
std::vector<Lesson> gaits = {
    {"walk", 8, {{0, Gait::Walk, 1.7f, 0}}, 0, 0, .25f},
    {"trot in a turn", 8, {{0, Gait::Trot, 3, .2f}}, 0, 0, .25f},
    {"trot", 8, {{0, Gait::Trot, 4.2f, 0}}, 0, 0, .25f},
    {"slow canter", 8, {{0, Gait::Canter, 4.5f, 0}}, 0, 0, .25f},
    {"canter", 8, {{0, Gait::Canter, 5.8f, 0}}, 0, 0, .25f},
    {"canter in a turn", 8, {{0, Gait::Canter, 5.8f, .35f}}, 0, 0, .25f},
    {"canter, tight turn", 7, {{0, Gait::Canter, 5.5f, 0}, {1, Gait::Canter, 5.5f, .55f}}},
    {"canter, tighter still", 6, {{0, Gait::Canter, 6.3f, -.65f}}},
    {"canter, a turn against the clock", 7, {{0, Gait::Canter, 5.4f, .2f}, {1.2f, Gait::Canter, 5.4f, .8f}, {4, Gait::Canter, 5.8f, 0}}},
    {"the same to the left", 7, {{0, Gait::Canter, 5.8f, -.2f}, {1.5f, Gait::Canter, 5.2f, -.85f}, {4, Gait::Canter, 6, 0}}},
    {"trot, tight turn", 6, {{0, Gait::Trot, 3.3f, .8f}}},
    {"canter, one turn and the other", 8, {{0, Gait::Canter, 5.8f, .4f}, {3, Gait::Canter, 5.8f, 0}, {4, Gait::Canter, 5.8f, -.4f}}},
    {"fast canter", 8, {{0, Gait::Canter, 7, 0}}, 0, 0, .25f},
    {"canter downhill", 7, {{0, Gait::Canter, 6.4f, .1f}}, 0, 0, 0, -1, -.05f, .5f},
    {"canter uphill", 7, {{0, Gait::Canter, 6, -.1f}}, 0, 0, 0, -1, .05f, .5f},
    {"canter, stumbling", 8, {{0, Gait::Canter, 6.3f, .1f}}, 0, 0, 0, -1, 0, 1.2f},
    {"canter, slipping", 8, {{0, Gait::Canter, 6.2f, .5f}}, 0, 0, 0, -1, 0, 0, phys::Footing::Turf, .3f, .13f},
    {"canter, slipping, left", 8, {{0, Gait::Canter, 6.6f, -.4f}}, 0, 0, 0, -1, 0, 0, phys::Footing::Turf, .3f, .13f},
    {"walk and stop", 9, {{0, Gait::Halt, 0, 0}, {.5f, Gait::Walk, 1.6f, 0}, {4, Gait::Halt, 0, 0}}},
    {"trot and stop", 10, {{0, Gait::Halt, 0, 0}, {.5f, Gait::Trot, 3.4f, 0}, {4, Gait::Halt, 0, 0}}},
    {"canter off, stop", 12, {{0, Gait::Halt, 0, 0}, {.5f, Gait::Canter, 5.5f, 0}, {6, Gait::Halt, 0, 0}}},
    {"up and down again", 12, {{0, Gait::Trot, 3.4f, .15f}, {2, Gait::Canter, 6, -.2f}, {6, Gait::Canter, 4.6f, .2f}, {9, Gait::Trot, 3, 0}}}};
std::vector<Lesson> gallops = {
    {"gallop in a turn", 8, {{0, Gait::Gallop, 9, .1f}}, 0, 0, .25f},
    {"slow gallop", 8, {{0, Gait::Gallop, 9.5f, 0}}, 0, 0, .25f},
    {"gallop", 8, {{0, Gait::Gallop, 10.3f, 0}}, 0, 0, .25f},
    {"fast gallop", 8, {{0, Gait::Gallop, 11.3f, 0}}, 0, 0, .25f},
    {"gallop, tight turn", 8, {{0, Gait::Gallop, 9, 0}, {1, Gait::Gallop, 9, .35f}}, 0, 0, 0},
    {"gallop, tighter still", 6, {{0, Gait::Gallop, 9, .45f}}},
    {"gallop, tight turn, left", 8, {{0, Gait::Gallop, 10.5f, -.3f}}, 0, 0, 0},
    {"gallop downhill, turning", 8, {{0, Gait::Gallop, 9.5f, .15f}}, 0, 0, 0, -1, -.04f},
    {"gallop downhill", 8, {{0, Gait::Gallop, 10.5f, 0}}, 0, 0, 0, -1, -.05f, .5f},
    {"gallop uphill, left", 8, {{0, Gait::Gallop, 10, -.12f}}, 0, 0, 0, -1, .05f},
    {"gallop, stumbling", 8, {{0, Gait::Gallop, 9.5f, 0}}, 0, 0, 0, -1, 0, .8f},
    {"up to the gallop", 10, {{0, Gait::Canter, 6, -.2f}, {3, Gait::Gallop, 11, 0}}},
    {"down again", 8, {{0, Gait::Gallop, 10.5f, 0}, {2.5f, Gait::Canter, 5.5f, .15f}}}};
std::vector<Lesson> jumps = {
    {"0.7 m", 6, {{0, Gait::Canter, 5.2f, 0}}, .7f, 1.2f},      {"1.0 m", 6, {{0, Gait::Canter, 5.6f, 0}}, 1.0f, 1.2f},
    {"1.2 m", 6, {{0, Gait::Canter, 6, 0}}, 1.2f, 1.2f},        {"1.4 m", 6, {{0, Gait::Canter, 6.2f, 0}}, 1.4f, 1.2f},
    {"1.0 m, turning", 6, {{0, Gait::Canter, 5.6f, .15f}}, 1.0f, 1.2f}, {"1.2 m, turning left", 6, {{0, Gait::Canter, 6, -.1f}}, 1.2f, 1.2f},
    {"1.1 m, slow", 6, {{0, Gait::Canter, 4.8f, 0}}, 1.1f, 1.2f}, {"0.9 m, fast", 6, {{0, Gait::Canter, 6.5f, 0}}, .9f, 1.2f},
    {"1.0 m, later", 6, {{0, Gait::Canter, 5.6f, 0}}, 1.0f, 1.9f}, {"1.2 m, later", 6, {{0, Gait::Canter, 6, 0}}, 1.2f, 1.7f},
    {"1.4 m, later", 6, {{0, Gait::Canter, 6.2f, 0}}, 1.4f, 1.8f}, {"0.8 m, later", 6, {{0, Gait::Canter, 5.4f, 0}}, .8f, 1.6f}};
std::vector<Lesson> seats = {
    {"walk off and stop, sitting", 8, {{0, Gait::Halt, 0, 0}, {1, Gait::Walk, 1.6f, .1f}, {4.5f, Gait::Halt, 0, 0}}, 0, 0, 0, 0},
    {"walk, sitting", 7, {{0, Gait::Walk, 1.6f, .12f}}, 0, 0, 0, 0},
    {"walk, half seat", 7, {{0, Gait::Walk, 1.6f, -.12f}}, 0, 0, 0, .5f},
    {"trot and canter, sitting", 8, {{0, Gait::Trot, 3.4f, .12f}, {4, Gait::Canter, 5.2f, 0}}, 0, 0, 0, 0},
    {"trot and canter, half seat", 8, {{0, Gait::Trot, 3.4f, -.12f}, {4, Gait::Canter, 5.2f, 0}}, 0, 0, 0, .6f},
    {"trot, in the stirrups", 7, {{0, Gait::Trot, 3.4f, 0}}, 0, 0, 0, 1},
    {"canter and trot, half seat", 8, {{0, Gait::Canter, 5.5f, .12f}, {4, Gait::Trot, 3.2f, 0}}, 0, 0, 0, .5f},
    {"into the canter, sitting", 6, {{0, Gait::Canter, 5.2f, 0}}, 0, .1f, 0, .1f},
    {"into the canter", 6, {{0, Gait::Canter, 5.6f, 0}}, 0, .3f, 0, .4f},
    {"into a fast canter", 6, {{0, Gait::Canter, 6.5f, 0}}, 0, .5f, 0, .7f},
    {"canter, he stumbles", 5, {{0, Gait::Canter, 5.8f, .05f}}, 0, 0, 0, .5f, 0, 1.0f}, {"canter, he stumbles hard", 5, {{0, Gait::Canter, 6.2f, 0}}, 0, 0, 0, .6f, 0, 1.4f},
    {"gallop, he stumbles", 5, {{0, Gait::Gallop, 8.5f, -.05f}}, 0, 0, 0, .8f, 0, 1.0f}, {"gallop", 5, {{0, Gait::Gallop, 9.5f, 0}}, 0, 0, 0, .9f}};
std::vector<Lesson> pairs = {
    {"1.0 m with a rider", 6, {{0, Gait::Canter, 5.6f, 0}}, 1.0f, 1.2f, 0, .7f}, {"1.2 m with a rider", 6, {{0, Gait::Canter, 6, 0}}, 1.2f, 1.6f, 0, .7f},
    {"0.8 m with a rider", 6, {{0, Gait::Canter, 5.4f, .1f}}, .8f, 1.4f, 0, .7f}, {"1.3 m with a rider", 6, {{0, Gait::Canter, 6.1f, 0}}, 1.3f, 1.3f, 0, .7f}};

// Large numbers by their share. Small ones may also change their sign.
double other(double was, double x) { return std::fabs(was) > .06 ? was * std::exp(x) : was + .2 * x; }
struct Mark { double cost = 0; char words[300] = ""; };
Mark run(const Lesson& l, const Anatomy& a, const RiderAnatomy& ra, bool say) {
  static thread_local Body b;
  static thread_local Room room;
  static thread_local Rider r;
  static thread_local Work w;
  Mark m;
  Order o;
  Told t;
  Up up{r, ra, {}};
  const bool rides = l.rises >= 0;
  float speed = l.way[0].speed;
  o.wish.gait = l.way[0].gait, o.wish.speed = speed, o.turn = l.way[0].turn, o.wish.lead = o.turn < 0 ? -1 : 1;
  const auto run_ = [&] { return o.wish.gait == Gait::Gallop ? std::clamp((o.wish.speed - 7) / 6, 0.f, 1.f) : 0.f; };
  o.wish.run = run_();
  Treads treads;
  treads.lies(l.on, l.wet);
  o.phase = l.phase;
  const Ground ground = treads.under({l.slope != 0 ? hill : nullptr, &l.slope, {}});
  o.slope = l.slope * std::cos(o.yaw);
  if (o.wish.gait == Gait::Halt) place(b, a, 0, 0, 0, ground);
  else enter(room, b, a, o, 0, 0, ground);
  o.phase = -1;
  // Up on a horse that already goes.
  if (rides) for (int k = 0; k < int(l.at * 120); k++) step(room, b, a, o, ground, kTick);
  if (rides) up.seat.rises = l.rises, up.seat.lean = .05f + .5f * l.rises, mount(r, ra, a, b.state, up.seat);
  const int n = int(l.secs * 120);
  int i = 0, begun = 0;
  float most = 0, top = 0, took = 0, falls = 0, flew = 0, low[4] = {9, 9, 9, 9};
  Vec3 way{}, fence{};
  const char* why = "";
  bool down = false, off = false;
  double cost = 0;
  for (; i < n; i++) {
    const float s = float(i) * kTick;
    const Turn* now = &l.way[0];
    for (const Turn& x : l.way) if (x.t <= s) now = &x;
    speed += std::clamp(now->speed - speed, -3.5f * kTick, 2.5f * kTick);
    o.turn += std::clamp(now->turn - o.turn, -kTick, kTick), o.yaw += o.turn * kTick;
    o.wish.gait = now->gait, o.wish.speed = speed, o.wish.run = run_();
    if (l.shove > 0 && i % 180 == 90) {
      const float q = float(i / 180 % 4) * 1.57f + .5f;
      b.state.speed[0] += l.shove * std::sin(q), b.state.speed[2] += l.shove * std::cos(q);
    }
    for (int k = 0; k < 4; k++) if (b.hoof[k].down) treads.slick[k] = std::max(treads.slick[k] - kTick, 0.f);
    if (l.slides > 0 && i % 180 == 60) {
      constexpr int whose[4] = {kLeftHind, kRightHind, kLeftFore, kRightHind};
      treads.slick[whose[i / 180 % 4]] = l.slides;
    }
    if (l.dives > 0 && i % 180 == 130) {
      const Vec3 w = rotate(b.state.q, Vec3{1, 0, 0}) * -l.dives;
      for (int k = 0; k < 3; k++) b.state.speed[3 + k] += w[k];
    }
    o.slope = l.slope * std::cos(o.yaw);
    o.fence = {};
    if (l.fence > 0 && s > l.at && !begun) o.fence.high = l.fence, o.fence.ahead = .01f;
    const Air was = b.leap.part;
    step(room, b, a, o, ground, kTick, &t, rides ? &up : nullptr);
    const float nose = std::asin(std::clamp(rotate(b.state.q, {0, 0, -1}).y, -1.f, 1.f)), roll = std::asin(std::clamp(rotate(b.state.q, {1, 0, 0}).y, -1.f, 1.f));
    const float tip = -std::sin(std::atan2(o.wish.speed * o.turn, 9.81f)), v = std::hypot(t.goes.x, t.goes.z);
    float load = 0;
    for (const Hoof& h : b.hoof) load = std::max(load, h.load);
    most = std::max(most, load);
    if (!begun && b.leap.part == Air::Push) {
      begun = i, way = {std::sin(o.yaw), 0, -std::cos(o.yaw)};
      fence = t.centre + way * b.leap.far;
    }
    const bool flies = b.leap.part != Air::None;
    double c = 30 * (roll - tip) * (roll - tip) * (flies ? .3 : 1) + (load > 15000 ? (load - 15000) / 15000 : 0) + .8 * t.strain * (flies ? .3 : 1);
    if (!flies) {
      const float miss = std::hypot(t.goes.x - o.wish.speed * std::sin(o.yaw), t.goes.z + o.wish.speed * std::cos(o.yaw));
      const float climbs = std::atan(o.slope);
      c += .35 * std::max(0.f, miss - (l.way.size() > 1 || l.fence > 0 ? .4f : 0.f)) + 15 * (nose - climbs) * (nose - climbs) + .3 * std::min(t.off, 2.f);
      if (l.way.back().gait == Gait::Halt && s > l.secs - 1.5f && b.gait != Gait::Halt) c += .5;
    } else {
      place(a.model, b.state, w);
      top = std::max(top, t.centre.y);
      bool touches = false;
      for (const Hoof& h : b.hoof) touches |= h.down;
      if (b.leap.part == Air::Fly && !touches) flew += kTick;
      if (was == Air::Push && b.leap.part == Air::Fly) took = nose, cost += 4 * std::pow(nose - (.12f + .15f * l.fence), 2);
      if (was == Air::Fly && b.leap.part == Air::Land) falls = nose, cost += 4 * std::pow(nose + (.07f + .14f * l.fence), 2);
      for (u32 k = 0; k < kLegs; k++) {
        const Limb& x = a.leg[k];
        const Vec3 q = pointOn(w, x.first + x.count - 1u, (x.toe + x.heel) * .5f);
        if (std::fabs(dot(q - fence, way)) < .10f) low[k] = std::min(low[k], q.y);
      }
    }
    if (rides) {
      if (!r.on) { off = true; break; }
      static thread_local Work rw;
      place(ra.model, r.state, rw);
      const Vec3 q = rotateBack(b.state.q, r.state.p - b.state.p) - a.saddle, u = rotate(rw.q[kTrunk], {0, 1, 0});
      const float on = u.x * std::sin(o.yaw) - u.z * std::cos(o.yaw), side = u.x * std::cos(o.yaw) + u.z * std::sin(o.yaw);
      c += (flies ? .2 : 1) * (60 * q.x * q.x + 40 * std::pow(q.z + .02f, 2) + 30 * std::pow(std::max(0.f, std::fabs(q.y - .07f - .115f * l.rises) - .03f), 2) + 3 * std::pow(on - up.seat.lean, 2) + 3 * side * side);
      c += .3 * (!r.foot[0] + !r.foot[1]) + std::max(0.f, r.seat - 1900) / 3000 + std::max(0.f, r.bit[0] + r.bit[1] - 90) / 500;
    }
    cost += std::min(c, 3.) * kTick;
    const float high = b.state.p.y + l.slope * b.state.p.z;
    if (high < .8f || !(high < 3) || std::fabs(roll - tip) > .6f || std::fabs(nose) > .8f) {
      why = high < .8f ? "low" : std::fabs(roll - tip) > .6f ? "tipped to the side" : nose < 0 ? "over his nose" : "nose up", down = true;
      break;
    }
  }
  if (l.fence > 0) {
    float misses = begun ? 0 : 4;
    for (float x : low) misses += std::max(0.f, l.fence + .06f - (x > 8 ? 0 : x));
    // Four fifths of what real horses take from the last hind foot to the first forefoot, at least.
    cost += 5 * std::max(0.f, .30f + .16f * l.fence - flew);
    cost += 5 * misses + 8 * std::pow(std::max(0.f, top - std::max(l.fence + .55f, 1.42f)), 2);
  }
  cost += double(n - i) * kTick * 1.2 + (down ? 1 : 0) + (off ? 5 : 0);
  m.cost = std::min(cost, 20.);
  if (say) {
    int k = std::snprintf(m.words, sizeof m.words, "%s%s after %.1f s, %.1f m/s, most %.0f N", why, down ? " DOWN" : off ? "OFF" : "well", double(i) * kTick, std::hypot(t.goes.x, t.goes.z), double(most));
    if (l.fence > 0) std::snprintf(m.words + k, sizeof m.words - size_t(k), ", %.2f s in the air, middle to %.2f, hooves %.2f %.2f %.2f %.2f, nose %.0f and %.0f", double(flew), double(top), double(low[0]), double(low[1]), double(low[2]), double(low[3]), took * 57.3, falls * 57.3);
  }
  return m;
}

// From his side on to his breast. He has fallen once, and lies as he then lay.
bool wild = false;                       // other lessons in every round
constexpr int kLies = 132, kSomersaults = 72;  // from there on he has gone over a fixed fence
struct Hill { float grip = .9f, east = 0, south = 0; };
void slippery(const void* self, f32 x, f32 z, Turf& t) {
  const Hill& h = *static_cast<const Hill*>(self);
  t.grip = h.grip, t.height = h.east * x + h.south * z, t.normal = normalize(Vec3{-h.east, 1, -h.south});
}
Hill hillOf(int which) {
  std::mt19937 dice(unsigned(which) + 900);
  const auto any = [&](float a, float b) { return std::uniform_real_distribution<float>(a, b)(dice); };
  if (which < 8) return {};
  const float s = which % 3 ? .1f : 0;
  return {any(.6f, .9f), any(-s, s), any(-s, s)};
}
Mark rolls(const Anatomy& a, float side, bool all, bool say) {
  static thread_local Room room;
  // As he comes to lie after eight falls, four to each side, and after more by chance.
  struct Was { Gait gait; float speed, shove; int at; };
  static constexpr Was kFalls[8] = {{Gait::Halt, 0, 2.2f, 40}, {Gait::Trot, 3.4f, -2.8f, 63}, {Gait::Canter, 5.4f, 2.8f, 63}, {Gait::Walk, 1.6f, -3.4f, 40},
                                    {Gait::Halt, 0, -4, 63}, {Gait::Trot, 3.4f, 3.4f, 86}, {Gait::Canter, 5.4f, -3.4f, 40}, {Gait::Walk, 1.6f, 2.8f, 86}};
  const auto lying = [](int which) {
    std::mt19937 dice(static_cast<unsigned>(which));
    const auto any = [&](float a, float b) { return std::uniform_real_distribution<float>(a, b)(dice); };
    const Gait gaits_[4] = {Gait::Halt, Gait::Walk, Gait::Trot, Gait::Canter};
    const float speeds[4] = {0, 1.6f, 3.4f, 5.4f};
    const int g = which % 4;
    const Was x = which < 8 ? kFalls[which] : Was{gaits_[g], speeds[g] * any(.9f, 1.1f), (which / 4 % 2 ? 1.f : -1.f) * any(2.4f, 4.2f), int(any(30, 100))};
    const Anatomy& a = warmblood();
    const Hill hill = hillOf(which);
    Body b;
    Order o;
    if (which >= kSomersaults) {
      const float high = any(.8f, 1.2f);
      o.wish.gait = Gait::Canter, o.wish.speed = any(5, 7), o.wish.lead = which % 2 ? 1 : -1;
      enter(room, b, a, o, 0, 0, {});
      const int from = int(any(60, 140)), late = int(any(4, 26));
      int flies = 0;
      for (int i = 0; i < 600 && flies < late; i++) {
        o.fence = i > from && b.leap.part == Air::None ? Fence{high, .01f} : Fence{};
        step(room, b, a, o, {}, kTick);
        if (b.leap.part == Air::Fly) flies++;
      }
      State now = b.state;
      now.speed[2] *= any(.8f, .95f);
      take(b, a, now, (which / 2 % 2 ? 1.f : -1.f) * any(.8f, 2));
      now.p.y += hill.east * now.p.x + hill.south * now.p.z;
      const Block block[1] = {{{now.p.x, high * .5f + hill.east * now.p.x + hill.south * now.p.z, now.p.z - any(.7f, 1.2f)}, 0, {1.8f, high * .5f, any(.15f, .6f)}}};
      const Ground ground{slippery, &hill, block};
      for (int i = 0; i < 840; i++) o = {}, b.fall.rests = 99, step(room, b, a, o, ground, kTick);
      return b;
    }
    o.wish.gait = x.gait, o.wish.speed = x.speed;
    const Ground ground{slippery, &hill, {}};
    if (x.gait == Gait::Halt) place(b, a, 0, 0, 0, ground);
    else enter(room, b, a, o, 0, 0, ground);
    for (int i = 0; i < 700; i++) {
      if (i == x.at) b.state.speed[0] += x.shove, b.state.speed[5] -= .8f * x.shove;
      if (b.fall.part != Feet::On) o.wish = {}, b.fall.rests = 99;
      step(room, b, a, o, ground, kTick);
    }
    return b;
  };
  static_assert(offsetof(Anatomy, rising) == offsetof(Anatomy, rolling) + sizeof(Rolling));
  static const std::vector<Body> lies = [&] {
    std::vector<Body> all_;
    for (int k = 0; k < (wild ? kLies : 8); k++) all_.push_back(lying(k));
    return all_;
  }();
  Body b = lies[size_t(side)];
  Mark m;
  Order o;
  const Hill hill = hillOf(int(side));
  const Ground ground{slippery, &hill, {}};
  b.fall.rests = all ? 0.f : -1.f, b.fall.quiet = 1;
  double cost = 0;
  float up = 0, spin = 0;
  if (all) {
    int stood = 0;
    char way[80] = "";
    int at = std::snprintf(way, sizeof way, "%.1f ", double(rotate(b.state.q, {0, 1, 0}).y));
    Feet was = Feet::On;
    float most = 0, top = 0;
    for (int i = 0; i < 720; i++) {
      Told t;
      if (b.fall.part == Feet::Rises) o.yaw = b.fall.yaw;
      step(room, b, a, o, ground, kTick, &t);
      const float y = std::min(t.centre.y, 1.15f), u = rotate(b.state.q, {0, 1, 0}).y;
      if (i > 60) cost += (1.6 * std::pow(1.15 - y, 1.2) + .5 * (1 - u) * (b.fall.part == Feet::Rises ? 2 : 1) + (b.fall.part == Feet::On ? 0 : .3)) * kTick;
      cost += .1 * t.strain * kTick;
      if (b.fall.part != was && at < 60) was = b.fall.part, at += std::snprintf(way + at, sizeof way - size_t(at), "%c%.1f ", "OFLRU"[int(was)], i * double(kTick));
      stood = b.fall.part == Feet::On ? stood + 1 : 0, top = std::max(top, t.centre.y);
      for (const Hoof& h : b.hoof) most = std::max(most, h.load);
      if (i > 200 && (b.fall.part == Feet::Falls || b.fall.part == Feet::Lies)) {
        cost += 2.4 * (720 - i) * kTick;
        break;
      }
    }
    m.cost = cost + most / 60000;
    if (say) std::snprintf(m.words, sizeof m.words, "%s, middle at most at %.2f, on his feet for %.1f s, a hoof gave %.0f N, grip %.2f%s. %s", stood ? "up" : "DOWN", double(top), stood * double(kTick), double(most), double(hill.grip), side < kSomersaults ? "" : ", over a fence", way);
    return m;
  }
  for (int i = 0; i < 145; i++) {
    Told t;
    step(room, b, a, o, ground, kTick, &t);
    up = rotate(b.state.q, {0, 1, 0}).y, spin = length(Vec3{b.state.speed[3], b.state.speed[4], b.state.speed[5]});
    if (i > 105) cost += 3 * ((1 - up) * (1 - up) * 4 + .15 * std::min(spin, 3.f) + std::pow(rotate(b.state.q, {0, 0, -1}).y, 2)) * kTick;
    cost += .1 * t.strain * kTick;
  }
  m.cost = cost;
  if (say) std::snprintf(m.words, sizeof m.words, "in the end up %.2f, spin %.2f, high %.2f, he fell on side %.0f", double(up), double(spin), double(b.state.p.y), double(b.fall.side));
  return m;
}

// A lesson like this one, but never the same twice.
Lesson another(Lesson l, const std::string& what, std::mt19937& dice) {
  const auto any = [&](float a, float b) { return std::uniform_real_distribution<float>(a, b)(dice); };
  if (what == "roll" || what == "rise") l.at = std::floor(any(8, kLies - .1f));
  else if (l.fence > 0) {
    l.fence = any(.6f, 1.5f), l.at = any(1.1f, 2), l.secs = l.at + 3.6f;
    l.way[0].speed = any(4.7f, 6.6f), l.way[0].turn = any(-.2f, .2f);
  } else {
    const float by = any(.93f, 1.07f), aside = any(-.05f, .05f);
    for (Turn& t : l.way) t.speed *= by, t.turn += t.gait == Gait::Halt ? 0.f : aside;
    if (l.way[0].gait != Gait::Halt) l.phase = any(0, 1);
    l.slides *= any(.3f, 1.6f), l.shove *= any(0, 1.8f), l.slope *= any(-.3f, 1.4f), l.dives *= any(0, 1.6f);
    if (l.rises >= 0 && l.at > 0) l.at = any(0, 1.2f);
    if (l.rises >= 0) l.rises = std::clamp(l.rises + any(-.15f, .15f), 0.f, 1.f);
  }
  // What he will be ridden on: grass and the footing of a ring most of the time.
  using phys::Footing;
  constexpr Footing floors[10] = {Footing::Turf, Footing::Turf, Footing::Turf, Footing::Turf, Footing::Fibre, Footing::Fibre, Footing::Sand, Footing::Track, Footing::Gravel, Footing::Mud};
  l.on = floors[std::min(int(any(0, 10)), 9)], l.wet = l.on == Footing::Mud ? any(0, .2f) : any(0, .75f);
  return l;
}

struct Search {
  int n;
  double step;
  std::vector<double> mid, share, way, long_, wide;  // the middle, the weight of each winner, two paths, and how wide each axis is
  std::vector<std::vector<double>> C, axis;
  double many = 0, cs, ds, cc, c1, cm, usual;
  int rounds = 0;
  Search(int size, int good, double wide_) : n(size), step(wide_), mid(size_t(size), 0), way(mid), long_(mid), wide(size_t(size), 1), C(size_t(size), mid), axis(C) {
    double sum = 0, squares = 0;
    for (int i = 0; i < good; i++) share.push_back(std::log(good + .5) - std::log(i + 1.)), sum += share.back();
    for (double& w : share) w /= sum, squares += w * w;
    many = 1 / squares;
    for (size_t i = 0; i < mid.size(); i++) C[i][i] = axis[i][i] = 1;
    cs = (many + 2) / (n + many + 5), ds = 1 + 2 * std::max(0., std::sqrt((many - 1) / (n + 1)) - 1) + cs, cc = (4 + many / n) / (n + 4 + 2 * many / n);
    c1 = 2 / ((n + 1.3) * (n + 1.3) + many), cm = std::min(1 - c1, 2 * (many - 2 + 1 / many) / ((n + 2.) * (n + 2.) + many));
    usual = std::sqrt(n) * (1 - 1 / (4. * n) + 1 / (21. * n * n));
  }
  std::vector<double> at(const std::vector<double>& z) const {
    std::vector<double> x = mid;
    for (size_t i = 0; i < x.size(); i++) for (size_t j = 0; j < x.size(); j++) x[i] += step * axis[i][j] * wide[j] * z[j];
    return x;
  }
  void learn(const std::vector<std::vector<double>>& x) {
    const size_t m = mid.size();
    const std::vector<double> was = mid;
    std::vector<double> y(m, 0), white(m, 0);
    for (size_t i = 0; i < m; i++) {
      mid[i] = 0;
      for (size_t k = 0; k < x.size(); k++) mid[i] += share[k] * x[k][i];
      y[i] = (mid[i] - was[i]) / step;
    }
    for (size_t j = 0; j < m; j++) {
      double q = 0;
      for (size_t i = 0; i < m; i++) q += axis[i][j] * y[i];
      for (size_t i = 0; i < m; i++) white[i] += axis[i][j] * q / wide[j];
    }
    double far = 0;
    for (size_t i = 0; i < m; i++) way[i] = (1 - cs) * way[i] + std::sqrt(cs * (2 - cs) * many) * white[i], far += way[i] * way[i];
    far = std::sqrt(far);
    const bool goes = far / std::sqrt(1 - std::pow(1 - cs, 2 * (rounds + 1))) < (1.4 + 2 / (n + 1.)) * usual;
    for (size_t i = 0; i < m; i++) long_[i] = (1 - cc) * long_[i] + (goes ? std::sqrt(cc * (2 - cc) * many) * y[i] : 0);
    for (size_t i = 0; i < m; i++)
      for (size_t j = 0; j < m; j++) {
        double s = 0;
        for (size_t k = 0; k < x.size(); k++) s += share[k] * (x[k][i] - was[i]) * (x[k][j] - was[j]) / (step * step);
        C[i][j] = (1 - c1 - cm + (goes ? 0 : c1 * cc * (2 - cc))) * C[i][j] + c1 * long_[i] * long_[j] + cm * s;
      }
    step *= std::exp(std::min(1., cs / ds * (far / usual - 1)));
    step = std::min(step, .12);  // a run of bad luck is no reason to try everything
    if (++rounds % 3 == 0) turn();
  }
  // The axes of C: Jacobi.
  void turn() {
    const size_t m = mid.size();
    std::vector<std::vector<double>> a = C;
    for (size_t i = 0; i < m; i++) for (size_t j = 0; j < m; j++) axis[i][j] = i == j;
    for (int sweep = 0; sweep < 12; sweep++) {
      double off = 0;
      for (size_t p = 0; p < m; p++)
        for (size_t q = p + 1; q < m; q++) {
          off += a[p][q] * a[p][q];
          if (std::fabs(a[p][q]) < 1e-14) continue;
          const double th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (th < 0 ? -1 : 1) / (std::fabs(th) + std::sqrt(th * th + 1)), c = 1 / std::sqrt(t * t + 1), s = t * c;
          for (size_t k = 0; k < m; k++) { const double u = a[k][p], v = a[k][q]; a[k][p] = c * u - s * v, a[k][q] = s * u + c * v; }
          for (size_t k = 0; k < m; k++) { const double u = a[p][k], v = a[q][k]; a[p][k] = c * u - s * v, a[q][k] = s * u + c * v; }
          for (size_t k = 0; k < m; k++) { const double u = axis[k][p], v = axis[k][q]; axis[k][p] = c * u - s * v, axis[k][q] = s * u + c * v; }
        }
      if (off < 1e-16) break;
    }
    for (size_t i = 0; i < m; i++) wide[i] = std::sqrt(std::max(a[i][i], 1e-12));
  }
};
}  // namespace

int main(int n, char** v) {
  if (n < 3) return std::puts("learn both|gaits|gallop|jumps|seat|pairs file rounds spread seed"), 1;
  const std::string what = v[1];
  std::vector<Lesson> sides = {{"stood, softly, right", 0, {}, 0, 0}, {"trot, left", 0, {}, 0, 1}, {"canter, right", 0, {}, 0, 2}, {"walk, left", 0, {}, 0, 3},
                               {"stood, hard, left", 0, {}, 0, 4}, {"trot, right", 0, {}, 0, 5}, {"canter, left", 0, {}, 0, 6}, {"walk, right", 0, {}, 0, 7}};
  std::vector<Lesson> lessons = what == "gaits" ? gaits : what == "gallop" ? gallops : what == "jumps" ? jumps : what == "seat" ? seats : what == "roll" || what == "rise" ? sides : pairs;
  if (what == "seat") lessons.insert(lessons.end(), pairs.begin(), pairs.end());
  if (what == "both") lessons = gaits, lessons.insert(lessons.end(), jumps.begin(), jumps.end());
  static Anatomy horse = warmblood();
  static RiderAnatomy rider = usualRider();
  const auto rowOf = [&](Anatomy& h, RiderAnatomy& r) {
    return what == "gaits" || what == "both" ? &h.habits.upFirm : what == "gallop" ? h.gallop.row : what == "seat" ? &r.hold.firm : what == "roll" ? h.rolling.when : what == "rise" ? h.rising.when : &h.jumping.way;
  };
  float* const row = rowOf(horse, rider);
  wild = n > 7 && std::string(v[7]) == "wild";
  const int size = int((what == "gaits" || what == "gallop" ? sizeof(Habits) : what == "seat" ? sizeof(Sitting) : what == "roll" ? sizeof(Rolling) : what == "rise" ? sizeof(Rising) : what == "both" ? sizeof(Habits) + sizeof(Jumping) : sizeof(Jumping)) / sizeof(float));
  // Between the rows of gaits and jumps lies that of the gallop.
  static_assert(offsetof(Anatomy, jumping) == offsetof(Anatomy, habits) + sizeof(Habits) + sizeof(Galloping));
  const auto to = [&](int i) { return what == "both" && i >= int(sizeof(Habits) / sizeof(float)) ? i + int(sizeof(Galloping) / sizeof(float)) : i; };
  if (FILE* f = std::fopen(v[2], "r")) {
    for (int i = 0; i < size; i++) if (std::fscanf(f, "%f", row + to(i)) != 1) break;
    std::fclose(f);
  }
  std::vector<float> base;
  for (int i = 0; i < size; i++) base.push_back(row[to(i)]);
  const int rounds = n > 3 ? std::atoi(v[3]) : 0, tries = std::max(n > 6 ? std::atoi(v[6]) : 20, 8), good = tries / 2;
  std::mt19937 dice(n > 5 ? u32(std::atoi(v[5])) : 1);
  std::normal_distribution<double> bell;
  const auto put = [&](float* own, const std::vector<double>& x, bool into) {
    for (int i = 0; i < size; i++) own[into ? to(i) : i] = float(other(base[size_t(i)], x[size_t(i)]));
  };
  Search search(size, good, n > 4 ? std::atof(v[4]) : .1);
  double best = 1e9, usual_ = 0;
  // What each row costs in all these lessons together.
  const auto judge = [&](const std::vector<std::vector<double>>& x, const std::vector<Lesson>& in) {
    std::vector<std::atomic<double>> sum(x.size());
    std::atomic<int> next{0};
    const auto work = [&] {
      static thread_local Anatomy h;
      static thread_local RiderAnatomy r;
      for (int j; (j = next++) < int(x.size() * in.size());) {
        const size_t k = size_t(j) / in.size(), c = size_t(j) % in.size();
        h = horse, r = rider;
        put(rowOf(h, r), x[k], true);
        sum[k] += (what == "roll" || what == "rise" ? rolls(h, in[c].at, what == "rise", false) : run(in[c], h, r, false)).cost;
      }
    };
    std::vector<std::thread> hands;
    for (int k = 0; k < 4; k++) hands.emplace_back(work);
    for (std::thread& h : hands) h.join();
    return std::vector<double>(sum.begin(), sum.end());
  };
  const auto save = [&](const std::vector<double>& x) {
    std::vector<float> own(static_cast<size_t>(size));
    put(own.data(), x, false);
    if (FILE* f = std::fopen(v[2], "w")) {
      for (float q : own) std::fprintf(f, "%.9g ", double(q));
      std::fclose(f);
    }
  };
  // Among lessons that change nobody is the best once and for all. So the middle of the search takes an examination now and
  // then, always the same one and a long one. Who does not get better in it goes back to where he was best, and looks around nearer to that.
  std::vector<Lesson> examination;
  std::mt19937 fixed(5);
  if (wild)
    for (int k = 0; k < 10; k++) for (const Lesson& l : lessons) examination.push_back(another(l, what, fixed));
  std::vector<double> best_(size_t(size), 0);
  int worse = 0;
  double wide = n > 4 ? std::atof(v[4]) : .1;
  if (wild) best = judge({best_}, examination)[0] / 10, std::printf("examination: %.2f\n", best);
  for (int round = 0; round < rounds; round++) {
    std::vector<std::vector<double>> z(size_t(tries), std::vector<double>(size_t(size), 0)), x(static_cast<size_t>(tries));
    for (int k = 0; k < tries; k++) {
      if (round || k) for (double& q : z[size_t(k)]) q = bell(dice);
      x[size_t(k)] = search.at(z[size_t(k)]);
    }
    if (wild) for (Lesson& l : lessons) l = another(l, what, dice);
    // Of a long list a dozen each time: more rounds teach more than long ones.
    std::vector<Lesson> today = lessons;
    if (wild && today.size() > 14) std::shuffle(today.begin(), today.end(), dice), today.resize(12);
    const std::vector<double> costs = judge(x, today);
    std::vector<std::pair<double, int>> order;
    for (int k = 0; k < tries; k++) order.push_back({costs[size_t(k)], k});
    std::sort(order.begin(), order.end());
    double all_ = 0;
    for (const auto& q : order) all_ += q.first / tries;
    usual_ = round ? .9 * usual_ + .1 * all_ : all_;
    if (!wild && order[0].first < best) {
      best = order[0].first;
      save(x[size_t(order[0].second)]);
    }
    std::vector<std::vector<double>> winners;
    for (int k = 0; k < good; k++) winners.push_back(x[size_t(order[size_t(k)].second)]);
    search.learn(winners);
    if (wild && round % 4 == 3) {
      const double now = judge({search.mid}, examination)[0] / 10;
      if (now < best) best = now, best_ = search.mid, save(best_), worse = 0;
      else if (++worse >= 5) wide = std::max(wide * .7, .015), search = Search(size, good, wide), search.mid = best_, worse = 0;
    }
    if (round % 5 == 0 || round + 1 == rounds) std::printf("%d: usual %.2f, best %.3f, now %.3f to %.3f, step %.3f\n", round, usual_, best, order[0].first, order[size_t(good)].first, search.step), std::fflush(stdout);
  }
  if (rounds) return 0;
  double sum = 0;
  // With `wild` all of the examination, one line each.
  if (wild) lessons = examination;
  for (const Lesson& l : lessons) {
    const Mark m = what == "roll" || what == "rise" ? rolls(horse, l.at, what == "rise", true) : run(l, horse, rider, true);
    std::printf("%7.3f  %-28s %s\n", m.cost, l.name, m.words), sum += m.cost;
  }
  std::printf("%7.3f\n", sum);
}
