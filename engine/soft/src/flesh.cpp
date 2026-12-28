#include "soft/flesh.h"
#include "core/profile.h"

namespace eq::soft {
static constexpr f32 kOnTheWay = .15f; // seconds, more than any lump is late
void Flesh::step(f64 seconds, const Mat4& world, const Mat4* joint) {
  EQ_PROFILE("soft: flesh");
  const f64 gone = seconds - was_;
  if (gone == 0) return;
  was_ = seconds;
  const bool follows = gone > 0 && gone < .12;
  const f32 dt = f32(gone);
  const Vec3 right = eq::normalize(world.c[2].xyz(), {0, 0, 1});
  const auto place = [&](f32 bone, Vec3 at) { return mulPoint(world, mulPoint(joint[int(bone)], at)); };
  Vec3 sole_[4];
  for (int i = 0; i < 4; i++) sole_[i] = foot[i] < 0 ? Vec3() : place(f32(foot[i]), sole[i]);
  if (!follows) {
    // What script worked out for this moment is what it starts with.
    for (int k = 0; k < count; k++) swing_[k] = {place(lump[k].bone, lump[k].at), {}, out[2 * k], out[2 * k + 1], 0, 0};
    for (int i = 0; i < 4; i++) {
      footWas_[i] = sole_[i], fell_[i] = fellBefore_[i] = 0;
      for (Blow& b : blow_[i]) b = {};
    }
    seen_ = 0;
    return;
  }
  seen_++;
  for (int i = 0; i < 4; i++) {
    if (foot[i] < 0) continue;
    // The ground may come between two pictures, and then one of them shows half the speed. So a hoof is held against the faster of its last two.
    const f32 falls = -(sole_[i].y - footWas_[i].y) / dt, top = max(fell_[i], fellBefore_[i]), lost = seen_ > 2 ? top - max(0.f, falls) : 0;
    fellBefore_[i] = fell_[i], fell_[i] = falls, footWas_[i] = sole_[i];
    // On the way through the air a foot loses its speed little by little, on the ground at once.
    if (lost > .35f && falls < .3f * top) {
      Blow* free = &blow_[i][0];
      for (Blow& b : blow_[i])
        if (b.hard < free->hard) free = &b;
      *free = {kOnTheWay, min(lost, 6.f)}; // it lasts until the farthest lump has had it
      fell_[i] = fellBefore_[i] = max(0.f, falls);
    }
  }
  const int steps = clamp(int(dt * 480 + .5f), 1, 48);
  const f32 h = dt / f32(steps);
  for (int k = 0; k < count; k++) {
    const Lump& l = lump[k];
    Swing& s = swing_[k];
    const Vec3 at = place(l.bone, l.at), pace = (at - s.was) / dt, more = seen_ > 1 ? pace - s.pace : Vec3();
    s.was = at, s.pace = pace;
    // Somebody set him down elsewhere, or a picture stood still: nothing of his that weighs a thing speeds up by more than this.
    const f32 far = length(more), share = min(1.f, 60 * dt / max(far, 1e-6f)) / f32(steps);
    const f32 up = -more.y * share * l.up, side = -dot(more, right) * share * l.side;
    const f32 q = 2 * kPi * l.hertz, c = 2 * l.damp * q, one = 1 / (1 + h * c + h * h * q * q);
    // Each blow comes once, in the step it falls into, however the pictures cut the time.
    f32 blow[48] = {};
    for (int i = 0; i < 4; i++)
      for (const Blow& b : blow_[i]) {
        const f32 from = kOnTheWay - b.left, to = kOnTheWay - (b.left - dt);
        if (b.hard > 0 && l.late >= from && l.late < to) blow[min(int((l.late - from) / h), steps - 1)] += b.hard * l.blow[i];
      }
    for (int n = 0; n < steps; n++) {
      s.upPace = (s.upPace + up - blow[n] - h * q * q * s.up) * one, s.sidePace = (s.sidePace + side - h * q * q * s.side) * one;
      s.up += s.upPace * h, s.side += s.sidePace * h;
    }
    // The skin holds it: the farther, the harder.
    out[2 * k] = l.most * tanh(s.up / l.most), out[2 * k + 1] = l.most * tanh(s.side / l.most);
  }
  for (auto& foot_ : blow_)
    for (Blow& b : foot_)
      if (b.hard > 0 && (b.left -= dt) <= 0) b = {};
}
} // namespace eq::soft
