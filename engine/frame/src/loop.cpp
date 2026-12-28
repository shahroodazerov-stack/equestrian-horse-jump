#include "frame/loop.h"
#include "core/profile.h"
#include "core/scalar.h"

namespace eq::frame {
void Loop::addRaw(const char* name, Phase phase, const Access& access, void* who, Fn fn) {
  for (const System& s : systems_) EQ_CHECK(std::strcmp(s.name, name), "two systems with one name");
  EQ_CHECK(systems_.push({name, phase, true, 0, access, who, fn}), "too many systems");
  sorted_ = false;
}
void Loop::enable(const char* name, bool on) {
  for (System& s : systems_)
    if (!std::strcmp(s.name, name)) {
      s.on = on;
      return;
    }
  EQ_CHECK(false, "no system with this name");
}
void Loop::sortIntoWaves() {
  if (sorted_) return;
  sorted_ = true;
  order_.clear();
  for (u32 i = 0; i < systems_.count; i++) {
    System& s = systems_[i];
    s.wave = 0;
    for (u32 j = 0; j < i; j++) {
      const System& o = systems_[j];
      if (o.phase == s.phase && o.access.conflicts(s.access)) s.wave = max(s.wave, o.wave + 1);
    }
    order_.push(u8(i));
  }
  sort(order_.span(), [&](u8 a, u8 b) {
    const System &x = systems_[a], &y = systems_[b];
    return x.phase != y.phase ? x.phase < y.phase : x.wave != y.wave ? x.wave < y.wave : a < b;
  });
}
u32 Loop::waveOf(const char* name) {
  sortIntoWaves();
  for (const System& s : systems_)
    if (!std::strcmp(s.name, name)) return s.wave;
  return ~u32(0);
}
void Loop::run(Phase from, Phase to, const Tick& t) {
  sortIntoWaves();
  for (u32 i = 0; i < order_.count;) {
    const System& first = systems_[order_[i]];
    u32 n = 1;
    while (i + n < order_.count && systems_[order_[i + n]].phase == first.phase && systems_[order_[i + n]].wave == first.wave) n++;
    if (first.phase >= from && first.phase <= to) {
      const auto one = [&](u32 k) {
        const System& s = systems_[order_[i + k]];
        if (!s.on) return;
        profile::detail::Scope scope(s.name);
        s.fn(s.who, t);
      };
      if (n == 1) one(0);
      else jobs::parallelFor(n, 1, [&](u32 b, u32 e, u32) { for (u32 k = b; k < e; k++) one(k); });
    }
    i += n;
  }
}
void Loop::step() {
  number_++;
  run(Phase::Input, Phase::Events, {number_, dt_, 1});
}
void Loop::picture(f32 seconds) { run(Phase::Pose, Phase::Submit, {number_, seconds, between()}); }
u32 Loop::advance(f64 seconds, FunctionRef<void(const Tick&)> beforeStep) {
  // Counted in f64 and in seconds, so that hours of play lose nothing.
  const f64 dt = 1. / f64(rate_);
  left_ += seconds > 0 ? seconds : 0;
  u32 n = 0;
  for (; left_ >= dt && n < most_; n++) {
    left_ -= dt;
    if (beforeStep) beforeStep({number_ + 1, dt_, 1});
    step();
  }
  if (left_ >= dt) {
    const f64 whole = floor(left_ / dt) * dt;
    left_ = max(0., left_ - whole), dropped_ += whole;
  }
  picture(f32(seconds));
  return n;
}
}  // namespace eq::frame
