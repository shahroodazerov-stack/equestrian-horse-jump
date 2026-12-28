#include "soft/flaps.h"

namespace eq::soft {
namespace {
constexpr f32 G = 9.81f, step = 1 / 480.f, air = 1.2f;
// Behind his back the air is torn. This much of the wind arrives there.
constexpr f32 lee = .42f;
constexpr f32 highest = 1.9f, inwards = .05f, outwards = .18f;
Vec3 vec(const f32* p) { return {p[0], p[1], p[2]}; }
Transform poseOf(const Flaps::Frame& f) { return {vec(f.p), {f.q[0], f.q[1], f.q[2], f.q[3]}, 1}; }
// Which way a flap points that stands so far off, in the frame of the hips.
Vec3 points(const Flaps::Made& m, f32 off, f32 side) {
  const Vec3 v = vec(m.down) * cos(off) + vec(m.out) * sin(off);
  return v * cos(side) + Vec3{0, 0, 1} * sin(side);
}
// Whirls behind him: three beats that never meet.
f32 whirl(f32 t, f32 k) { return .5f * sin(7.3f * t + 2.1f * k) + .3f * sin(12.9f * t + 4.3f * k) + .2f * sin(21.7f * t + 1.3f * k); }
} // namespace

void flapsBegin(Flaps& f, f32 dt) {
  const Transform was = poseOf(f.now.from), at = poseOf(f.now.to);
  for (int i = 0; i < 2; i++) {
    const Vec3 p = vec(f.made.seam[i]) + points(f.made, f.now.off[i], f.now.side[i]) * f.made.length;
    const Vec3 w = apply(was, p);
    f.at[i] = w - was.p, f.goes[i] = dt > 0 ? (apply(at, p) - w) / dt : Vec3{};
  }
}

void flapsStep(Flaps& f, f32 dt) {
  const Flaps::Made& m = f.made;
  const Transform a = poseOf(f.now.from), b = poseOf(f.now.to);
  const int n = max(1, int(dt / step + .5f));
  const f32 h = dt / f32(n), lift = .5f * air * 1.2f * m.area / m.weight;
  const Vec3 down = vec(m.down), out = vec(m.out);
  f.now.claps = 0;
  Transform now = a;
  for (Vec3& p : f.at) p += a.p;
  for (int k = 0; k < n; k++) {
    const Transform before = now;
    now = lerp(a, b, f32(k + 1) / f32(n));
    const f32 t = f.now.seconds - dt + f32(k + 1) * h;
    for (int i = 0; i < 2; i++) {
      const f32 k_ = i ? 1.f : -1.f;
      const Vec3 seam = apply(now, vec(m.seam[i])), was = f.at[i];
      Vec3 v = f.goes[i], arm = rotateBack(now.q, was - seam);
      const f32 off = atan2(dot(arm, out), dot(arm, down)), side = asin(clamp(arm.z / max(length(arm), 1e-5f), -1.f, 1.f));
      // Air pushes on its broad side only.
      const Vec3 broad = rotate(now.q, out * cos(off) - down * sin(off)), across = rotate(now.q, {0, 0, 1});
      const Vec3 skin = (seam - apply(before, vec(m.seam[i]))) / h, blows = vec(f.now.wind) * (lee * (1 + .7f * whirl(t, f32(i))));
      // What he moves himself reaches the cloth whole: only the way ahead is in his lee.
      const Vec3 ahead{skin.x, 0, skin.z}, rel = blows - ahead * (lee * (1 + .7f * whirl(t, f32(i)))) - (v - ahead);
      const f32 hits = dot(rel, broad), aside = dot(rel, across);
      v += broad * (lift * abs(hits) * hits * h) + across * (.25f * lift * abs(aside) * aside * h);
      v.y -= G * h;
      const f32 back = m.stiff / (m.weight * m.length) * h;
      // It hangs on its whole seam and runs into the front of the coat at the hip. The farther it stands off the harder that holds it, and
      // aside it gives little.
      const f32 far = off * (1 / .55f);
      v -= broad * (back * off * (1 + far * far)) + across * (18 * back * side);
      v -= (v - skin) * min(1.f, m.inner * h);
      const Vec3 ideal = was + v * h;
      Vec3 p = seam + normalize(ideal - seam, rotate(now.q, down)) * m.length;
      arm = rotateBack(now.q, p - seam);
      f32 is = atan2(dot(arm, out), dot(arm, down)), beside = asin(clamp(arm.z / m.length, -1.f, 1.f));
      // Behind the crown of his back it may come over from the wrong side of the circle.
      if (is < -2) is += kTwoPi;
      const bool lies = is < 0 || is > highest;
      const f32 at = clamp(is, 0.f, highest), aside_ = clamp(beside * k_, -inwards, outwards) * k_;
      if (lies || aside_ != beside) p = seam + rotate(now.q, points(m, at, aside_)) * m.length;
      Vec3 u = (p - was) / h;
      if (lies) {
        const Vec3 hips = (p - apply(before, applyBack(now, p))) / h;
        const f32 hard = max(0.f, -dot(v - hips, broad));
        if (is < 0) f.now.claps = max(f.now.claps, hard);
        // Wool on wool gives nothing back, and does not slide easily.
        u = hips + (u - hips) * (1 - min(1.f, 12 * h));
      }
      f.goes[i] = u, f.at[i] = p;
      f.now.off[i] = at, f.now.side[i] = aside_;
    }
  }
  for (Vec3& p : f.at) p -= b.p;
}
} // namespace eq::soft
