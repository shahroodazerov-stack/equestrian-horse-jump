#include "fall/person.h"
#include "core/profile.h"

namespace eq::fall {
using namespace horse;
namespace {
constexpr f32 kTick = 1.f / 120, kLoin = .225f, kChestAt = .36f,
              kHeadAt = .10f; // the bend of the back and the middle of the
                              // chest over the hip, of the head over the nape
constexpr f32 kStrap = 1400,
              kStrapSlow = .035f; // ligaments, N m for a radian past the end of a joint
constexpr Joint kKind[kBends] = {Joint::Ball,  Joint::Ball, Joint::Ball,  Joint::Hinge, Joint::Ball, Joint::Hinge, Joint::Ball,
                                 Joint::Hinge, Joint::Ball, Joint::Hinge, Joint::Ball,  Joint::Ball, Joint::Ball,  Joint::Ball};
Quat back(Quat q) { return conjugate(q); }
// The turn that is left from one to the other, as an axis times its angle.
Vec3 left(Quat to, Quat from) {
  const Quat q = to * back(from);
  const f32 l = length(Vec3{q.x, q.y, q.z}), k = l < 1e-5f ? 2.f : 2 * atan2(l, abs(q.w)) / l;
  return Vec3{q.x, q.y, q.z} * (q.w < 0 ? -k : k);
}
} // namespace

// From the inside of a box he comes out at the face that is nearest.
f32 Bar::off(Vec3 p, Vec3& away) const {
  if (!box()) {
    const Vec3 along = to - from, d = p - (from + along * saturate(dot(p - from, along) / max(dot(along, along), 1e-9f)));
    const f32 l = length(d);
    away = l > 1e-5f ? d / l : Vec3{0, 1, 0};
    return l - r;
  }
  const Vec3 a = rotate(back(turn), p - from), in{clamp(a.x, -half.x, half.x), clamp(a.y, -half.y, half.y), clamp(a.z, -half.z, half.z)}, d = a - in;
  const f32 l = length(d);
  if (l > 1e-5f) {
    away = rotate(turn, d / l);
    return l - r;
  }
  const f32 x = half.x - abs(a.x), y = half.y - abs(a.y), z = half.z - abs(a.z), least = min(x, min(y, z));
  const Vec3 n = least == y ? Vec3{0, a.y < 0 ? -1.f : 1.f, 0} : least == x ? Vec3{a.x < 0 ? -1.f : 1.f, 0, 0} : Vec3{0, 0, a.z < 0 ? -1.f : 1.f};
  away = rotate(turn, n);
  return -least - r;
}
void Bar::take(Vec3 j, Vec3 p) {
  push += j;
  if (kg <= 0) return;
  goes += j / kg;
  // A bar turns about its middle and not about its own length.
  const Vec3 blow = cross(p - middle(), j);
  if (!box()) {
    const Vec3 d = to - from;
    const f32 l = max(dot(d, d), 1e-4f);
    spins += (blow - d * (dot(blow, d) / l)) * (12 / (kg * l));
    return;
  }
  const Vec3 b = rotate(back(turn), blow), s{half.x * half.x, half.y * half.y, half.z * half.z};
  const f32 k = 3 / kg;
  spins += rotate(turn, Vec3{b.x * k / (s.y + s.z), b.y * k / (s.x + s.z), b.z * k / (s.x + s.y)});
}
void Bar::go(f32 h) {
  if (box()) {
    from += goes * h, to = from;
    const Quat q = Quat{spins.x * .5f * h, spins.y * .5f * h, spins.z * .5f * h, 0} * turn;
    turn = normalize(Quat{turn.x + q.x, turn.y + q.y, turn.z + q.z, turn.w + q.w});
    return;
  }
  const Vec3 a = speedAt(from), b = speedAt(to);
  from += a * h, to += b * h;
}

void Person::make(const Lengths& l) {
  *this = Person{};
  const f32 k = l.weight / 75;
  // From its joint to its middle, half its size, and where the joint is on the
  // parent, seen from the middle of the parent.
  const auto add = [&](int parent, Vec3 at, Vec3 middle, f32 kg, Vec3 half) {
    Link n;
    const u32 i = model_.links;
    n.parent = i8(parent), n.joint = i ? kKind[i - 1] : Joint::Free, n.axis = {0, 0, 1};
    n.at = i ? at + middle_[parent] : Vec3{}, n.mass = kg * k, n.middle = middle;
    // As a box of that size, a third heavier at its ends: flesh and boots are
    // not a box.
    n.inertia = rod(kg * k * 1.35f, half);
    middle_[i] = middle;
    model_.add(n);
  };
  const auto joint = [&](int b, f32 strong, f32 quick) -> Muscle& {
    Muscle& m = muscle_[b];
    m.strong = strong, m.quick = quick;
    return m;
  };
  const auto ball = [&](int b, f32 strong, f32 quick, Vec3 ease, f32 cone, f32 twist = 1) {
    Muscle& m = joint(b, strong, quick);
    m.ease = normalize(ease), m.cone = cone, m.twist = twist;
  };
  const auto hinge = [&](int b, f32 strong, f32 quick, f32 least, f32 most) {
    Muscle& m = joint(b, strong, quick);
    m.least = least, m.most = most;
  };
  const auto touch = [&](int part_, Vec3 at, f32 r) { ball_[balls_++] = {part_, at, r, 0, {}, 0}; };
  const Vec3 c{0, kChestAt, 0};
  // A forearm without its hand, a shin without its foot: those are pieces of
  // their own.
  add(-1, {}, {}, 14, {.11f, .13f, .17f});
  add(kPelvis, {0, kLoin, 0}, {0, kChestAt - kLoin, 0}, 23, {.12f, .22f, .18f});
  add(kChest, l.nape - c, {0, kHeadAt, 0}, 6.2f, {.12f, .13f, .10f});
  for (int s = 0; s < 2; s++) {
    const f32 o = s ? 1.f : -1.f;
    const Vec3 shoulder{l.shoulder.x, l.shoulder.y, l.shoulder.z * o};
    add(kChest, shoulder - c, {0, -l.upper * .5f, 0}, 2.2f, {.045f, l.upper * .5f, .045f});
    add(kArmL + 2 * s, {0, -l.upper * .5f, 0}, {0, -l.fore * .5f, 0}, 1.35f, {.04f, l.fore * .5f, .04f});
  }
  for (int s = 0; s < 2; s++) {
    const f32 o = s ? 1.f : -1.f;
    add(kPelvis, {0, 0, l.hip * o}, {0, -l.thigh * .5f, 0}, 9.6f, {.075f, l.thigh * .5f, .075f});
    add(kThighL + 2 * s, {0, -l.thigh * .5f, 0}, {0, -l.shin * .5f, 0}, 3.5f, {.055f, l.shin * .5f, .055f});
  }
  for (int s = 0; s < 2; s++) add(kForeL + 2 * s, {0, -l.fore * .5f, 0}, {0, -.085f, 0}, .55f, {.042f, .09f, .022f});
  for (int s = 0; s < 2; s++) add(kShinL + 2 * s, {0, -l.shin * .5f, 0}, {.055f, -.045f, 0}, 1.1f, {.125f, .040f, .045f});

  ball(kBack, 190, 4.2f, {.17f, .985f, 0}, .62f, .34f);
  ball(kNeck, 38, 5.5f, {.10f, .995f, 0}, .50f, .57f);
  for (int s = 0; s < 2; s++) {
    const f32 o = s ? 1.f : -1.f;
    // An arm goes nearly everywhere but behind the back, a leg to the front and
    // a little outward.
    ball(kShoulderL + 2 * s, 95, 5, {-.62f, .45f, -.64f * o}, -.25f, .80f);
    hinge(kElbowL + 2 * s, 70, 6, .36f, 2.50f);
    ball(kHipL + 2 * s, 210, 3.8f, {-.62f, .74f, -.26f * o}, .05f, .45f);
    hinge(kKneeL + 2 * s, 150, 4.2f, -2.46f, -.36f);
    // A hand hangs from the wrist, a foot in its boot gives a little.
    ball(kWristL + s, 7, 3, {0, 1, 0}, .35f, .72f);
    ball(kAnkleL + s, 60, 3, {-.15f, .99f, 0}, .72f, .22f);
  }
  for (int s = 0; s < 2; s++) {
    const f32 o = s ? 1.f : -1.f;
    const int u = kArmL + 2 * s, t = kThighL + 2 * s;
    touch(u, {0, -l.upper * .5f, 0}, .045f), touch(u + 1, {0, -l.fore * .5f, 0}, .047f);
    touch(kHandL + s, {0, -.01f, 0}, .024f), touch(kHandL + s, {.022f, -.075f, 0}, .014f), touch(kHandL + s, {-.022f, -.075f, 0}, .014f);
    touch(t, {0, -l.thigh * .5f, 0}, .060f), touch(t + 1, {0, -l.shin * .5f, 0}, .052f);
    // The heel, and both edges of the ball of the foot.
    touch(kFootL + s, {-.105f, -.020f, 0}, .018f), touch(kFootL + s, {.075f, -.022f, .03f}, .016f), touch(kFootL + s, {.075f, -.022f, -.03f}, .016f);
    touch(kFootL + s, {.125f, -.005f, 0}, .022f);
    touch(kPelvis, {0, 0, l.hip * o}, .105f);
    touch(kChest, Vec3{l.shoulder.x, l.shoulder.y - .01f, l.shoulder.z * o} - c, .074f);
    touch(kChest, Vec3{l.shoulder.x - .01f, l.shoulder.y - .10f, .07f * o} - c, .105f);
    touch(kChest, Vec3{0, .20f, .05f * o} - c, .10f);
    touch(kHead, {-.002f, .05f, .02f * o}, .120f), touch(kHead, {.06f, -.02f, .03f * o}, .070f);
  }
  touch(kPelvis, {-.03f, .02f, 0}, .115f);
}

void Person::begin() {
  state_ = State{}, shock_ = 0;
  for (int i = 0; i < balls_; i++) ball_[i].warm = 0, ball_[i].rubbed = {}, ball_[i].clear = 0;
  state_.p = part[0].at, state_.q = normalize(part[0].turn);
  const Vec3 v[2] = {part[0].goes, part[0].spins};
  for (int k = 0; k < 3; k++) state_.speed[k] = v[0][k], state_.speed[3 + k] = v[1][k];
  for (u32 i = 1; i < model_.links; i++) {
    const Link& l = model_.link[i];
    const Piece &a = part[l.parent], &b = part[i];
    const Quat q = back(a.turn) * b.turn;
    if (l.joint == Joint::Ball) {
      const Vec3 w = rotate(back(a.turn), b.spins - a.spins);
      state_.turn[i] = normalize(q);
      for (int k = 0; k < 3; k++) state_.speed[l.dof + k] = w[k];
    } else {
      const Muscle& m = muscle_[i - 1];
      state_.angle[l.dof] = clamp(left(q, Quat{}).z, m.least, m.most), state_.speed[l.dof] = dot(b.spins - a.spins, rotate(b.turn, Vec3{0, 0, 1}));
    }
  }
}

void Person::want(int b, Quat q, f32 tone) { muscle_[b].want = q, muscle_[b].tone = tone; }

// What muscles and the ends of the joints do now, worked out for the end of the
// small step.
void Person::pull(Drive* drives) const {
  const f32 slack = 1 - .75f * saturate(shock_);
  for (u32 i = 1; i < model_.links; i++) {
    const Link& l = model_.link[i];
    const Muscle& m = muscle_[i - 1];
    const f32 stiff = m.strong * m.quick * max(m.tone, .05f) * slack, most = m.strong * m.tone * slack;
    const auto set = [&](u32 d, f32 off, f32 past) {
      Drive& r = drives[d];
      const f32 strap = past == 0 ? 0 : kStrap;
      r = Drive{};
      r.stiff = stiff + strap, r.damp = stiff * .07f + strap * kStrapSlow, r.off = (stiff * clamp(off, -2.f, 2.f) + strap * past) / r.stiff;
      r.most = most + strap * 1.2f, r.least = -r.most, r.drag = .02f + .0015f * m.strong;
    };
    if (l.joint == Joint::Hinge) {
      const f32 a = state_.angle[l.dof];
      set(l.dof, left(m.want, Quat{}).z - a, a < m.least ? m.least - a : a > m.most ? m.most - a : 0);
      continue;
    }
    const Quat now = state_.turn[i];
    const Vec3 off = left(m.want, now), y = rotate(now, Vec3{0, 1, 0});
    Vec3 past;
    if (const f32 c = dot(y, m.ease); c < m.cone) {
      const Vec3 x = cross(y, m.ease);
      past = x * ((acos(c) - acos(m.cone)) / max(length(x), .05f));
    }
    if (m.twist < 1) {
      // Nobody turns his head to the back.
      const f32 n = sqrt(now.y * now.y + now.w * now.w), t = n > 1e-4f ? (now.w < 0 ? -now.y : now.y) / n : 0;
      past -= y * (2 * (t > m.twist ? t - m.twist : t < -m.twist ? t + m.twist : 0));
    }
    const bool beyond = dot(past, past) > 0;
    for (int k = 0; k < 3; k++) set(l.dof + u32(k), off[k], beyond ? past[k] == 0 ? 1e-9f : past[k] : 0);
  }
}

void Person::read() {
  static thread_local Work w;
  place(model_, state_, w);
  for (int i = 0; i < kParts; i++) part[i] = {w.middle[i], w.q[i], speedAt(w, u32(i), w.middle[i]), w.moves[i].w};
}

void Person::step() {
  EQ_PROFILE("fall: person");
  static thread_local Solver solver;
  static thread_local Work w;
  constexpr f32 h = kTick / kSmall;
  constexpr int kStruck = 24;
  Drive drives[kMaxDofs];
  for (f32& b : blow) b = 0;
  met = 0, struck = 0;
  f32 weight[kBars] = {};
  for (int k = 0; k < bars; k++) bar[k].push = bar[k].where = {};
  const Vec3 up = ground.up;
  // Flesh and sand give way by some centimetres, a road does not.
  const f32 stiff = lerp(4e5f, 2.2e5f, saturate(ground.soft));
  for (int n = 0; n < kSmall; n++) {
    pull(drives);
    place(model_, state_, w);
    for (int i = 0; i < 2; i++) {
      if (help_[i].most <= 0) continue;
      const Vec3 off = left(help_[i].to, w.q[i]), to = off * (help_[i].most * 2.5f) - w.moves[i].w * (help_[i].most * .5f);
      const f32 l = length(to);
      w.pushed[i].w += l > help_[i].most ? to * (help_[i].most / l) : to;
    }
    for (int k = 0; k < grips; k++) {
      const Grip& g = grip[k];
      const u32 link = u32(g.part);
      const Vec3 p = pointOn(w, link, g.on + middle_[g.part]), off = g.to + g.goes * (h * f32(n)) - p, slow = g.goes - speedAt(w, link, p);
      Vec3 f = off * g.stiff + slow * g.damp;
      if (g.rope > 0) {
        const f32 l = length(off);
        if (l <= g.rope) continue;
        const Vec3 way = off / l;
        f = way * max(0.f, (l - g.rope) * g.stiff + dot(slow, way) * g.damp);
      }
      if (const f32 down = dot(f, up); down < 0) f -= up * (down * (1 - g.lifts));
      const f32 l = length(f);
      push(w, link, p, l > g.most ? f * (g.most / l) : f);
    }
    if (brace_ > 0) {
      const Vec3 v = w.moves[0].v, on = (v - up * dot(v, up)) * -900.f;
      const f32 l = length(on);
      w.pushed[0].v += l > brace_ ? on * (brace_ / l) : on;
    }
    solver.begin(h);
    const u32 tree = solver.add(model_, state_, {drives, model_.dofs}, w);
    i32 at[kBalls];
    for (int i = 0; i < balls_; i++) {
      Ball& b = ball_[i];
      const Vec3 p = pointOn(w, u32(b.part), b.at + middle_[b.part]);
      const f32 gap = dot(p - ground.at, up) - b.r;
      at[i] = -1;
      if (gap > .03f) {
        b.warm = 0, b.rubbed = {};
        continue;
      }
      // As much spring and as much brake as the piece is heavy: a hand does not
      // bounce, and a hip does not sink in.
      const f32 kg = min(model_.link[b.part].mass * 2 + 8, 22.f);
      Hold hold;
      hold.gap = gap, hold.stiff = stiff, hold.damp = 1.5f * sqrt(hold.stiff * kg), hold.rub = ground.rub, hold.warm = b.warm,
      hold.warmRub = b.rubbed;
      at[i] = solver.point(tree, u32(b.part), p - up * (b.r + .5f * gap), up, hold);
    }
    // What stands or runs in his way. He leaves it from where he sat on it, so a
    // place that lies inside a bar from the start may first come out.
    struct Struck {
      i32 at;
      u8 ball, bar;
      Vec3 at_, away;
    } struck_[kStruck];
    int hits = 0;
    for (int k = 0; k < bars; k++) {
      Bar& s = bar[k];
      for (int i = 0; i < balls_; i++) {
        Ball& b = ball_[i];
        const Vec3 p = pointOn(w, u32(b.part), b.at + middle_[b.part]);
        Vec3 away;
        const f32 gap = s.off(p, away) - b.r;
        if (gap > 0) b.clear |= 1u << k;
        if (gap > .02f || !(b.clear >> k & 1) || hits == kStruck) continue;
        // Softer than the ground: hide and flesh on both sides, and it steps aside.
        const f32 kg = min(model_.link[b.part].mass * 2 + 4, 16.f);
        Hold hold;
        hold.gap = gap, hold.stiff = 6e4f, hold.damp = 1.2f * sqrt(hold.stiff * kg), hold.rub = .35f, hold.carried = s.speedAt(p - away * b.r);
        struck_[hits++] = {solver.point(tree, u32(b.part), p - away * (b.r + .5f * gap), away, hold), u8(i), u8(k), p - away * b.r, away};
      }
    }
    solver.solve(kRounds);
    solver.finish();
    for (int i = 0; i < balls_; i++) {
      if (at[i] < 0) continue;
      const Contact& c = solver.at(at[i]);
      Ball& b = ball_[i];
      b.warm = c.push, b.rubbed = c.rubbed;
      if (c.push > 0) met |= 1u << b.part, blow[b.part] += c.push / model_.link[b.part].mass;
    }
    for (int i = 0; i < hits; i++) {
      if (struck_[i].at < 0) continue;
      const Contact& c = solver.at(struck_[i].at);
      const f32 push = c.push;
      Bar& s = bar[struck_[i].bar];
      const int part_ = ball_[struck_[i].ball].part;
      if (push > 0) {
        // What holds him up weighs on it, and what brakes him takes it along.
        s.take(struck_[i].away * -push - c.rubbed, struck_[i].at_);
        s.where += struck_[i].at_ * push, weight[struck_[i].bar] += push;
        struck |= 1u << struck_[i].bar, blow[part_] += push / model_.link[part_].mass;
      }
    }
    for (int k = 0; k < bars; k++) bar[k].go(h);
  }
  for (int k = 0; k < bars; k++)
    if (weight[k] > 0) bar[k].where = bar[k].where / weight[k];
  // Trunk and head feel a blow, a hand doesn't knock the wind out of anybody.
  f32 hard = 0;
  for (int i = 0; i <= kHead; i++) hard = max(hard, blow[i] - .35f);
  shock_ = max(shock_ - kTick / .45f, saturate(hard * .45f));
  read();
}
} // namespace eq::fall
