#include "mind.h"

namespace eq::horse {
namespace {
constexpr f32 kOpens = 3.0f;
// What a muscle still has at this speed. Hill: it is weaker the faster it shortens, and
// holds half as much again when it is drawn out. In a leg a long tendon stretches and springs back in line with it, so the
// muscle itself goes slower than the joint (Biewener 1998, Wilson et al. 2003). That is why the curve sags less than a bare
// muscle's would.
EQ_INLINE f32 hill(f32 v, f32 fast) {
  const f32 u = v / fast;
  if (u <= 0) return 1.5f - .5f * (1 + u) / (1 - 7 * u) ;
  return u >= 1 ? 0.f : (1 - u) / (1 + 2 * u);
}

}  // namespace

void muscles(Mind& mind, const Body& b, const Anatomy& a, const f32* torque) {
  const Model& m = a.model;
  for (u32 d = 6; d < m.dofs; d++) {
    const Range& r = a.range[d];
    Drive& x = mind.drive[d];
    const f32 speed = .5f * (b.state.speed[d] + b.goes[d]);
    x = {};
    x.most = r.forth * b.tone * hill(speed, r.fast), x.least = -r.back * b.tone * hill(-speed, r.fast);
    x.stiff = r.stiff * b.tone, x.damp = r.damp * b.tone, x.drag = .02f * r.damp;
    x.torque = torque[d] * b.tone;
  }
  for (u32 k = 0; k < kLegs; k++) {
    if (!b.hoof[k].bears) {
      // As a leg stretches for the ground after a fence, the hoof has to be there first: he holds the joints below the knee
      // open with all he has. A fetlock that is still bent when the weight comes folds under him.
      if (b.leap.part >= Air::Fly)
        for (u32 d = a.leg[k].dof + a.leg[k].count - 2u, i = 0; i < 2; i++) mind.drive[d + i].stiff *= kOpens, mind.drive[d + i].damp *= kOpens, mind.drive[d + i].most *= kOpens;
      continue;
    }
    // The planned push goes through the leg. Beside it the joints only keep their shape.
    const Limb& l = a.leg[k];
    for (u32 i = 0; i < l.count; i++) mind.drive[l.dof + i].stiff *= mind.habit.legFirm, mind.drive[l.dof + i].damp *= mind.habit.legStop;
    mind.drive[l.dof + l.count - 1u].stiff = 900, mind.drive[l.dof + l.count - 1u].damp = 18;
  }
}

// How many places of him may touch such things at once, and how deep in one counts: the drawing may put a leg into a fence.
constexpr u32 kMostHits = 14;
constexpr f32 kSunk = .05f;
// How far a point is outside of a block, below nought inside, and which way out is the shortest.
static f32 outside(const Block& x, const Quat& turn, Vec3 c, Vec3& n) {
  const Vec3 p = rotateBack(turn, c - x.at);
  if (x.round > 0) {
    const Vec3 off = p - Vec3{clamp(p.x, -x.half.x, x.half.x), 0, 0};
    const f32 far = length(off);
    n = rotate(turn, far > 1e-5f ? off / far : Vec3{0, 1, 0});
    return far - x.round;
  }
  Vec3 near = p;
  u32 best = 0;
  f32 deep = -1e9f;
  bool in = true;
  for (int k = 0; k < 3; k++) {
    near[k] = clamp(p[k], -x.half[k], x.half[k]);
    const f32 out = abs(p[k]) - x.half[k];
    if (out > 0) in = false;
    if (out > deep) deep = out, best = u32(k);
  }
  if (in) {
    n = {};
    n[int(best)] = p[int(best)] < 0 ? -1.f : 1.f;
  } else {
    n = p - near, deep = length(n), n = n * (1 / max(deep, 1e-6f));
  }
  n = rotate(turn, n);
  return deep;
}

// A pole or a wing for one tick: how it is moved by what he does to it. Its own weight, its cups and the ground are the business
// of whoever owns it (physics/fence).
struct Loose {
  Block is;
  Quat turn;
  Vec3 light;                  // one over its moments about its own axes
  Vec3 push, at;               // N s, and where, each place as much as it pushed
  f32 all = 0;
  u32 touches = 1;             // places at which he has it at once: each moves its share of it
};
constexpr u32 kMostLoose = 12;
static void begin(Loose& l, const Block& x) {
  l = {};
  l.is = x, l.turn = Quat::around({0, 1, 0}, -x.yaw) * x.lies;
  const Vec3 h = x.round > 0 ? Vec3{x.half.x, x.round * .87f, x.round * .87f} : x.half;
  if (x.kg > 0) l.light = {3 / (x.kg * (h.y * h.y + h.z * h.z)), 3 / (x.kg * (h.x * h.x + h.z * h.z)), 3 / (x.kg * (h.x * h.x + h.y * h.y))};
}
static Vec3 turnsBy(const Loose& l, Vec3 moment) { const Vec3 m = rotateBack(l.turn, moment); return rotate(l.turn, {m.x * l.light.x, m.y * l.light.y, m.z * l.light.z}); }

f32 moves(Mind& mind, Body& b, const Anatomy& a, const Ground& g, const Turf* turf, const f32* held, const Order& o, f32 dt, Up* who) {
  const Model& m = a.model;
  const Habits& habit = mind.habit;
  State& s = b.state;
  Work& w = mind.work;
  const Drive* drive = mind.drive;
  f32 strained = 0;
  for (Spatial& p : w.pushed) p = {};
  Solver& solve = mind.solver;
  const f32 h = dt / f32(kSteps);
  Vec3 took[kLegs];
  // His hide only counts when it comes near the ground.
  const bool hide = b.fall.part != Feet::On || s.p.y - turf[0].height < .8f * a.height || rotate(s.q, {0, 1, 0}).y < .9f || abs(rotate(s.q, {0, 0, -1}).y) > .4f;
  for (f32& p : b.pressed) p = 0;
  f32 slid[kLegs] = {};
  bool touched[kLegs] = {};
  Turf under[kLegs][2];
  for (u32 k = 0; k < kLegs; k++) {
    if (b.hoof[k].down) {
      const Vec3 v = speedAt(w, foot(a.leg[k]), pointOn(w, foot(a.leg[k]), soleOf(a.leg[k])));
      slid[k] = length(v - turf[k].normal * dot(v, turf[k].normal));
    }
    for (u32 e = 0; e < 2; e++) {
      under[k][e] = turf[k];
      if (g.tread) g.tread(g.soles, k, e, pointOn(w, foot(a.leg[k]), e ? a.leg[k].heel : a.leg[k].toe), b.hoof[k].load, under[k][e]);
    }
    b.hoof[k].holds = .5f * (under[k][0].grip + under[k][1].grip);
  }
  Spatial held_[kMaxLinks];
  if (g.holds) {
    g.holds(g.around, a, w, dt);
    for (u32 i = 0; i < m.links; i++) held_[i] = w.pushed[i], w.pushed[i] = {};
  }
  Loose things[kMostLoose];
  u32 loose = 0;
  for (const Block& x : g.blocks) if (loose < kMostLoose) begin(things[loose++], x);
  for (u32 n = 0; n < kSteps; n++) {
    Drive now[kMaxDofs];
    for (u32 d = 6; d < m.dofs; d++) {
      now[d] = drive[d];
      now[d].torque += drive[d].damp * b.goes[d];
      now[d].off = b.want[d] + b.goes[d] * h * f32(n + 1) - s.angle[d];
    }
    for (u32 i = 1; i < m.links; i++) {
      if (m.link[i].joint != Joint::Ball) continue;
      const Vec3 is = toRotation(s.turn[i]);
      for (u32 j = 0; j < 3; j++) {
        const u32 d = m.link[i].dof + j;
        now[d].off = b.want[d] + b.goes[d] * h * f32(n + 1) - is[int(j)];
      }
    }
    for (u32 k = 0; k < kLegs; k++) {
      // The long sinews behind the fetlock are no muscle: they take what comes, and give it back.
      const u32 d = a.leg[k].dof + a.leg[k].count - 2u;
      const f32* f = a.fetlock[isFore(k)], x = s.angle[d], pull = f[0] + f[1] * x + f[2] * x * abs(x);
      if (pull > 0) {
        // The muscle on them only keeps the joint from knuckling over.
        if (b.hoof[k].bears) now[d] = {.torque = 60 * b.goes[d] + clamp(held[d] + pull, -habit.sinewHelp, habit.sinewHelp), .stiff = 1600, .damp = 60, .off = now[d].off, .drag = 10};
        now[d].torque -= pull;
      }
    }
    solve.begin(h);
    // What hits him comes in the first of the steps, all at once.
    if (!n) {
      for (u32 k = 0; k < kLegs; k++)
        if (dot(o.knock[k], o.knock[k]) > 0) push(w, foot(a.leg[k]), pointOn(w, foot(a.leg[k]), soleOf(a.leg[k])), o.knock[k] / h);
      if (dot(o.shove, o.shove) > 0) push(w, kChest, w.p[0], o.shove / h);
    }
    if (g.holds) for (u32 i = 0; i < m.links; i++) w.pushed[i].v += held_[i].v, w.pushed[i].w += held_[i].w;
    w.pushed[0].v += mind.hand.v, w.pushed[0].w += mind.hand.w;
    const u32 tree = solve.add(m, s, {now, m.dofs}, w);
    if (who) bind(mind.astride, who->rider, who->anatomy, a, solve, tree, w);
    i32 id[kLegs][2];
    for (u32 k = 0; k < kLegs; k++) {
      const u32 end = foot(a.leg[k]);
      for (u32 e = 0; e < 2; e++) {
        const Vec3 p = pointOn(w, end, e ? a.leg[k].heel : a.leg[k].toe);
        const Turf& t = under[k][e];
        const f32 gap = dot(p - Vec3{p.x, t.height, p.z}, t.normal);
        id[k][e] = -1;
        if (gap < .03f) id[k][e] = solve.point(tree, end, p, t.normal, {.gap = gap, .stiff = t.stiff, .damp = gap > 0 ? 0.f : t.damp, .rub = t.grip, .warm = b.hoof[k].warm[e], .warmRub = b.hoof[k].rub[e]});
        else b.hoof[k].warm[e] = 0, b.hoof[k].rub[e] = {};
      }
    }
    i32 lies[kSpots];
    for (u32 i = 0; i < a.spots; i++) {
      lies[i] = -1;
      if (!hide) continue;
      const Spot& x = a.spot[i];
      const Vec3 c = pointOn(w, x.link, x.at);
      if (c.y - x.round > turf[0].height + .6f) continue;
      const Turf t = g.at(c.x, c.z);
      const Vec3 p = c - t.normal * x.round;
      const f32 gap = dot(p - Vec3{p.x, t.height, p.z}, t.normal);
      if (gap < .03f) lies[i] = solve.point(tree, x.link, p, t.normal, {.gap = gap, .stiff = 4e5f, .damp = gap > 0 ? 0.f : 9e3f, .rub = min(t.grip, .6f)});
    }
    i32 hits[kMostHits];
    u32 hit = 0, whose[kMostHits], what[kMostHits];
    Vec3 where[kMostHits];
    for (u32 q = 0; q < loose; q++) {
      const Block& block = things[q].is;
      const Quat turn = things[q].turn;
      const f32 far = 2.2f + length(block.half);
      if (dot(s.p - block.at, s.p - block.at) > far * far) continue;
      for (u32 i = 0; i < a.spots + kLegs && hit < kMostHits; i++) {
        const bool sole = i >= a.spots;
        const u32 link = sole ? foot(a.leg[i - a.spots]) : a.spot[i].link;
        const f32 round = sole ? .055f : a.spot[i].round;
        const Vec3 c = pointOn(w, link, sole ? soleOf(a.leg[i - a.spots]) * .7f : a.spot[i].at);
        Vec3 away;
        const f32 gap = max(outside(block, turn, c, away) - round, -kSunk);
        if (gap >= .03f) continue;
        const Vec3 p = c - away * round, arm = cross(p - block.at, away);
        const f32 light = block.kg > 0 ? f32(things[q].touches) * (1 / block.kg + dot(arm, turnsBy(things[q], arm))) : 0.f;
        whose[hit] = i, what[hit] = q, where[hit] = p;
        hits[hit++] = solve.point(tree, link, p, away, {.gap = gap, .stiff = 1.6e5f, .damp = gap > 0 ? 0.f : 3e3f, .rub = block.grip, .carried = block.goes + cross(block.spins, p - block.at), .light = light});
      }
    }
    for (u32 d = 6; d < m.dofs; d++) {
      const Range& r = a.range[d];
      if (m.link[m.owner[d]].joint != Joint::Hinge) continue;
      const f32 below = s.angle[d] - r.least, above = r.most - s.angle[d];
      if (below < .05f) solve.limit(tree, d, 1, {.gap = below});
      else if (above < .05f) solve.limit(tree, d, -1, {.gap = above});
    }
    solve.solve(8);
    solve.finish();
    if (who) after(mind.astride, who->rider, who->anatomy, solve, w, 1 / f32(kSteps));
    for (u32 k = 0; k < kLegs; k++)
      for (u32 e = 0; e < 2; e++) {
        if (id[k][e] < 0) continue;
        const Contact& c = solve.at(id[k][e]);
        b.hoof[k].warm[e] = c.push, b.hoof[k].rub[e] = c.rubbed;
        took[k] += c.force / f32(kSteps);
        if (c.push > 0) touched[k] = true;
      }
    for (u32 q = 0; q < loose; q++) things[q].touches = 0;
    for (u32 i = 0; i < hit; i++) {
      const Vec3 j = solve.at(hits[i]).force * -h;
      Loose& l = things[what[i]];
      const f32 much = length(j);
      l.touches++, l.push += j, l.at += where[i] * much, l.all += much;
      if (l.is.kg > 0) l.is.goes += j / l.is.kg, l.is.spins += turnsBy(l, cross(where[i] - l.is.at, j));
    }
    for (u32 q = 0; q < loose; q++) things[q].touches = max(things[q].touches, 1u);
    for (u32 q = 0; q < loose; q++) if (things[q].is.kg > 0) things[q].is.at += things[q].is.goes * h, things[q].turn = integrate(things[q].turn, things[q].is.spins, h);
    for (u32 i = 0; i < hit; i++) if (whose[i] < a.spots) b.pressed[whose[i]] += length(solve.at(hits[i]).force) / f32(kSteps);
    for (u32 i = 0; i < a.spots; i++) if (lies[i] >= 0) b.pressed[i] += length(solve.at(lies[i]).force) / f32(kSteps);
    if (n + 1 == kSteps) for (u32 d = 6; d < m.dofs; d++) mind.drive[d].gave = now[d].gave;
    if (n + 1 == kSteps)
      for (u32 d = 6; d < m.dofs; d++) strained += now[d].gave >= now[d].most || now[d].gave <= now[d].least ? 1.f : 0.f;
  }
  if (g.shoved) for (u32 q = 0; q < loose; q++) g.shoved[q] = {things[q].push, things[q].all > 0 ? things[q].at / things[q].all : things[q].is.at};
  for (u32 k = 0; k < kLegs; k++) {
    Hoof& x = b.hoof[k];
    x.push = took[k], x.load = dot(took[k], turf[k].normal), x.down = touched[k], x.slides = slid[k];
  }
  return strained;
}
}  // namespace eq::horse
