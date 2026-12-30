#include "anim/neck.h"
#include "core/profile.h"

namespace eq::anim {
namespace {
constexpr f32 kReach = .055f, kFull = 1.9f; // how far a place speaks, and how many places make a neck
struct Columns {
  F4 x, y, z, at;
};
EQ_INLINE Columns blend(const Frame* bone, const Spot& s) {
  Columns m{F4::zero(), F4::zero(), F4::zero(), F4::zero()};
  for (int k = 0; k < 4; k++) {
    if (s.pull[k] == 0) continue;
    const Frame& f = bone[int(s.bone[k])];
    const F4 w(s.pull[k]);
    m.x += F4(f.x.x, f.x.y, f.x.z, 0) * w, m.y += F4(f.y.x, f.y.y, f.y.z, 0) * w;
    m.z += F4(f.z.x, f.z.y, f.z.z, 0) * w, m.at += F4(f.at.x, f.at.y, f.at.z, 0) * w;
  }
  return m;
}
EQ_INLINE f32 rise(f32 x, f32 a, f32 b) { return ease((x - a) / (b - a)); }
// The larger of two, without a corner.
EQ_INLINE f32 over(f32 a, f32 b, f32 soft) { return .5f * (a + b + sqrt((a - b) * (a - b) + soft)); }
} // namespace

Neck* neckMake(Allocator& from, int spots, int bones) {
  Neck& n = *create<Neck>(from, from);
  n.spots = spots, n.blocks = (spots + 3) / 4, n.bones = bones;
  n.spot = n.keep.make<Spot>(usize(spots)).data, n.crest = n.keep.make<Spot>(usize(Neck::rows * Neck::cols)).data;
  n.swell = n.keep.make<f32>(usize(2 * spots)).data;
  n.in = n.keep.make<f32>(usize(16 * bones)).data, n.bone = n.keep.make<Frame>(usize(bones)).data;
  for (auto& s : n.side) {
    s = n.keep.make<V3x4>(usize(n.blocks)).data;
    // What is no place lies where nobody asks.
    for (int i = 0; i < n.blocks; i++) s[i] = spread(Vec3(1e6f));
  }
  return &n;
}
void neckBones(Neck& n) {
  if (n.skel && n.skel->bones >= n.bones) {
    for (int i = 0; i < n.bones; i++) {
      const Mat4& m = n.skel->local[i];
      n.bone[i] = {m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz(), m.c[3].xyz()};
    }
    return;
  }
  for (int i = 0; i < n.bones; i++) n.bone[i] = read16(n.in + 16 * i);
}
void neckFit(Neck& n) {
  f32 middle = 0;
  for (int i = 0; i < n.spots; i++) {
    const Spot& s = n.spot[i];
    const Columns m = blend(n.bone, s);
    const F4 flat = m.x * s.at[0] + m.y * s.at[1] + m.at, z = m.z * s.at[2];
    // Only one side of the skin was read. The other is its reflection, and both are moved by the same bones.
    for (int k = 0; k < 2; k++) {
      const F4 p = k ? flat + z : flat - z;
      V3x4& to = n.side[k][i >> 2];
      to.x.set(i & 3, p[0]), to.y.set(i & 3, p[1]), to.z.set(i & 3, p[2] + (k ? n.swell[n.spots + i] : -n.swell[i]));
      middle += p[2];
    }
  }
  n.middle = n.spots ? middle / f32(2 * n.spots) : 0;
}
void neckCrest(Neck& n) {
  for (int i = 0; i < Neck::rows * Neck::cols; i++) {
    const Spot& s = n.crest[i];
    const Columns m = blend(n.bone, s);
    const F4 p = m.x * s.at[0] + m.y * s.at[1] + m.z * s.at[2] + m.at;
    n.top[i / Neck::cols][i % Neck::cols] = {p[0], p[1], p[2]};
  }
}
f32 Neck::out(f32 x, f32 y, f32 to, f32 free, bool widest) const {
  const V3x4* list = side[to > 0 ? 1 : 0];
  F4 sum = F4::zero(), z = F4::zero(), all = F4::zero();
  const F4 x4(x), y4(y), one(1 / kReach), reach(9.f);
  for (int i = 0; i < blocks; i++) {
    const F4 a = (list[i].x - x4) * one, b = (list[i].y - y4) * one, d = a * a + b * b;
    const B4 near = d < reach;
    if (!any(near)) continue;
    F4 w = select(near, exp(-d), F4::zero());
    all += w;
    if (widest) w = w * exp(list[i].z * (50 * to));
    sum += w, z += w * list[i].z;
  }
  const f32 much = hsum(all);
  return much > .02f ? free + (to * hsum(z) / hsum(sum) - free) * min(1.f, much / (widest ? .8f : kFull)) : free;
}
f32 Neck::seen(f32 x, f32 y, f32 to, f32 free) const {
  f32 far = free;
  for (int i = 0; i < 7; i++) {
    const f32 u = .44f + .08f * f32(i), own = to * lens[2] * (1 - u);
    far = max(far, (out(lens[0] + (x - lens[0]) * u, lens[1] + (y - lens[1]) * u, to, free * u + own, true) - own) / u);
  }
  return far;
}
// Cuts the grid with a vertical plane through the leather, and goes up the crest in that plane.
f32 Neck::floor(f32 x, f32 z) const {
  f32 px = 0, py = 0;
  for (int i = 0; i < rows; i++) {
    const Vec3* row = top[i];
    int j = 1;
    while (j < cols - 1 && row[j].z < z) j++;
    const Vec3 a = row[j - 1], b = row[j];
    const f32 t = saturate((z - a.z) / (b.z - a.z)), qx = lerp(a.x, b.x, t), qy = lerp(a.y, b.y, t);
    if (i && qx >= x) return lerp(py, qy, saturate((x - px) / (qx - px)));
    px = qx, py = qy;
  }
  return py;
}
f32 Neck::beside(f32 x) const {
  int i = 1;
  while (i < rows - 1 && top[i][5].x < x) i++;
  const Vec3 a = top[i - 1][5], b = top[i][5];
  return lerp(a.z, b.z, saturate((x - a.x) / (b.x - a.x)));
}

namespace {
constexpr f32 kAir = .0125f; // metres between the middle of the strap and the coat
// In the picture from the saddle the rider sees both reins down to this share of the way, counted from the bit, and there
// each stands a finger beside the outline of the neck. The mouth lies straight behind the fist for this lens, so that the
// true line was a short handle that bent in behind the neck. The strap runs as to a horse who carries his nose before
// him: straight up beside the neck to where the cheek begins, highest at kTop, where the neck has hidden it already.
constexpr f32 kFar = .28f, kClear = .010f, kMost = .12f, kTop = .15f, kAims = .60f, kUp = .40f;
f32 risen(f32 u) {
  const f32 a = (1 - u) / (1 - kTop), b = u / kTop;
  return .5f * (a + b - sqrt((a - b) * (a - b) + .012f));
}
// A soft loop goes on moving after the bit has changed direction: an impulse from the mouth towards the hand.
f32 wave(f32 t, f32 seconds, f32 sag, f32 speed) {
  if (sag <= .029f || seconds <= -.05f || seconds >= .52f || t <= 0 || t >= 1) return 0;
  const f32 time = seconds + .05f - .043f * t;
  if (time <= 0) return 0;
  const f32 strength = ease((sag - .029f) / .081f) * (.45f + .55f * ease((speed - 4.5f) / 4)) * square(sin(kPi * t)) * cos(kPi * t) * 2.6f;
  return .018f * strength * ease(time / .066f) * ease((.52f - seconds) / .154f) * exp(-5 * time) * sin(time * 24);
}
// In every stride the mouth takes the rein at its furthest, and the straight strap answers like a string: four swings
// that die away before the next one, and half of that when the leading foot comes down.
f32 string(const ReinNow& n, f32 u) {
  if (n.much == 0 || u <= .2f || u >= 1) return 0;
  const f32 v = (u - .2f) / .8f;
  const auto ring = [&](f32 from) {
    const f32 x = fract((n.beat - from) / kTwoPi);
    return exp(-4.5f * x) * sin(8 * kPi * x);
  };
  const f32 a = ring(3.0f);
  return n.much * ((a + .5f * ring(.3f)) * sin(kPi * v) + .35f * a * sin(kTwoPi * v));
}
Vec3 hangs(const Rein& r, f32 u) {
  const ReinNow& n = r.now;
  const f32 arc = sin(u * kPi);
  Vec3 p = lerp(n.bit, n.hand, u);
  p.y += (n.eyes != 0 ? r.high * risen(u) : -arc * n.sag) - wave(u, n.time, n.sag, n.speed), p.z += arc * n.bow;
  return p;
}
// Where the way would lead through the neck the strap is pushed out, and being tight it leaves the neck in a straight
// line on both sides: the upper hull of what is needed.
void around(Rein& r) {
  constexpr int n = Rein::spans;
  const ReinNow& w = r.now;
  const Neck& k = *r.neck;
  const f32 side = r.side, *lens = k.lens;
  const bool eyes = w.eyes != 0;
  int top[n + 1], size = 0;
  r.high = 0;
  if (eyes) {
    const f32 x = lerp(w.bit.x, w.hand.x, kTop), line = lerp(w.bit.y, w.hand.y, kTop);
    const f32 fist = (w.hand.y - lens[1]) / (w.hand.x - lens[0]), head = (w.poll.y - lens[1]) / (w.poll.x - lens[0]);
    const f32 y = line + kUp * tanh(max(0.f, lens[1] + (x - lens[0]) * lerp(fist, head, kAims) - line) / kUp), eye = side * lens[2];
    // How far beside the middle he sees the outline of the neck there, and how far the ring.
    const f32 edge = (k.seen(x, y, side, side * lerp(w.bit.z, w.hand.z, kTop)) - eye) / (x - lens[0]),
              ring = (side * w.bit.z - eye) / (w.bit.x - lens[0]);
    r.high = (y - line) * rise(edge - ring, -.03f, 0);
  }
  for (int i = 0; i <= n; i++) {
    f32 need = 0;
    if (i && i < n) {
      // Riders carry their hands so that they see both reins down to where the cheek hides them.
      const f32 u = f32(i) / n;
      const Vec3 p = hangs(r, u);
      const f32 own = side * p.z, lies = k.out(p.x, p.y, side, own - kAir, false) + kAir - own;
      need = lies;
      if (eyes) {
        const f32 far = rise(u, kFar - .08f, kFar) * rise(lies, -.035f, -.005f), air = kClear * min(1.f, (1 - u) / (1 - kFar));
        need = lerp(-.02f, lies, rise(u, .02f, .26f));
        if (far != 0) need += far * min(kMost, max(0.f, k.seen(p.x, p.y, side, own - air) + air - own - lies));
      }
    }
    f32* off = r.off;
    off[i] = i && i < n ? .5f * (need + sqrt(need * need + .00002f)) : 0;
    while (size > 1) {
      const int a = top[size - 2], b = top[size - 1];
      if ((off[b] - off[a]) * f32(i - b) > (off[i] - off[b]) * f32(b - a)) break;
      size--;
    }
    top[size++] = i;
  }
  for (int q = 1; q < size; q++) {
    const int a = top[q - 1], b = top[q];
    for (int i = a + 1; i < b; i++) r.off[i] = r.off[a] + (r.off[b] - r.off[a]) * f32(i - a) / f32(b - a);
  }
  for (int pass = 0; pass < 2; pass++) {
    f32 before = r.off[0];
    for (int i = 1; i < n; i++) {
      const f32 is = r.off[i];
      r.off[i] = .25f * before + .5f * is + .25f * r.off[i + 1], before = is;
    }
  }
}
} // namespace

Rein* reinMake(Allocator& from, const Neck* neck, f32 side) {
  Rein& r = *create<Rein>(from, from);
  r.neck = neck, r.side = side, r.strap.init(r.keep, Rein::spans);
  return &r;
}
void reinLay(Rein& r) {
  EQ_PROFILE("rein");
  constexpr int n = Rein::spans;
  const ReinNow& w = r.now;
  const f32 side = r.side;
  const bool eyes = w.eyes != 0;
  around(r);
  for (int i = 0; i <= n; i++) {
    const f32 t = f32(i) / n, rate = kPi * cos(t * kPi);
    const f32 slope =
        wave(t, w.time, w.sag, w.speed) != 0 ? (wave(t + .001f, w.time, w.sag, w.speed) - wave(t - .001f, w.time, w.sag, w.speed)) * 500 : 0;
    const int a = max(0, i - 1), b = min(n, i + 1);
    Vec3 along = w.hand - w.bit;
    along.y += (eyes ? r.high * (risen(t + .001f) - risen(t - .001f)) * 500 : -w.sag * rate) - slope;
    along.z += w.bow * rate + side * (r.off[b] - r.off[a]) * n / f32(b - a);
    Vec3 p = hangs(r, t);
    const f32 s = string(w, t);
    p.y += s, p.z += side * (r.off[i] + .5f * max(0.f, s));
    // Upright at the ring. The fist takes it between two fingers that lie one on the other, so it turns flat on its way
    // there and faces the rider.
    const f32 lean = .26f * rise(t, .04f, .34f) - 1.32f * (eyes ? rise(t, .10f, .50f) : rise(t, .36f, .97f)), hold = rise(t, .40f, .43f);
    r.strap.lay(i, p, normalize(along), Vec3(0, sin(lean), side * cos(lean)), .0084f + .0011f * hold, .0019f + .0008f * hold, t < .12f, hold);
  }
}

namespace {
constexpr f32 kLong = .84f, kOver = .012f; // metres from thumb to thumb; how far the middle of the strap lies above the coat
struct Laying {
  const Bight& b;
  const Neck& neck;
  f32 top = 0, middle = 0, lean = 0;
  f32 left = 0; // whether the left end lies beside the neck, on its own side, and not above it
  Vec3 knots[9];
  Vec3 raw[2 * Bight::most + 1];
  f32 run[2 * Bight::most + 1];
  explicit Laying(const Bight& of) : b(of), neck(*of.neck) {}
  f32 center(f32 y) const { return middle + lean * (y - top); }
  // How wide the neck is there, half of it. Where nobody has measured it, below the shoulder, it gets wider evenly.
  f32 beside(f32 x, f32 y) const { return neck.out(x, y, 1, center(y) + .075f + .40f * saturate((top - y) / .30f) * .30f, true) + kOver + b.hair; }
  void outside(Vec3& p, f32 much) const { p.z -= (over(-p.z, neck.out(p.x, p.y, -1, .075f - center(p.y), true) + kOver, .00002f) + p.z) * much; }
  // On top the strap lies on the crest, further down beside the neck.
  void rest(Vec3& p, f32 t) const {
    const f32 under = rise(top - p.y, .0f, .09f), later = lerp(rise(t, .15f, .30f), rise(p.z - center(p.y), -.02f, .02f), left), down = under * later;
    // Falling from .12 to .06: from the middle of the neck outwards.
    const f32 near = 1 - ease((center(p.y) - p.z - .06f) / .06f);
    // A left hand that lies beside the neck: up to the crest it runs over the outside of it.
    const f32 up = under * left * (1 - later);
    if (up > 0) outside(p, up);
    if (down < 1 && near > 0) p.y += (over(p.y, neck.floor(p.x, p.z) + kOver, .00002f) - p.y) * (1 - down) * (1 - up) * near;
    if (down > 0) p.z += (over(p.z, beside(p.x, p.y), .00002f) - p.z) * down;
  }
  // Through all knots in one even curve, the first and the last three times: it begins and ends there.
  f32 curve(int fine) {
    constexpr int m = 8;
    const auto K = [&](int j) { return knots[clamp(j, 0, m)]; };
    for (int i = 0; i <= fine; i++) {
      const f32 u = f32(i) / f32(fine), at = u * (m + 2) - 1;
      const int k = int(eq::floor(at));
      const f32 t = at - f32(k), s = 1 - t, t2 = t * t, t3 = t2 * t;
      raw[i] =
          K(k - 1) * (s * s * s / 6) + K(k) * ((3 * t3 - 6 * t2 + 4) / 6) + K(k + 1) * ((-3 * t3 + 3 * t2 + 3 * t + 1) / 6) + K(k + 2) * (t3 / 6);
      rest(raw[i], u);
    }
    raw[0] = knots[0], raw[fine] = knots[m], run[0] = 0;
    for (int i = 1; i <= fine; i++) run[i] = run[i - 1] + distance(raw[i], raw[i - 1]);
    return run[fine];
  }
};
EQ_INLINE Vec3 turned(Vec3 v, Vec3 axis, f32 angle) {
  const f32 c = cos(angle);
  return v * c + cross(axis, v) * sin(angle) + axis * (dot(axis, v) * (1 - c));
}
// Ridden, it swings. Every part of it hangs on the place where it would come to rest like a pendulum as long as the strap is there from
// where it is held. So it needs no gravity of its own: a horse who falls away under it leaves it floating, and one who stops lets it swing on.
constexpr f32 kG = 9.81f;
f32 pendulum(f32 u) { return .015f + .21f * rise(u, .22f, .50f) * (1 - rise(u, .78f, .98f)); }
void swing(Bight& b, const Laying& l) {
  constexpr int n = Bight::parts;
  const BightNow& w = b.now;
  Vec3 goal[n + 1], off[n + 1];
  for (int i = 0; i <= n; i++) {
    const f32 at = f32(i * b.rings) / n;
    const int k = min(int(at), b.rings - 1);
    goal[i] = lerp(b.points[k], b.points[k + 1], at - f32(k));
  }
  const auto read = [](const f32* f) { return Transform{Vec3(f[0], f[1], f[2]), Quat(f[3], f[4], f[5], f[6])}; };
  const Transform a = read(w.from), c = read(w.to);
  if (!b.runs) {
    for (int i = 0; i <= n; i++) b.at[i] = b.rests[i] = goal[i], b.goes[i] = w.dt > 0 ? (apply(c, goal[i]) - apply(a, goal[i])) / w.dt : Vec3(0);
    b.runs = true;
    return;
  }
  if (w.dt > 0) {
    const int steps = max(1, int(w.dt * 240 + .5f));
    const f32 h = w.dt / f32(steps);
    Vec3 p[n + 1], was[n + 1], aim[n + 1], aimWas[n + 1];
    f32 link[n];
    for (int i = 0; i < n; i++) link[i] = distance(goal[i], goal[i + 1]);
    for (int i = 0; i <= n; i++) p[i] = apply(a, b.at[i]), aim[i] = apply(a, b.rests[i]);
    for (int s = 0; s < steps; s++) {
      const f32 to = f32(s + 1) / f32(steps);
      const Transform now = lerp(a, c, to);
      for (int i = 0; i <= n; i++) {
        aimWas[i] = aim[i], was[i] = p[i], aim[i] = apply(now, lerp(b.rests[i], goal[i], to));
        const f32 stiff = kG / pendulum(f32(i) / n), loses = .32f * sqrt(stiff);
        // The air on a strap two centimetres broad that stands half edge on.
        const Vec3 along = (aim[i] - aimWas[i]) / h, blows = Vec3(w.wind[0], 0, w.wind[1]) - b.goes[i];
        const Vec3 pushed = blows * (.05f * length(blows));
        b.goes[i] = (b.goes[i] + ((aim[i] - p[i]) * stiff + along * loses + pushed) * h) / (1 + loses * h + stiff * h * h);
        p[i] += b.goes[i] * h;
      }
      p[0] = aim[0], p[n] = aim[n];
      // Leather does not kink: what one part is off its place, its neighbours are nearly as well.
      for (int i = 0; i <= n; i++) off[i] = p[i] - aim[i];
      for (int i = 1; i < n; i++) p[i] += (off[i - 1] + off[i + 1] - off[i] * 2) * .12f;
      const auto tie = [&](int i) {
        const Vec3 d = p[i + 1] - p[i];
        const f32 long_ = length(d), x = i ? 1.f : 0.f, y = i + 1 < n ? 1.f : 0.f;
        const Vec3 by = d * ((long_ - link[i]) / max(1e-6f, long_ * (x + y)));
        p[i] += by * x, p[i + 1] -= by * y;
      };
      for (int r = 0; r < 3; r++) {
        for (int i = 0; i < n; i++) tie(i);
        for (int i = n - 1; i >= 0; i--) tie(i);
      }
      for (int i = 1; i < n; i++) {
        const Vec3 in = applyBack(now, p[i]);
        Vec3 lies = in;
        l.rest(lies, f32(i) / n);
        const f32 pushes = distance(lies, in) / h;
        p[i] = apply(now, lies), b.goes[i] = (p[i] - was[i]) / h;
        // It rubs on the hair, and nothing throws it faster than a hand would.
        const Vec3 along = (aim[i] - aimWas[i]) / h, slides = b.goes[i] - along;
        const f32 fast = length(slides);
        if (fast > 1e-5f) b.goes[i] = along + slides * (min(max(0.f, fast - .35f * pushes), 3.5f) / fast);
      }
    }
    for (int i = 0; i <= n; i++) b.at[i] = applyBack(c, p[i]), b.rests[i] = goal[i];
  }
  // What is drawn is the strap as it lies, moved by as much as its parts are off their places.
  for (int i = 0; i <= n; i++) off[i] = b.at[i] - b.rests[i];
  for (int i = 1; i < b.rings; i++) {
    const f32 at = f32(i * n) / f32(b.rings);
    const int k = min(int(at), n - 1);
    const f32 t = at - f32(k);
    const Vec3 q0 = off[max(k - 1, 0)], q1 = off[k], q2 = off[k + 1], q3 = off[min(k + 2, n)];
    b.points[i] += (q1 * 2 + (q2 - q0) * t + (q0 * 2 - q1 * 5 + q2 * 4 - q3) * (t * t) + (q1 * 3 - q0 - q2 * 3 + q3) * (t * t * t)) * .5f;
  }
}
} // namespace

Bight* bightMake(Allocator& from, const Neck* neck, int rings, f32 hair) {
  EQ_CHECK(rings <= Bight::most, "too many rings in the loose end of the reins");
  Bight& b = *create<Bight>(from, from);
  b.neck = neck, b.rings = rings, b.hair = hair, b.strap.init(b.keep, rings);
  return &b;
}
void bightLay(Bight& b) {
  EQ_PROFILE("loose rein");
  const BightNow& w = b.now;
  const Neck& neck = *b.neck;
  const int n = b.rings, fine = 2 * n;
  Laying l(b);
  Vec3* k = l.knots;
  // The thumb presses it on the index finger, over which it falls to the front. The first piece lies over the end of the
  // rubber that the glove holds, so that it is one strap.
  const auto from = [&](int j, f32 on, f32 down) { return rotate(w.turn[j], b.ends[j][0] + b.ends[j][1] * on - Vec3(0, down, 0)) + w.hand[j]; };
  k[0] = from(0, -.010f, -.0006f), k[1] = from(0, .030f, .002f), k[8] = from(1, -.010f, -.0006f), k[7] = from(1, .030f, .002f);
  if (w.joined[1] != 0)
    k[8] = lerp(k[8], k[0] + Vec3(.002f, .0035f, .003f), w.joined[1]), k[7] = lerp(k[7], k[1] + Vec3(.004f, .003f, .012f), w.joined[1]);
  else if (w.joined[0] != 0)
    k[0] = lerp(k[0], k[8] + Vec3(.002f, .0035f, -.003f), w.joined[0]), k[1] = lerp(k[1], k[7] + Vec3(.004f, .003f, -.012f), w.joined[0]);
  const f32 x = (k[1].x + k[7].x) * .5f, back = .030f * rise(w.close, 0, .5f) + .007f * sin(w.clock * 6.6f) * w.swing,
            sway = .004f * sin(w.clock * 11 + 1) * w.swing;
  // It falls in front of the saddle, however far back the hands are. Where a horse carries his neck steep, what stands
  // above the hands is not what lies between them.
  const f32 ahead = over(x, neck.top[9][5].x + .02f, .002f);
  l.lean = w.lean, l.middle = neck.beside(ahead);
  const f32 top = l.top = neck.floor(ahead, l.middle);
  // Over the crest a little behind the thumbs, then down, and up again further ahead.
  k[2] = {lerp(x, ahead, .35f) + .004f, lerp(k[1].y, top + .02f, .6f), lerp(k[1].z, l.middle, .55f)};
  l.left = rise(l.middle - k[1].z, .0f, .04f) * rise(top - k[1].y, .0f, .06f);
  if (l.left > 0)
    for (int i = 1; i < 3; i++) l.outside(k[i], l.left * rise(top - k[i].y, .0f, .03f));
  k[3] = {ahead - .022f, top + .012f, l.middle + .030f};
  // While it swings this is only where it would come to rest, and that is near where it was in the last picture.
  const bool goes = w.free != 0 && b.runs;
  const f32 good = goes ? 1e-3f : 2e-5f;
  f32 drop = goes ? b.drop : .26f, was = 0, lacked = 0;
  for (int r = 0;; r++) {
    const f32 y = top - drop, half = lerp(top, y, .55f);
    k[4] = {ahead - .046f - .5f * back, half, 0}, k[5] = {ahead - .004f - back, y - .040f, 0}, k[6] = {ahead + .052f - .6f * back, half, 0};
    for (int i = 4; i < 7; i++) k[i].z = l.beside(k[i].x, k[i].y) + (i == 5 ? .006f : .002f) + sway;
    // The strap is as long as it is: it falls as far as that lets it.
    const f32 lacks = kLong - l.curve(fine);
    if (r == 3 || abs(lacks) < good) break;
    const f32 slope = r ? clamp((drop - was) / (lacked != lacks ? lacked - lacks : 1), .3f, 1.2f) : .6f;
    was = drop, lacked = lacks, drop = clamp(drop + lacks * slope, .05f, .42f);
  }
  b.drop = drop;
  // Even steps along it.
  Vec3 *points = b.points, tangents[Bight::most + 1], wides[Bight::most + 1];
  const f32 all = l.run[fine];
  for (int i = 0, j = 0; i <= n; i++) {
    const f32 want = all * f32(i) / f32(n);
    while (j < fine - 1 && l.run[j + 1] < want) j++;
    const f32 d = l.run[j + 1] - l.run[j];
    points[i] = lerp(l.raw[j], l.raw[j + 1], saturate((want - l.run[j]) / (d > 0 ? d : 1)));
  }
  if (w.free != 0) swing(b, l);
  else b.runs = false;
  for (int i = 0; i <= n; i++) tangents[i] = normalize(points[min(i + 1, n)] - points[max(i - 1, 0)]);
  // It comes out flat under the thumb. At the lowest place it bends as every strap does, over its flat side, and stands on
  // edge to the neck. The quarter turns between lie where it falls.
  const int half = n >> 1;
  const Vec3 mid = tangents[half], u = normalize(Vec3(0, 0, 1) - mid * mid.z);
  f32 turns[2];
  for (int q = 0; q < 2; q++) {
    const int end = q ? n : 0, step = q ? -1 : 1;
    Vec3 wide = cross(rotate(w.turn[q], Vec3(0, 1, 0)), tangents[end]);
    for (int j = 0; j <= half; j++) {
      const Vec3 t = tangents[end + step * j];
      wide = normalize(wide - t * dot(wide, t));
      if (j < half || !q) wides[end + step * j] = wide;
    }
    turns[q] = atan2(dot(cross(wide, u), mid), dot(wide, u));
  }
  // Both halves meet with the same face to the front, the way round on which neither turns far.
  const f32 other[2] = {turns[0] > 0 ? turns[0] - kPi : turns[0] + kPi, turns[1] > 0 ? turns[1] - kPi : turns[1] + kPi};
  if (max(abs(other[0]), abs(other[1])) < max(abs(turns[0]), abs(turns[1]))) turns[0] = other[0], turns[1] = other[1];
  for (int q = 0; q < 2; q++)
    for (int j = 0; j <= half - q; j++) {
      const int i = q ? n - j : j;
      wides[i] = turned(wides[i], tangents[i], turns[q] * rise(f32(j) / f32(half), .35f, 1));
    }
  for (int i = 0; i <= n; i++) {
    const f32 t = f32(i) / f32(n), hold = 1 - rise(t, .10f, .13f) * (1 - rise(t, .87f, .90f));
    b.strap.lay(i, points[i], tangents[i], cross(tangents[i], wides[i]), .0084f + .0011f * hold, .0019f + .0008f * hold, abs(t - .5f) < .04f, hold);
  }
}
} // namespace eq::anim
