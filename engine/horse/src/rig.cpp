#include "horse/rig.h"

namespace eq::horse {
void rigged(const State& s, const Anatomy& a, Work& w, f32 ground, Rigged& out) {
  place(a.model, s, w);
  const Vec3 on = rotate(s.q, {0, 0, -1}), up = rotate(s.q, {0, 1, 0});
  // Upright he looks where his nose points. On his side, or with the nose in the air, his back says it just as well.
  const f32 yaw = on.x * on.x + on.z * on.z > .04f ? atan2(on.x, -on.z) : atan2(-up.x * on.y, up.z * on.y);
  const Quat home = Quat::around({0, 1, 0}, yaw);
  const Vec3 origin{s.p.x, ground, s.p.z}, root{0, 0, a.bind[kChest].z};
  out.x = s.p.x, out.y = ground, out.z = s.p.z, out.yaw = yaw;
  // From here on he looks along -z, and the ground under the middle of his trunk is where it is when he stands.
  const auto put = [&](Vec3 p, Quat q, Vec3 from, Turned& t) {
    const Vec3 at = rotate(home, p - origin) + root;
    const Quat turn = home * q;
    const Vec3 x = rotate(turn, {0, 0, -1}), y = rotate(turn, {0, 1, 0}), z = rotate(turn, {1, 0, 0});  // his nose, his back, his right
    const Vec3 moved = at - rotate(turn, from);
    const auto column = [&](u32 k, Vec3 v, f32 last) { t.m[4 * k] = -v.z, t.m[4 * k + 1] = v.y, t.m[4 * k + 2] = v.x, t.m[4 * k + 3] = last; };
    column(0, x, 0), column(1, y, 0), column(2, z, 0), column(3, moved, 1);
  };
  const auto link = [&](u32 i, Turned& t) { put(w.p[i], w.q[i], a.bind[i], t); };
  link(kChest, out.bone[kRigTrunk]), link(kPelvis, out.bone[kRigHips]), link(kHead, out.bone[kRigHead]);
  // The drawn neck is one bone where he has two: it goes from the withers to the poll.
  const Vec3 was = rotate(w.q[kNeck], a.bind[kHead] - a.bind[kNeck]), is = w.p[kHead] - w.p[kNeck];
  put(w.p[kNeck], Quat::between(normalize(was), normalize(is)) * w.q[kNeck], a.bind[kNeck], out.bone[kRigNeck]);
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    Turned* t = out.bone + kRigLegs + 5 * k;
    const u32 first = l.first + (isFore(k) ? 2u : 1u);  // the drawn horse has a skin over his blade and hip that follows by itself
    for (u32 i = 0; i < 3; i++) link(first + i, t[i]);
    link(first + 4, t[3]), link(first + 3, t[4]);
    const Vec3 at = rotate(home, w.p[first] - origin) + root;
    out.shoulder[k][0] = -at.z, out.shoulder[k][1] = at.y, out.shoulder[k][2] = at.x;
  }
}

void posed(const Rigged& r, const Anatomy& a, State& s) {
  const Model& m = a.model;
  s = standing(a);
  const Quat out = Quat::around({0, 1, 0}, -r.yaw);
  const Vec3 root{0, 0, a.bind[kChest].z};
  // Where the joint of a link is, and how it lies.
  struct Is { Vec3 at; Quat q; };
  const auto of = [&](const Turned& t, u32 link) {
    const f32* k = t.m;
    const auto column = [&](u32 c) { return Vec3{k[4 * c + 2], k[4 * c + 1], -k[4 * c]}; };
    const Vec3 x = normalize(column(2)), y = normalize(column(1) - x * dot(column(1), x));
    const Quat turn = toQuat(Mat3{{x, y, cross(x, y)}});
    return Is{rotate(out, column(3) + rotate(turn, a.bind[link]) - root) + Vec3{r.x, r.y, r.z}, normalize(out * turn)};
  };
  const auto bend = [](Quat from, Quat to) {
    const Quat q = conjugate(from) * to;
    return 2 * atan2(q.w < 0 ? -q.x : q.x, abs(q.w));
  };
  const auto keep = [&](u32 dof, f32 x) { s.angle[dof] = clamp(x, a.range[dof].least, a.range[dof].most); };
  const Is chest = of(r.bone[kRigTrunk], kChest), hips = of(r.bone[kRigHips], kPelvis), neck = of(r.bone[kRigNeck], kNeck), head = of(r.bone[kRigHead], kHead);
  s.p = chest.at, s.q = chest.q;
  s.turn[kPelvis] = normalize(conjugate(chest.q) * hips.q), s.turn[kNeck] = normalize(conjugate(chest.q) * neck.q);
  keep(m.link[kHead].dof, bend(neck.q, head.q));
  for (u32 k = 0; k < kLegs; k++) {
    const Limb& l = a.leg[k];
    const bool fore = isFore(k);
    const Turned* t = r.bone + kRigLegs + 5 * k;
    const Quat up = fore ? chest.q : hips.q;
    const u32 first = l.first + (fore ? 2u : 1u);
    const Is upper = of(t[0], first);
    // The whole leg goes to the side as far as its first bone lies over.
    const Vec3 over = rotateBack(up, rotate(upper.q, {1, 0, 0}));
    keep(l.dof, atan2(over.y, over.x));
    Quat now = up * Quat::around({0, 0, 1}, s.angle[l.dof]);
    u32 d = l.dof + 1u;
    if (fore) {
      // The blade points at the shoulder.
      const Vec3 is = rotateBack(now, upper.at - (chest.at + rotate(chest.q, l.root))), was = a.bind[first] - a.bind[l.first + 1u];
      keep(d, atan2(was.y * is.z - was.z * is.y, was.y * is.y + was.z * is.z));
      now = now * Quat::around({1, 0, 0}, s.angle[d++]);
    }
    for (const u32 i : {0u, 1u, 2u, 4u, 3u}) {  // the hoof stands before the pastern in the drawn row
      keep(d, bend(now, i ? of(t[i], first).q : upper.q));
      now = now * Quat::around({1, 0, 0}, s.angle[d++]);
    }
  }
}
void hurries(const Model& m, const State& was, State& now, f32 dt) {
  const f32 by = 1 / dt;
  const auto put = [&](u32 dof, Vec3 v) { now.speed[dof] = v.x * by, now.speed[dof + 1] = v.y * by, now.speed[dof + 2] = v.z * by; };
  put(0, now.p - was.p), put(3, toRotation(now.q * conjugate(was.q)));
  for (u32 i = 1; i < m.links; i++) {
    const u32 d = m.link[i].dof;
    if (m.link[i].joint == Joint::Ball) put(d, toRotation(now.turn[i] * conjugate(was.turn[i])));
    else now.speed[d] = (now.angle[d] - was.angle[d]) * by;
  }
}
}  // namespace eq::horse
