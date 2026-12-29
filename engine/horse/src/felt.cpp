#include "horse/felt.h"
#include "horse/anatomy.h"

// 57 % of his weight is on his forelegs, at the halt and up to the canter: Witte, Knill and Wilson 2004 and a study of the Royal Veterinary College
// at 11.4 m/s, whose summaries were read. In the canter the leg that comes down first after the air has about one and a half times his weight on it.
// Reins: 5 N in the mean at the walk, 6 at the trot, about 15 at the canter with a soft hand, in a review by Clayton, Egenvall and others, 2021
// (PMC8532849), and the most of it in the canter just before the leg stands upright. What somebody who takes hold has in them is a guess.
namespace eq::horse {
namespace {
constexpr f32 kFront = .57f;                 // of his weight, on both forelegs as he stands
constexpr f32 kSaddle = .1f;                 // m that the rider sits ahead of the middle of his trunk
constexpr f32 kLong = 1.3f, kBetween = 1.35f; // m: how long a leg is that swings, and from his hind feet to his forefeet
constexpr f32 kMost = 5;                     // of his weight, all legs together
constexpr f32 kTakes = .05f;                 // s until a foot that comes down has its share
constexpr f32 kKeeps = .08f;                 // of the most that it bears, as long as it stands at all
constexpr f32 kMean = 1.1f;                  // 1/s: over a stride or two
constexpr f32 kSmooth = 75;                  // 1/s, twice: 25 ms late. Without it every place where the riding goes from one curve over to another would be a knock
constexpr f32 kWalks = 1.2f;                 // m/s from which on a leg rolls over its foot
constexpr f32 kLight = 3, kFirm = 20, kHard = 90;  // N in a rein that only hangs, and more with how much is taken, and with its square
f32 follows(f32 (&f)[2], f32 to, f32 by) { return f[0] += (to - f[0]) * by, f[1] += (f[0] - f[1]) * by; }
void rests(Feels& f, const Drawn& d) {
  const f32 seat = d.high + kSaddle * sin(d.pitch);
  f.high[0] = f.high[1] = seat, f.mean = seat - d.ground, f.pitch[0] = f.pitch[1] = f.level = d.pitch, f.speed = d.speed, f.goes = 0;
  f.bears[0] = f.bears[1] = 1, f.pushes[0] = f.pushes[1] = f.tips[0] = f.tips[1] = 0;
}
}  // namespace

void feels(Feels& f, const Drawn& d, f32 dt) {
  const f32 seat = d.high + kSaddle * sin(d.pitch), by = min(kSmooth * dt, 1.f), slow = kMean * dt;
  if (f.ticks < 2 || abs(seat - f.high[0]) > .25f) rests(f, d);  // he has been put somewhere else
  f.ticks++;
  // The saddle, and what bears the whole of him: the middle of his trunk, without the way that the seat goes round it.
  const f32 rises = (seat - f.high[0]) / dt, before = (f.high[0] - f.high[1]) / dt, nods = (d.pitch - f.pitch[0]) / dt, nodded = (f.pitch[0] - f.pitch[1]) / dt;
  const f32 up = clamp((rises - before) / dt, -2 * kGravity, 4 * kGravity), whole = up - kSaddle * (nods - nodded) / dt;
  const f32 quicker = clamp((d.speed - f.speed) / dt, -8.f, 8.f);
  f.high[1] = f.high[0], f.high[0] = seat, f.pitch[1] = f.pitch[0], f.pitch[0] = d.pitch, f.speed = d.speed;
  if (!d.over) f.mean += (seat - d.ground - f.mean) * slow, f.level += (d.pitch - f.level) * slow;
  const f32 bears = clamp(follows(f.bears, 1 + whole / kGravity, by), 0.f, kMost);

  // Which feet bear it. A leg takes the most when its foot is under him, and little as it comes down and as it leaves.
  f32 share[kLegs], all = 0;
  const f32 rolls = clamp(d.speed / kWalks, 0.f, 1.f), front = clamp(kFront + .1f * (clamp(d.forehand, 0.f, 1.f) - .3f) - quicker / (kGravity * kBetween), .3f, .8f);
  for (u32 k = 0; k < kLegs; k++) {
    share[k] = 0;
    if (!d.down[k]) {
      if (f.stood[k] > 0) f.to[k] = min(d.foot[k], f.from[k] - .2f);
      f.stood[k] = 0;
      continue;
    }
    if (f.stood[k] == 0) f.from[k] = d.foot[k];
    f.stood[k] += dt;
    const f32 gone = clamp((f.from[k] - d.foot[k]) / max(f.from[k] - f.to[k], .2f), 0.f, 1.f), rolled = max(4 * gone * (1 - gone), kKeeps);
    share[k] = lerp(1.f, rolled, rolls) * min(f.stood[k] / kTakes, 1.f) * (k == kLeftFore || k == kRightFore ? front : 1 - front);
    all += share[k];
  }
  Felt& o = f.felt;
  const f32 shown = clamp(d.shown, 0.f, 1.f);
  f32 ahead = 0, behind = 0, sum = 0;
  for (u32 k = 0; k < kLegs; k++) {
    const f32 is = lerp(all > 0 ? bears * share[k] / all : 0, d.stands[k], shown);
    o.load[k] = max(follows(f.legs[k], is, by), 0.f), sum += o.load[k];
    ahead -= o.load[k] * kGravity * clamp(d.foot[k] / kLong, -.5f, .5f);
    if (k == kLeftHind || k == kRightHind) behind += o.load[k];
  }
  f.goes += (ahead - f.goes) * slow;
  const f32 pushes = lerp(up, up + (sum - bears) * kGravity, shown);
  o.seat = clamp(1 + follows(f.pushes, pushes, by) / kGravity, 0.f, kMost);
  o.up = seat - d.ground - f.mean, o.rises = rises, o.nose = d.pitch - f.level, o.nods = follows(f.tips, nods, by);
  o.surge = ahead - f.goes, o.aside = clamp(d.speed * d.turn / kGravity, -1.f, 1.f), o.push = d.over ? behind : 0;
  for (u32 i = 0; i < 2; i++) {
    const f32 takes = clamp(d.rein[i], 0.f, 1.f);
    o.rein[i] = kLight + takes * (kFirm + kHard * takes);
  }
}
}  // namespace eq::horse
