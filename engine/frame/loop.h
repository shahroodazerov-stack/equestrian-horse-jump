// The heartbeat. A simulation step is always the same length, however long a
// picture takes, and a picture is drawn between the last two steps. Whoever
// takes part says what he reads and what he writes, and the loop finds out who
// may work at the same time:
//
//   loop.add("horse.muscles", Phase::Drive, reads<Contacts>() | writes<Forces>(), &horse, [](Horse& h, const Tick& t) { ... });
//
// Two that touch the same thing, one of them writing, go one after the other in
// the order in which they were added. So the answer is the same on one core and
// on sixteen, and it does not depend on luck.
#pragma once
#include "core/containers.h"
#include "core/jobs.h"
#include "core/name.h"

namespace eq::frame {
enum class Phase : u8 {
  Input, Think, Drive, Collide, Solve, Resolve, Events, // of a step
  Pose, Cloth, Visible, Submit,                         // of a picture
  Count
};
constexpr bool ofStep(Phase p) { return p <= Phase::Events; }

struct Tick {
  u64 number;  // of the step, from 1. In a picture: of the last step
  f32 dt;      // seconds of a step, or since the last picture
  f32 between; // in a picture: 0 is the step before the last one, 1 the last one
};

// What a system touches, as marks of the types that it names. At most 64 different ones in one loop.
class Access {
 public:
  static constexpr u32 kMost = 24;
  const void* key[kMost];
  bool write[kMost];
  u32 count = 0;
  void add(const void* k, bool w) {
    EQ_CHECK(count < kMost, "a system that touches this much is several systems");
    key[count] = k, write[count++] = w;
  }
  friend Access operator|(Access a, const Access& b) {
    for (u32 i = 0; i < b.count; i++) a.add(b.key[i], b.write[i]);
    return a;
  }
  bool conflicts(const Access& o) const {
    for (u32 i = 0; i < count; i++)
      for (u32 j = 0; j < o.count; j++)
        if (key[i] == o.key[j] && (write[i] || o.write[j])) return true;
    return false;
  }
};
namespace detail {
template <class T> inline const char mark = 0;
}
template <class... T> Access reads() {
  Access a;
  (a.add(&detail::mark<T>, false), ...);
  return a;
}
template <class... T> Access writes() {
  Access a;
  (a.add(&detail::mark<T>, true), ...);
  return a;
}

class Loop {
 public:
  static constexpr u32 kSystems = 128;
  explicit Loop(f32 stepsPerSecond = 120, u32 mostSteps = 8) : dt_(1 / stepsPerSecond), rate_(stepsPerSecond), most_(mostSteps) {}

  // `name` is a literal: the profiler keeps its address.
  template <class T, class F> void add(const char* name, Phase phase, const Access& access, T* who, F) {
    static_assert(std::is_empty_v<F>, "what it needs it gets from `who`, so that a snapshot knows of it");
    addRaw(name, phase, access, who, [](void* w, const Tick& t) { F{}(*static_cast<T*>(w), t); });
  }
  using Fn = void (*)(void* who, const Tick& t);
  void addRaw(const char* name, Phase phase, const Access& access, void* who, Fn fn);
  void enable(const char* name, bool on);

  // As many steps as the time wants, and then one picture. If the machine is so
  // slow that more than `mostSteps` would be needed, the rest is dropped and the
  // game runs slower instead of falling further behind. Returns the steps.
  u32 advance(f64 seconds, FunctionRef<void(const Tick&)> beforeStep = {});
  void step();                       // one step, for replays and tests
  void picture(f32 seconds);         // one picture, at `between`
  u64 number() const { return number_; }
  void setNumber(u64 n) { number_ = n; } // after a snapshot was put back
  f32 dt() const { return dt_; }
  f32 between() const { return f32(left_ * f64(rate_)); }
  f64 dropped() const { return dropped_; } // seconds that were never simulated

  // Which wave of its phase a system is in, for tests and for looking at it.
  u32 waveOf(const char* name);

 private:
  struct System {
    const char* name;
    Phase phase;
    bool on;
    u32 wave;
    Access access;
    void* who;
    Fn fn;
  };
  void sortIntoWaves();
  void run(Phase from, Phase to, const Tick& t);
  FixedArray<System, kSystems> systems_;
  FixedArray<u8, kSystems> order_; // by phase, then wave, then the order of adding
  bool sorted_ = false;
  f32 dt_, rate_;
  u32 most_;
  f64 left_ = 0, dropped_ = 0;
  u64 number_ = 0;
};
}  // namespace eq::frame
