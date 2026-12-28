#include "horse/gait.h"

namespace eq::horse {
namespace {
EQ_INLINE f32 wrap(f32 u) { return u - floor(u); }
}  // namespace

Pace paceOf(const Wish& w, f32 size) {
  Pace p;
  p.gait = w.gait;
  p.speed = w.speed;
  const f32 v = abs(w.speed), carried = clamp((w.spring - .25f) / .45f, 0.f, 1.f), run = clamp(w.run, 0.f, 1.f);
  const bool canter = w.gait == Gait::Canter || w.gait == Gait::Gallop;
  f32 rate = 0, stay[2] = {1, 1}, lift[2] = {.1f, .1f};
  switch (w.gait) {
    case Gait::Halt: break;
    case Gait::Walk:
    case Gait::Back:
      rate = .62f + .22f * v, stay[0] = stay[1] = .64f - .02f * v, lift[0] = .09f, lift[1] = .13f;
      break;
    case Gait::Trot:
      rate = 1.18f + .055f * v - .10f * carried;
      stay[0] = stay[1] = clamp(.50f - .024f * v, .30f, .47f) - .02f * carried;
      lift[0] = .13f + .008f * v + .05f * carried, lift[1] = .17f + .012f * v + .06f * carried;
      break;
    case Gait::Canter:
    case Gait::Gallop:
      rate = 1.42f + .052f * v - .06f * carried;
      stay[0] = clamp(1.2f * rate / max(v, 1.f), .15f, .44f), stay[1] = .96f * stay[0];  // about 1.2 m of the way, at any speed
      lift[0] = .15f + .012f * v, lift[1] = .20f + .014f * v;
      break;
  }
  p.rate = w.rate > 0 ? w.rate : rate / sqrt(size);
  p.track = (canter ? lerp(.12f, .08f, clamp(v / 14, 0.f, 1.f)) : w.gait == Gait::Halt ? .16f : .13f) * size;
  // Where the feet stand so that he does not tip over: the share of each end times its distance.
  const f32 rear = clamp(w.rear, .30f, .62f), base = (w.gait == Gait::Halt ? 1.40f : 1.34f) * size;
  for (u32 k = 0; k < kLegs; k++) {
    const bool fore = isFore(k), right = sideOf(k) > 0;
    f32 at = 0;
    switch (w.gait) {
      case Gait::Halt: break;
      case Gait::Walk: at = right ? (fore ? .75f : .5f) : (fore ? .25f : 0.f); break;
      case Gait::Back: at = fore == right ? .5f : 0.f; break;  // in diagonal pairs, as in a trot without its flight
      case Gait::Trot: at = fore == right ? 0.f : .5f; break;
      default: {
        const bool out = right == (w.lead < 0);
        at = fore ? (out ? .24f + .13f * run : .45f + .09f * run) : (out ? 0.f : .21f - .04f * run);
      }
    }
    p.lands[k] = at, p.stays[k] = stay[fore];
    p.lift[k] = lift[fore] * size;
    const f32 share = .5f * (fore ? 1 - rear : rear);
    p.bears[k] = w.gait == Gait::Halt ? share : share / (stay[fore] * (2 / kPi));
    p.under[k] = (fore ? base * rear : -base * (1 - rear)) - (p.rate > 0 ? .125f * kEarly * p.speed * p.stays[k] / p.rate : 0.f);
    p.drives[k] = w.gait == Gait::Halt ? 0.f : (fore ? -.045f / (1 - rear) : .045f / rear) * (w.speed < 0 ? -1.f : 1.f) * smoothstep(.5f, 4.f, v);
  }
  return p;
}

f32 standing(const Pace& p, u32 leg, f32 phase) {
  if (p.gait == Gait::Halt) return .5f;
  const f32 u = wrap(phase - p.lands[leg]);
  return u < p.stays[leg] ? u / p.stays[leg] : -1.f;
}
f32 swinging(const Pace& p, u32 leg, f32 phase) {
  if (p.gait == Gait::Halt) return -1;
  const f32 u = wrap(phase - p.lands[leg]);
  return u < p.stays[leg] ? -1.f : (u - p.stays[leg]) / (1 - p.stays[leg]);
}

void Orbit::work(const Pace& p, f32 mass, f32 pitchInertia, f32 tall, f32 inward) {
  if (p.rate <= 0) {
    for (Part& x : part_) x = {};
    lifts = drives = noses = 0;
    return;
  }
  const f32 T = 1 / p.rate, dt = T / f32(kParts), g = kGravity;
  for (u32 i = 0; i < kParts; i++) {
    f32 up = 0, turn = 0, on = 0;
    for (u32 k = 0; k < kLegs; k++) {
      const f32 s = standing(p, k, (f32(i) + .5f) / f32(kParts));
      if (s < 0) continue;
      const f32 f = p.bears[k] * bearing(s), way = p.speed * T * p.stays[k] * (.5f - s);
      // The push goes past his middle a little behind it when the foot is ahead: it holds first and drives then.
      const f32 h = f * (p.drives[k] - inward * way / tall);
      up += f, on += h, turn += f * (p.under[k] + way) + h * tall;
    }
    part_[i].rises = up * g, part_[i].ahead = on * g, part_[i].spins = turn * mass * g / pitchInertia;
  }
  // Twice over the stride, and each time without what would be left at its end.
  const auto close = [&](f32 Part::*from, f32 Part::*to) -> f32 {
    f32 mean = 0, at = 0, sum = 0;
    for (u32 i = 0; i < kParts; i++) mean += part_[i].*from;
    mean /= f32(kParts);
    for (u32 i = 0; i < kParts; i++) {
      part_[i].*from -= mean;
      at += .5f * dt * part_[i].*from;
      part_[i].*to = at, sum += at;
      at += .5f * dt * part_[i].*from;
    }
    sum /= f32(kParts);
    for (u32 i = 0; i < kParts; i++) part_[i].*to -= sum;
    return mean;
  };
  lifts = close(&Part::rises, &Part::climbs) - g, close(&Part::climbs, &Part::up);
  noses = close(&Part::spins, &Part::turns), close(&Part::turns, &Part::pitch);
  f32 mean = 0;
  for (u32 i = 0; i < kParts; i++) mean += part_[i].ahead;
  drives = mean / f32(kParts);
  for (u32 i = 0; i < kParts; i++) part_[i].ahead -= drives;
  part_[kParts] = part_[0];
}
Swing Orbit::at(f32 phase) const {
  const f32 u = wrap(phase - .5f / f32(kParts)) * f32(kParts);
  const u32 i = min(u32(u), kParts - 1);
  const f32 t = u - f32(i);
  const Part &a = part_[i], &b = part_[i + 1];
  return {lerp(a.up, b.up, t), lerp(a.climbs, b.climbs, t), lerp(a.rises, b.rises, t), lerp(a.pitch, b.pitch, t), lerp(a.turns, b.turns, t), lerp(a.spins, b.spins, t), lerp(a.ahead, b.ahead, t)};
}
}  // namespace eq::horse
