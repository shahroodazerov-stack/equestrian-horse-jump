#include "soft/stirrup.h"

namespace eq::soft {
namespace {
constexpr f32 G = 9.81f, light = .14f, heavy = .42f; // kilograms at the eye, with its share of the leather, and at the tread
constexpr f32 step = 1 / 480.f, roof = 1.1f, ridge = .02f;
Transform poseOf(const Stirrup::Frame& f) { return {{f.p[0], f.p[1], f.p[2]}, {f.q[0], f.q[1], f.q[2], f.q[3]}, 1}; }
Vec3 vec(const f32* p) { return {p[0], p[1], p[2]}; }
// The side of the horse there, and which way it looks. z is counted outwards.
struct Hide {
  f32 z;
  Vec3 out;
};
Hide hide(const Stirrup::Made& m, f32 x, f32 y) {
  const f32 u = clamp((x - m.left) / Stirrup::apart, 0.f, f32(Stirrup::wide) - 1.001f),
            v = clamp((y - m.low) / Stirrup::apart, 0.f, f32(Stirrup::high) - 1.001f);
  const int i = int(u), j = int(v);
  const f32 a = u - f32(i), b = v - f32(j), *p = m.side + j * Stirrup::wide + i, *q = p + Stirrup::wide;
  const f32 below = p[0] + (p[1] - p[0]) * a, above = q[0] + (q[1] - q[0]) * a;
  const f32 dx = ((p[1] - p[0]) * (1 - b) + (q[1] - q[0]) * b) / Stirrup::apart, dy = (above - below) / Stirrup::apart;
  // Over the top of the table his back is a roof. An iron that was thrown up there slides down again, and on its own side.
  const f32 over = y - m.low - (Stirrup::high - 1) * Stirrup::apart;
  if (over > 0) {
    const f32 z = above - roof * over;
    return z > ridge ? Hide{z, normalize(Vec3{-dx, roof, 1}, {0, 0, 1})} : Hide{ridge, {0, 0, 1}};
  }
  return {below + (above - below) * b, normalize(Vec3{-dx, -dy, 1}, {0, 0, 1})};
}
} // namespace

void stirrupBegin(Stirrup& s, f32 dt, f32 kick) {
  const Transform at = poseOf(s.to), was = poseOf(s.from);
  const Quat q{s.shown.q[0], s.shown.q[1], s.shown.q[2], s.shown.q[3]};
  const Vec3 eye = vec(s.shown.eye), tread = eye - rotate(q, {0, s.made.tall, 0});
  s.eye = apply(was, eye), s.tread = apply(was, tread);
  s.eyeGoes = dt > 0 ? (apply(at, eye) - s.eye) / dt : Vec3{};
  s.treadGoes = (dt > 0 ? (apply(at, tread) - s.tread) / dt : Vec3{}) + rotate(was.q, {kick, 0, 0});
  // The boot need not have held it where the leather and the horse allow. That is made good in a tenth of a second and not at once, or it
  // would be a blow.
  s.over = max(0.f, length(s.eye - apply(was, vec(s.made.bar))) - s.made.leather);
  const f32 side = s.made.bar[2] < 0 ? -1.f : 1.f;
  const Hide ate = hide(s.made, eye.x, eye.y), atTread = hide(s.made, tread.x, tread.y);
  s.sunk[0] = max(0.f, ate.z + .012f - eye.z * side), s.sunk[1] = max(0.f, atTread.z + .068f - tread.z * side);
  // How far it is turned from lying flat, around its length.
  const Quat flat = Quat::between({0, 1, 0}, normalize(eye - tread, {0, 1, 0})) * Quat::around({0, 1, 0}, s.made.lies);
  const Quat rest = conjugate(flat) * q;
  s.twist = 2 * atan2(rest.w < 0 ? -rest.y : rest.y, abs(rest.w)), s.turns = 0;
}

void stirrupStep(Stirrup& s, f32 dt) {
  const Stirrup::Made& m = s.made;
  const Transform a = poseOf(s.from), b = poseOf(s.to);
  const int n = max(1, int(dt / step + .5f));
  const f32 h = dt / f32(n), side = m.bar[2] < 0 ? -1.f : 1.f, ground = min(s.from.ground, s.to.ground);
  s.shown.hits = 0;
  Transform now = a;
  for (int k = 0; k < n; k++) {
    const Transform before = now;
    now = lerp(a, b, f32(k + 1) / f32(n));
    const Vec3 bar = apply(now, vec(m.bar));
    const Vec3 was[2] = {s.eye, s.tread};
    Vec3 p[2], v[2] = {s.eyeGoes, s.treadGoes};
    for (int i = 0; i < 2; i++) v[i].y -= G * h, v[i] *= 1 - .25f * h, p[i] = was[i] + v[i] * h;
    // Turned across, its corners stand farther out than its middle.
    const f32 thick[2] = {.012f, .018f + .050f * abs(sin(s.twist))};
    Vec3 out[2];
    for (f32* late : {&s.over, &s.sunk[0], &s.sunk[1]}) *late *= 1 - h / .06f;
    const f32 leather = m.leather + s.over;
    f32 deep[2] = {}, hard[2] = {};
    bool lies[2] = {};
    for (int turn = 0; turn < 4; turn++) {
      const Vec3 along = p[0] - p[1];
      const f32 l = length(along);
      if (l > 1e-6f) {
        const Vec3 d = along * ((l - m.tall) / l / (1 / light + 1 / heavy));
        p[0] -= d * (1 / light), p[1] += d * (1 / heavy);
      }
      const Vec3 hang = p[0] - bar;
      const f32 far = length(hang);
      if (far > leather) p[0] -= hang * ((far - leather) / far);
      for (int i = 0; i < 2; i++) {
        const Vec3 q = applyBack(now, p[i]);
        const Hide at = hide(m, q.x, q.y);
        const f32 in = (at.z + thick[i] - s.sunk[i] - q.z * side) * at.out.z;
        if (in > 0) out[i] = rotate(now.q, {at.out.x, at.out.y, at.out.z * side}), p[i] += out[i] * in, deep[i] += in;
        const f32 under = ground + .012f - p[i].y;
        if (under > 0) p[i].y += under, lies[i] = true;
      }
    }
    Vec3* goes[2] = {&s.eyeGoes, &s.treadGoes};
    for (int i = 0; i < 2; i++) {
      Vec3 u = (p[i] - was[i]) / h;
      if (deep[i] > 0) {
        // Against him: hide gives back little, and holds on to the steel a little.
        const Vec3 skin = (p[i] - apply(before, applyBack(now, p[i]))) / h;
        const f32 at = dot(v[i] - skin, out[i]);
        hard[i] = max(0.f, -at);
        const Vec3 rel = u - skin;
        const f32 off = dot(rel, out[i]);
        const Vec3 slides = rel - out[i] * off;
        const f32 fast = length(slides), bite = min(1.f, .3f * (max(0.f, off - at)) / max(fast, 1e-4f));
        u = skin + slides * (1 - bite) + out[i] * max(min(off, .3f), hard[i] > .15f ? .22f * hard[i] : 0.f);
      }
      if (lies[i]) u.x *= 1 - min(1.f, 14 * h), u.z *= 1 - min(1.f, 14 * h), u.y = max(u.y, 0.f);
      *goes[i] = u;
    }
    s.eye = p[0], s.tread = p[1];
    // A knock turns it, to the side from which it comes along him. Lying on him it goes flat.
    const f32 hit = hard[1];
    if (hit > .15f) {
      const Vec3 rel = rotateBack(now.q, v[1] - (now.p - before.p) / h);
      s.turns += (rel.x < 0 ? -1.f : 1.f) * side * min(7.f, 5.5f * hit);
      s.shown.hits = max(s.shown.hits, hit);
    }
    const f32 pressed = deep[1] > 0 || lies[1] ? 1.f : 0.f;
    s.turns += (-(52 + 160 * pressed) * s.twist - (1.5f + 16 * pressed) * s.turns) * h;
    s.twist = clamp(s.twist + s.turns * h, -1.4f, 1.4f);
  }
  const Vec3 eye = applyBack(b, s.eye), tread = applyBack(b, s.tread);
  const Quat q = Quat::between({0, 1, 0}, normalize(eye - tread, {0, 1, 0})) * Quat::around({0, 1, 0}, m.lies + s.twist);
  for (int i = 0; i < 3; i++) s.shown.eye[i] = eye[i];
  s.shown.q[0] = q.x, s.shown.q[1] = q.y, s.shown.q[2] = q.z, s.shown.q[3] = q.w;
}
} // namespace eq::soft
