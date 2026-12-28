#include "horse/leap.h"

namespace eq::horse {
namespace {
constexpr u32 kSlices = 24, kKnobs = 4, kNeeds = 5;
constexpr f32 kUsual[kKnobs] = {1.1f, 1.3f, 0, 0}, kSpread[kKnobs] = {1.2f, 1.2f, .5f, .5f};

Flat ahead(const Leaper& l, Flat f, f32 t, f32 until, const Prop* feet, u32 count, const f32* knob) {
  const f32 dt = (until - t) / f32(kSlices);
  f32 at[8];
  bool down[8];
  for (u32 k = 0; k < count; k++) at[k] = feet[k].foot, down[k] = feet[k].down;
  for (u32 i = 0; i < kSlices; i++) {
    const f32 now = t + (f32(i) + .5f) * dt;
    f32 up = -l.weight, on = 0, turn = 0;
    for (u32 k = 0; k < count; k++) {
      const Prop& p = feet[k];
      if (now < p.from || now >= p.to) continue;
      if (!down[k]) down[k] = true, at[k] += f.x;
      const f32 way = at[k] - f.x;
      const Push2 g = pushOf(l, knob[p.pair], knob[2 + p.pair], (now - p.from) / (p.to - p.from), way);
      up += g.up, on += g.on, turn += way * g.up + f.y * g.on;
    }
    f.on += on / l.mass * dt, f.climbs += up / l.mass * dt, f.turns += turn / l.inertia * dt;
    f.x += f.on * dt, f.y += f.climbs * dt, f.nose += f.turns * dt;
  }
  return f;
}
void judge(const Flat& f, const Need& n, const f32* knob, f32* r) {
  r[0] = ((n.top ? f.y + .5f * f.climbs * abs(f.climbs) / kGravity : f.y) - n.y) / .04f;
  r[1] = n.top ? 0.f : (f.climbs - n.climbs) / .25f;
  r[2] = (f.on - n.on) / .5f;
  r[3] = (f.nose - n.nose) / .08f;
  r[4] = (f.turns - n.turns) / .25f;
  for (u32 i = 0; i < kKnobs; i++) r[kNeeds + i] = .3f * (knob[i] - kUsual[i]) / kSpread[i];
}
}  // namespace

void aim(const Leaper& l, const Flat& now, f32 t, f32 until, const Prop* feet, u32 count, const Need& need, f32 up[2], f32 on[2]) {
  constexpr u32 rows = kNeeds + kKnobs;
  f32 knob[kKnobs] = {up[0], up[1], on[0], on[1]}, r[rows], J[kKnobs][rows];
  judge(ahead(l, now, t, until, feet, count, knob), need, knob, r);
  for (u32 i = 0; i < kKnobs; i++) {
    const f32 was = knob[i], by = .05f;
    knob[i] += by;
    judge(ahead(l, now, t, until, feet, count, knob), need, knob, J[i]);
    knob[i] = was;
    for (u32 k = 0; k < rows; k++) J[i][k] = (J[i][k] - r[k]) / by;
  }
  f32 A[kKnobs][kKnobs], x[kKnobs];
  for (u32 i = 0; i < kKnobs; i++) {
    x[i] = 0;
    for (u32 k = 0; k < rows; k++) x[i] -= J[i][k] * r[k];
    for (u32 j = 0; j <= i; j++) {
      A[i][j] = i == j ? 1e-3f : 0.f;
      for (u32 k = 0; k < rows; k++) A[i][j] += J[i][k] * J[j][k];
    }
  }
  // Cholesky.
  for (u32 i = 0; i < kKnobs; i++)
    for (u32 j = 0; j <= i; j++) {
      for (u32 k = 0; k < j; k++) A[i][j] -= A[i][k] * A[j][k];
      A[i][j] = i == j ? sqrt(max(A[i][i], 1e-9f)) : A[i][j] / A[j][j];
    }
  for (u32 i = 0; i < kKnobs; i++) {
    for (u32 k = 0; k < i; k++) x[i] -= A[i][k] * x[k];
    x[i] /= A[i][i];
  }
  for (u32 i = kKnobs; i-- > 0;) {
    for (u32 k = i + 1; k < kKnobs; k++) x[i] -= A[k][i] * x[k];
    x[i] /= A[i][i];
  }
  for (u32 i = 0; i < 2; i++) {
    up[i] = clamp(up[i] + clamp(x[i], -.5f, .5f), .4f, 3.f);
    on[i] = clamp(on[i] + clamp(x[2 + i], -.2f, .2f), -.35f, .35f);
  }
}
f32 fallsTo(const Flat& f, f32 y) {
  const f32 q = f.climbs * f.climbs + 2 * kGravity * (f.y - y);
  return q <= 0 ? 0.f : max((f.climbs + sqrt(q)) / kGravity, 0.f);
}
}  // namespace eq::horse
