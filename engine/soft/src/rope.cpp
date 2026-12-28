#include "soft/rope.h"
#include "core/profile.h"

namespace eq::soft {
namespace {
constexpr Leather kCotton{.weight = .11f, .stiff = .0012f, .thick = .008f, .rub = .5f, .clings = .7f, .inner = 1.1f, .broad = .016f};
constexpr int kKnots = Rope::before + Rope::behind + Rope::tail + 8, kEach = 12;
Vec3 vec(const f32* f) { return {f[0], f[1], f[2]}; }

// The curve that T.CatmullRomCurve3 draws, centripetal: through all knots, and evenly also where some of them lie close together.
struct Curve {
  Vec3 at[kKnots * kEach + 1];
  f32 run[kKnots * kEach + 1];
  int count = 0;
  void through(const Vec3* k, int n) {
    count = 0;
    for (int i = 0; i + 1 < n; i++) {
      const Vec3 b = k[i], c = k[i + 1], a = i ? k[i - 1] : b * 2 - c, d = i + 2 < n ? k[i + 2] : c * 2 - b;
      f32 t0 = sqrt(distance(a, b)), t1 = sqrt(distance(b, c)), t2 = sqrt(distance(c, d));
      t1 = max(t1, 1e-4f), t0 = max(t0, 1e-4f), t2 = max(t2, 1e-4f);
      const Vec3 m = ((b - a) / t0 - (c - a) / (t0 + t1) + (c - b) / t1) * t1, e = ((c - b) / t1 - (d - b) / (t1 + t2) + (d - c) / t2) * t1;
      const Vec3 u = (b - c) * 2 + m + e, v = (c - b) * 3 - m * 2 - e;
      for (int s = 0; s < kEach; s++) {
        const f32 t = f32(s) / kEach;
        at[count++] = b + (m + (v + u * t) * t) * t;
      }
    }
    at[count++] = k[n - 1];
    run[0] = 0;
    for (int i = 1; i < count; i++) run[i] = run[i - 1] + distance(at[i], at[i - 1]);
  }
  f32 all() const { return run[count - 1]; }
};
// The rope by the formula: a parabola up to the fist, as long as it is not very slack, and behind it what the hand and the weight make of it.
int hang(const Rope& r, Vec3* k, int (&ends)[3]) {
  const Rope::Now& w = r.now;
  const Vec3 from = vec(w.from), into = vec(w.into), out = vec(w.out), swing = vec(w.swing), down = normalize(out - into, {0, -1, 0});
  const f32 d = distance(from, into), l = max(w.length, d * 1.0006f), sag = d * sqrt(.375f * (l / max(d, 1e-4f) - 1));
  int n = 0;
  for (int i = 0; i + 1 < Rope::before; i++) {
    const f32 u = f32(i) / (Rope::before - 1), arc = 4 * u * (1 - u);
    k[n++] = lerp(from, into, u) + Vec3(0, -sag * arc, 0) + swing * (l > d * 1.01f ? arc * .8f : 0);
  }
  ends[0] = n, k[n++] = into, ends[1] = n, k[n++] = out;
  if (w.spare != 0) {
    const Vec3 a = vec(w.other[0]), b = vec(w.other[1]), away = normalize(b - a, {0, -1, 0});
    const f32 far = distance(out, a);
    for (int i = 1; i + 1 < Rope::behind; i++) {
      const f32 u = f32(i) / (Rope::behind - 1), arc = u * (1 - u);
      k[n++] = lerp(out, a, u) + Vec3(0, -.62f * far * pow(arc, .8f) - .012f, 0) + down * (.085f * max(0.f, 1 - u * 3.2f)) + swing * (arc * .8f);
    }
    ends[2] = n, k[n++] = a, k[n++] = b;
    for (int i = 1; i < Rope::tail; i++) {
      const f32 s = .30f * f32(i) / (Rope::tail - 1);
      k[n++] = b + away * (.032f * (1 - exp(-s * 22))) + Vec3(.012f * sin(s * 20), -s, 0) + swing * (s * s * 2.2f);
    }
  } else {
    ends[2] = 0;
    for (int i = 1; i < Rope::behind; i++) {
      const f32 s = r.look.hangs * f32(i) / (Rope::behind - 1), bent = exp(-7 * s);
      k[n++] = out + Vec3(0, -s, 0) + down * (.10f * (1 - bent)) + swing * (s * s * 2.2f);
    }
  }
  return n;
}
// The strands. Where they lie on the rope does not change while it swings, so all of this is worked out once.
void wind(Rope& r, f32 all) {
  r.long_ = all, r.wound += 1;
  const Rope::Look& o = r.look;
  int k = 0;
  for (int i = 0; i <= r.rows; i++) {
    const f32 turn = kTwoPi * all * f32(i) / f32(r.rows) / o.lay, end = i > r.rows - 3 ? .75f : 1;
    for (int j = 0; j <= r.ring; j++, k++) {
      const f32 w = 3 * (f32(j) / f32(r.ring) * kTwoPi) - turn, c = cos(w);
      const f32 slope = .39f * sin(w) * (1 - .7f * c);
      r.laid[k] = {o.thick * (1 + .13f * (c - .35f * c * c)) * end, slope, -slope * o.thick * kTwoPi / o.lay, 0};
      const int strand = ((int(floor((w + kPi) / kTwoPi)) % 3) + 3) % 3;
      // Cotton: each fibre a little lighter or darker, and dark in the groove between two strands.
      const f32 some = sin(f32(k) * 38.9694f) * 43758.5f, noise = some - f32(int(some)),
                f = (.42f + .58f * pow(.5f + .5f * c, .7f)) * (1.14f + .28f * noise);
      r.tone[k] = vec(strand == 1 ? o.second : o.colour) * f;
    }
  }
}
void draw(Rope& r, const Curve& c) {
  const f32 all = c.all();
  if (abs(all - r.long_) > .04f * r.long_ || r.long_ == 0) wind(r, all);
  const int n = r.rows;
  ScratchScope s;
  Span<Vec3> line = s.make<Vec3>(usize(n + 1));
  for (int i = 0, j = 0; i <= n; i++) {
    const f32 want = all * f32(i) / f32(n);
    while (j < c.count - 2 && c.run[j + 1] < want) j++;
    line[usize(i)] = lerp(c.at[j], c.at[j + 1], saturate((want - c.run[j]) / max(1e-7f, c.run[j + 1] - c.run[j])));
  }
  Span<SinCos> round = s.make<SinCos>(usize(r.ring + 1));
  for (int j = 0; j <= r.ring; j++) round[usize(j)] = sincos(f32(j) / f32(r.ring) * kTwoPi);
  Vec3 a(1, 0, 0);
  int k = 0;
  for (int i = 0; i <= n; i++) {
    const Vec3 at = line[usize(i)], t = normalize(line[usize(min(n, i + 1))] - line[usize(max(0, i - 1))], {0, -1, 0});
    a = normalize(a - t * dot(a, t), abs(t.x) < .7f ? Vec3(1, 0, 0) : Vec3(0, 0, 1));
    const Vec3 b = cross(t, a);
    for (int j = 0; j <= r.ring; j++, k++) {
      const SinCos q = round[usize(j)];
      const Vec3 out = a * q.cos + b * q.sin, along = b * q.cos - a * q.sin;
      const Vec4 l = r.laid[k];
      r.place[k] = at + out * l.x, r.normal[k] = normalize(out + along * l.y + t * l.z);
    }
  }
}
} // namespace

void Rope::gone() {
  for (Cord*& c : cord) anim::destroy(cords, c), c = nullptr;
}
Rope* ropeMake(Allocator& from, int rows, int ring) {
  Rope& r = *anim::create<Rope>(from, from);
  r.rows = rows, r.ring = ring;
  const usize n = usize((rows + 1) * (ring + 1));
  for (Vec3** p : {&r.place, &r.normal, &r.tone}) *p = r.keep.make<Vec3>(n).data;
  r.laid = r.keep.make<Vec4>(n).data;
  return &r;
}
void ropeLay(Rope& r) {
  EQ_PROFILE("soft: rope");
  const Rope::Now& w = r.now;
  const bool spare = w.spare != 0, follows = w.dt >= 0 && r.cord[0] && spare == r.spared;
  Vec3 k[kKnots];
  int ends[3], n;
  if (!follows) {
    // As the formula has it, and still.
    n = hang(r, k, ends);
    r.gone();
    r.cord[0] = Cord::make(r.cords, {k, usize(ends[0] + 1)}, kCotton);
    r.cord[1] = Cord::make(r.cords, {k + ends[1], usize(spare ? ends[2] - ends[1] + 1 : n - ends[1])}, kCotton);
    if (spare) r.cord[2] = Cord::make(r.cords, {k + ends[2] + 1, usize(n - ends[2] - 1)}, kCotton);
    r.bight = r.cord[1]->along(r.cord[1]->places() - 1);
    r.spared = spare;
  } else {
    const Vec3 from = vec(w.from), into = vec(w.into), out = vec(w.out);
    if (w.dt > 0) {
      const int steps = max(2, int(w.dt * 480 + .5f));
      const Around around;
      r.cord[0]->lengthen(max(w.length, distance(from, into) * 1.0006f));
      r.cord[0]->hold(0, from), r.cord[0]->hold(1, into), r.cord[1]->hold(0, out);
      // Hands that go farther apart than that pull more of it through.
      if (spare) r.cord[1]->lengthen(max(r.bight, distance(out, vec(w.other[0])) * 1.02f));
      if (spare) r.cord[1]->hold(1, vec(w.other[0])), r.cord[2]->hold(0, vec(w.other[1]));
      for (Cord* c : r.cord)
        if (c) c->step(w.dt, steps, around);
    }
    n = 0;
    for (Cord* c : r.cord)
      for (int i = 0; c && i < c->places(); i++) k[n++] = c->at(i);
  }
  Curve curve;
  curve.through(k, n);
  draw(r, curve);
}
} // namespace eq::soft
